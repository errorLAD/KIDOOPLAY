import json
import asyncio
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from game.models import GameRoom, Player, MatchAnalytics
from game.math_engine import get_random_question, validate_user_answer


class GameConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_code = self.scope["url_route"]["kwargs"]["room_code"].upper()
        self.room_group_name = f"game_{self.room_code}"

        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()

        # Send initial room state
        room_data = await self.get_room_state()
        if room_data:
            await self.send(text_data=json.dumps({
                "type": "room_state",
                "data": room_data
            }))

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        try:
            payload = json.loads(text_data)
        except json.JSONDecodeError:
            return

        action = payload.get("action")

        if action == "join_team":
            player_name = payload.get("player_name", "Student")
            team = payload.get("team", "blue")
            res = await self.register_player(player_name, team)
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "broadcast_player_joined",
                    "player": res["player"],
                    "roster": res["roster"]
                }
            )

        elif action == "start_game":
            room_state = await self.set_game_status("active")
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "broadcast_game_start",
                    "data": room_state
                }
            )

        elif action == "pause_game":
            room_state = await self.set_game_status("paused")
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "broadcast_game_pause",
                    "data": room_state
                }
            )

        elif action == "resume_game":
            room_state = await self.set_game_status("active")
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "broadcast_game_resume",
                    "data": room_state
                }
            )

        elif action == "restart_game":
            room_state = await self.reset_room()
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "broadcast_game_restart",
                    "data": room_state
                }
            )

        elif action == "submit_answer":
            team = payload.get("team", "blue")
            answer = payload.get("answer", "")
            player_name = payload.get("player_name", "")
            response_time = float(payload.get("response_time", 1.0))

            result = await self.process_answer(team, answer, player_name, response_time)

            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "broadcast_answer_result",
                    "result": result
                }
            )

            if result.get("game_over"):
                await self.channel_layer.group_send(
                    self.room_group_name,
                    {
                        "type": "broadcast_game_over",
                        "analytics": result.get("analytics")
                    }
                )

        elif action == "turn_timeout":
            current_team = payload.get("team", "blue")
            next_team = "red" if current_team == "blue" else "blue"
            result = await self.handle_timeout(next_team)
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "broadcast_turn_timeout",
                    "result": result
                }
            )

        elif action == "timer_tick":
            time_left = payload.get("time_remaining")
            res = await self.update_timer(time_left)
            if res.get("game_over"):
                await self.channel_layer.group_send(
                    self.room_group_name,
                    {
                        "type": "broadcast_game_over",
                        "analytics": res.get("analytics")
                    }
                )
            else:
                await self.channel_layer.group_send(
                    self.room_group_name,
                    {
                        "type": "broadcast_timer_tick",
                        "time_remaining": time_left
                    }
                )

        elif action == "request_state":
            room_data = await self.get_room_state()
            await self.send(text_data=json.dumps({
                "type": "room_state",
                "data": room_data
            }))

    # Channel Layer Event Handlers
    async def broadcast_player_joined(self, event):
        await self.send(text_data=json.dumps({
            "type": "player_joined",
            "player": event["player"],
            "roster": event["roster"]
        }))

    async def broadcast_game_start(self, event):
        await self.send(text_data=json.dumps({
            "type": "game_started",
            "data": event["data"]
        }))

    async def broadcast_game_pause(self, event):
        await self.send(text_data=json.dumps({
            "type": "game_paused",
            "data": event["data"]
        }))

    async def broadcast_game_resume(self, event):
        await self.send(text_data=json.dumps({
            "type": "game_resumed",
            "data": event["data"]
        }))

    async def broadcast_game_restart(self, event):
        await self.send(text_data=json.dumps({
            "type": "game_restarted",
            "data": event["data"]
        }))

    async def broadcast_answer_result(self, event):
        await self.send(text_data=json.dumps({
            "type": "answer_result",
            "result": event["result"]
        }))

    async def broadcast_turn_timeout(self, event):
        await self.send(text_data=json.dumps({
            "type": "turn_timeout",
            "result": event["result"]
        }))

    async def broadcast_timer_tick(self, event):
        await self.send(text_data=json.dumps({
            "type": "timer_tick",
            "time_remaining": event["time_remaining"]
        }))

    async def broadcast_game_over(self, event):
        await self.send(text_data=json.dumps({
            "type": "game_over",
            "analytics": event["analytics"]
        }))

    # Database Helpers
    @database_sync_to_async
    def get_room_state(self):
        try:
            room = GameRoom.objects.get(room_code=self.room_code)
        except GameRoom.DoesNotExist:
            return None

        if not room.current_blue_question:
            room.current_blue_question = get_random_question(room.category, room.difficulty).to_dict()
        if not room.current_red_question:
            room.current_red_question = get_random_question(room.category, room.difficulty).to_dict()
        room.save(update_fields=["current_blue_question", "current_red_question"])

        players = list(room.players.filter(is_online=True).values("id", "name", "team", "correct_answers", "wrong_answers"))

        return {
            "room_code": room.room_code,
            "name": room.name,
            "mode": room.mode,
            "category": room.category,
            "difficulty": room.difficulty,
            "duration": room.duration,
            "time_remaining": room.time_remaining,
            "status": room.status,
            "winning_score": room.winning_score,
            "pull_strength": room.pull_strength,
            "ai_difficulty": room.ai_difficulty,
            "blue_team_name": room.blue_team_name,
            "red_team_name": room.red_team_name,
            "blue_color": room.blue_color,
            "red_color": room.red_color,
            "blue_score": room.blue_score,
            "red_score": room.red_score,
            "blue_correct": room.blue_correct,
            "blue_wrong": room.blue_wrong,
            "red_correct": room.red_correct,
            "red_wrong": room.red_wrong,
            "rope_position": room.rope_position,
            "active_turn": room.active_turn,
            "question_timer": room.question_timer,
            "winner": room.winner,
            "sound_enabled": room.sound_enabled,
            "explanations_enabled": room.explanations_enabled,
            "current_blue_question": room.current_blue_question,
            "current_red_question": room.current_red_question,
            "relay_turn_blue": room.relay_turn_blue,
            "relay_turn_red": room.relay_turn_red,
            "players": players,
        }

    @database_sync_to_async
    def register_player(self, player_name, team):
        room = GameRoom.objects.get(room_code=self.room_code)
        player, _ = Player.objects.get_or_create(
            room=room,
            name=player_name,
            defaults={"team": team, "session_id": self.channel_name, "is_online": True}
        )
        player.team = team
        player.is_online = True
        player.save()

        roster = list(room.players.filter(is_online=True).values("id", "name", "team", "correct_answers", "wrong_answers"))
        return {
            "player": {"id": player.id, "name": player.name, "team": player.team},
            "roster": roster
        }

    @database_sync_to_async
    def set_game_status(self, new_status):
        room = GameRoom.objects.get(room_code=self.room_code)
        room.status = new_status
        room.save(update_fields=["status"])
        return {
            "status": room.status,
            "time_remaining": room.time_remaining
        }

    @database_sync_to_async
    def reset_room(self):
        room = GameRoom.objects.get(room_code=self.room_code)
        room.reset_game()
        room.active_turn = "blue"
        room.save(update_fields=["active_turn"])
        return {
            "status": room.status,
            "time_remaining": room.time_remaining,
            "blue_score": 0,
            "red_score": 0,
            "rope_position": 0.0,
            "active_turn": "blue",
            "current_blue_question": room.current_blue_question,
            "current_red_question": room.current_red_question,
        }

    @database_sync_to_async
    def handle_timeout(self, next_team):
        room = GameRoom.objects.get(room_code=self.room_code)
        room.active_turn = next_team
        if next_team == "blue":
            room.current_blue_question = get_random_question(room.category, room.difficulty).to_dict()
        else:
            room.current_red_question = get_random_question(room.category, room.difficulty).to_dict()
        room.save(update_fields=["active_turn", "current_blue_question", "current_red_question"])
        return {
            "active_turn": room.active_turn,
            "next_blue_question": room.current_blue_question,
            "next_red_question": room.current_red_question,
            "passed_from": "blue" if next_team == "red" else "red",
        }

    @database_sync_to_async
    def update_timer(self, time_left):
        room = GameRoom.objects.get(room_code=self.room_code)
        room.time_remaining = max(0, int(time_left))
        room.save(update_fields=["time_remaining"])

        if room.time_remaining <= 0 and room.status == "active":
            if room.rope_position < -2.0:
                winner = "blue"
            elif room.rope_position > 2.0:
                winner = "red"
            else:
                if room.blue_score > room.red_score:
                    winner = "blue"
                elif room.red_score > room.blue_score:
                    winner = "red"
                else:
                    winner = "tie"

            room.status = "finished"
            room.winner = winner
            room.save(update_fields=["status", "winner"])

            analytics = MatchAnalytics.objects.create(
                room_code=room.room_code,
                match_name=room.name,
                mode=room.mode,
                category=room.category,
                difficulty=room.difficulty,
                blue_team_name=room.blue_team_name,
                red_team_name=room.red_team_name,
                blue_score=room.blue_score,
                red_score=room.red_score,
                blue_correct=room.blue_correct,
                blue_wrong=room.blue_wrong,
                red_correct=room.red_correct,
                red_wrong=room.red_wrong,
                winner=winner,
                duration_seconds=room.duration - room.time_remaining,
            )

            return {
                "game_over": True,
                "analytics": {
                    "winner": winner,
                    "blue_team_name": room.blue_team_name,
                    "red_team_name": room.red_team_name,
                    "blue_score": room.blue_score,
                    "red_score": room.red_score,
                    "blue_correct": room.blue_correct,
                    "blue_wrong": room.blue_wrong,
                    "red_correct": room.red_correct,
                    "red_wrong": room.red_wrong,
                    "rope_position": room.rope_position,
                    "duration": analytics.duration_seconds
                }
            }

        return {"game_over": False}

    @database_sync_to_async
    def process_answer(self, team, user_answer, player_name, response_time):
        room = GameRoom.objects.get(room_code=self.room_code)
        
        q_dict = room.current_blue_question if team == "blue" else room.current_red_question
        correct_ans = q_dict.get("answer", "")
        explanation = q_dict.get("explanation", "")
        is_correct = validate_user_answer(user_answer, correct_ans)

        if player_name:
            player = Player.objects.filter(room=room, name=player_name).first()
            if player:
                if is_correct:
                    player.correct_answers += 1
                else:
                    player.wrong_answers += 1
                player.total_response_time += response_time
                player.save()

        game_over = False
        winner = None

        # Next turn alternates to the other team!
        next_turn = "red" if team == "blue" else "blue"

        if is_correct:
            if team == "blue":
                room.blue_score += 10
                room.blue_correct += 1
                room.rope_position = max(-float(room.winning_score), room.rope_position - room.pull_strength)
            else:
                room.red_score += 10
                room.red_correct += 1
                room.rope_position = min(float(room.winning_score), room.rope_position + room.pull_strength)

            if room.rope_position <= -float(room.winning_score):
                game_over = True
                winner = "blue"
            elif room.rope_position >= float(room.winning_score):
                game_over = True
                winner = "red"
        else:
            if team == "blue":
                room.blue_wrong += 1
            else:
                room.red_wrong += 1

        # Turn always passes to the opponent with a fresh question so they cannot calculate before!
        room.active_turn = next_turn
        if next_turn == "blue":
            room.current_blue_question = get_random_question(room.category, room.difficulty).to_dict()
        else:
            room.current_red_question = get_random_question(room.category, room.difficulty).to_dict()

        if game_over:
            room.status = "finished"
            room.winner = winner

        room.save()

        analytics_dict = None
        if game_over:
            analytics = MatchAnalytics.objects.create(
                room_code=room.room_code,
                match_name=room.name,
                mode=room.mode,
                category=room.category,
                difficulty=room.difficulty,
                blue_team_name=room.blue_team_name,
                red_team_name=room.red_team_name,
                blue_score=room.blue_score,
                red_score=room.red_score,
                blue_correct=room.blue_correct,
                blue_wrong=room.blue_wrong,
                red_correct=room.red_correct,
                red_wrong=room.red_wrong,
                winner=winner,
                duration_seconds=room.duration - room.time_remaining,
            )
            analytics_dict = {
                "winner": winner,
                "blue_team_name": room.blue_team_name,
                "red_team_name": room.red_team_name,
                "blue_score": room.blue_score,
                "red_score": room.red_score,
                "blue_correct": room.blue_correct,
                "blue_wrong": room.blue_wrong,
                "red_correct": room.red_correct,
                "red_wrong": room.red_wrong,
                "rope_position": room.rope_position,
                "duration": analytics.duration_seconds
            }

        return {
            "success": is_correct,
            "team": team,
            "active_turn": room.active_turn,
            "player_name": player_name,
            "submitted_answer": user_answer,
            "correct_answer": correct_ans,
            "explanation": explanation,
            "blue_score": room.blue_score,
            "red_score": room.red_score,
            "rope_position": room.rope_position,
            "next_blue_question": room.current_blue_question,
            "next_red_question": room.current_red_question,
            "game_over": game_over,
            "winner": winner,
            "analytics": analytics_dict,
        }
