/**
 * KiddoPlay – Client-Side Math Question Engine & Answer Validator
 * Powers Classroom Battle, Team Relay, Team vs Computer & Individual Challenge
 * with zero backend server required (100% static Vercel compatible).
 */
(function () {
  "use strict";

  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));

  function parseNumberOrFraction(raw) {
    const s = String(raw || "").trim().replace(/\s+/g, "").replace(/−/g, "-");
    if (!s) return null;
    if (s.includes("/")) {
      const parts = s.split("/");
      if (parts.length !== 2) return null;
      const num = parseFloat(parts[0]);
      const den = parseFloat(parts[1]);
      if (Number.isNaN(num) || Number.isNaN(den) || den === 0) return null;
      return num / den;
    }
    const v = parseFloat(s);
    return Number.isNaN(v) ? null : v;
  }

  function validateAnswer(userAnswer, correctAnswer) {
    const u = parseNumberOrFraction(userAnswer);
    const c = parseNumberOrFraction(correctAnswer);
    if (u === null || c === null) {
      return String(userAnswer || "").trim().toLowerCase() === String(correctAnswer || "").trim().toLowerCase();
    }
    return Math.abs(u - c) < 1e-4;
  }

  function getRandomQuestion(category = "addition", difficulty = "easy") {
    const diff = difficulty || "easy";
    let cat = category || "addition";
    if (cat === "mixed" || cat === "mental_math") {
      const pool = (diff === "ukg" || diff === "beginner")
        ? ["addition", "subtraction"]
        : (diff === "easy" ? ["addition", "subtraction", "multiplication"] : ["addition", "subtraction", "multiplication", "division"]);
      cat = pick(pool);
    }

    const ranges = {
      ukg: [1, 5],
      beginner: [1, 9],
      easy: [2, 15],
      medium: [5, 25],
      hard: [10, 50],
      advanced: [15, 99],
    };
    const [lo, hi] = ranges[diff] || ranges.easy;

    if (cat === "addition") {
      const a = randInt(lo, hi);
      const b = randInt(lo, diff === "ukg" ? 5 : (diff === "beginner" ? 9 : hi));
      return { prompt: `${a} + ${b} = ?`, answer: String(a + b), explanation: `Add ${a} and ${b} to get ${a + b}.`, category: "addition", difficulty: diff };
    }
    if (cat === "subtraction") {
      if (diff === "ukg") {
        const a = randInt(2, 6);
        const b = randInt(1, Math.min(3, a - 1));
        return { prompt: `${a} − ${b} = ?`, answer: String(a - b), explanation: `Start at ${a} and count back ${b} to reach ${a - b}.`, category: "subtraction", difficulty: diff };
      }
      const a = randInt(lo + 2, hi + 4);
      const b = randInt(1, a - 1);
      return { prompt: `${a} − ${b} = ?`, answer: String(a - b), explanation: `Start at ${a} and count back ${b} to reach ${a - b}.`, category: "subtraction", difficulty: diff };
    }
    if (cat === "multiplication") {
      if (diff === "ukg") {
        const a = pick([1, 2]);
        const b = randInt(1, 5);
        return { prompt: `${a} × ${b} = ?`, answer: String(a * b), explanation: `${a} group${a > 1 ? "s" : ""} of ${b} equals ${a * b}.`, category: "multiplication", difficulty: diff };
      }
      const mMax = diff === "beginner" ? 5 : (diff === "easy" ? 6 : (diff === "medium" ? 10 : 12));
      const a = randInt(2, mMax);
      const b = randInt(2, mMax);
      return { prompt: `${a} × ${b} = ?`, answer: String(a * b), explanation: `${a} groups of ${b} equals ${a * b}.`, category: "multiplication", difficulty: diff };
    }
    if (cat === "division") {
      const dMax = diff === "beginner" ? 5 : (diff === "easy" ? 6 : (diff === "medium" ? 10 : 12));
      const b = randInt(2, dMax);
      const q = randInt(2, dMax);
      const a = b * q;
      return { prompt: `${a} ÷ ${b} = ?`, answer: String(q), explanation: `Because ${b} × ${q} = ${a}, ${a} ÷ ${b} = ${q}.`, category: "division", difficulty: diff };
    }
    if (cat === "fractions") {
      const den = pick(diff === "beginner" ? [2, 4] : [3, 4, 5, 6, 8]);
      const a = randInt(1, den - 1);
      const b = randInt(1, den - a);
      const g = gcd(a + b, den);
      const ans = (a + b) % den === 0 ? String((a + b) / den) : `${(a + b) / g}/${den / g}`;
      return { prompt: `${a}/${den} + ${b}/${den} = ?`, answer: ans, explanation: `Add numerators: (${a} + ${b})/${den} = ${a + b}/${den}${ans !== `${a + b}/${den}` ? ` = ${ans}` : ""}.`, category: "fractions", difficulty: diff };
    }
    if (cat === "decimals") {
      const a = randInt(1, 25) / 2;
      const b = randInt(1, 15) / 2;
      const ans = Number((a + b).toFixed(1));
      return { prompt: `${a} + ${b} = ?`, answer: String(ans), explanation: `Line up the decimal points: ${a} + ${b} = ${ans}.`, category: "decimals", difficulty: diff };
    }
    if (cat === "percentages") {
      const pct = pick([10, 20, 25, 50]);
      const base = pick([20, 40, 60, 80, 100, 120, 200]);
      const ans = (pct / 100) * base;
      return { prompt: `${pct}% of ${base} = ?`, answer: String(ans), explanation: `(${pct}/100) × ${base} = ${ans}.`, category: "percentages", difficulty: diff };
    }
    if (cat === "algebra") {
      const x = randInt(2, diff === "advanced" ? 20 : 12);
      const b = randInt(2, 15);
      const total = x + b;
      return { prompt: `x + ${b} = ${total}, x = ?`, answer: String(x), explanation: `Subtract ${b} from both sides: x = ${total} − ${b} = ${x}.`, category: "algebra", difficulty: diff };
    }

    const a = randInt(lo, hi);
    const b = randInt(lo, hi);
    return { prompt: `${a} + ${b} = ?`, answer: String(a + b), explanation: `${a} + ${b} = ${a + b}.`, category: "addition", difficulty: diff };
  }

  window.MathEngineLocal = {
    getRandomQuestion,
    validateAnswer,
  };
})();
