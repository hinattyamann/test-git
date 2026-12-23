export type Expression = {
  id: number;
  ja: string;
  tip: string;
  chunks: string[];
  // 偶数の要素は表示する文、奇数の要素は空欄の答え。
  parts: string[];
};

export type TypingFormat = "typing" | "typing-hard";
export type Format = "order" | "fill" | TypingFormat;
export type Mode = Format | "mixed";
export type Question = { expression: Expression; format: Format; choices: number[] };

// 非公開教材の en は | で語句を区切り、[ ] で補充箇所を囲む。
export function parseExpressions(data: unknown): Expression[] {
  if (!Array.isArray(data) || data.length !== 42) {
    throw new Error("全42文のデータが必要です。");
  }
  return data.map((row, index) => {
    const { id, ja, en, tip } = row ?? {};
    if (id !== index + 1 || typeof en !== "string" ||
        typeof ja !== "string" || !ja.trim() || typeof tip !== "string" || !tip.trim()) {
      throw new Error("教材の項目が不正です。");
    }
    const chunks = en.replace(/[[\]]/g, "").split("|");
    const parts = en.replaceAll("|", " ").split(/\[([^[\]]+)\]/);
    if (chunks.length < 2 || chunks.some(chunk => !chunk.trim()) ||
        parts.length < 3 || parts.some((part, i) => /[[\]]/.test(part) || (i % 2 && !part.trim()))) {
      throw new Error("教材の区切りが不正です。");
    }
    return { id, ja, tip, chunks, parts };
  });
}

function shuffled<T>(values: T[]) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function makeRound(items: Pick<Question, "expression" | "format">[]): Question[] {
  return shuffled(items).map(({ expression, format }) => {
    const choices = shuffled(expression.chunks.map((_, i) => i));
    if (choices.every((value, i) => value === i)) choices.reverse();
    return { expression, format, choices };
  });
}

export function startRound(expressions: Expression[], mode: Mode) {
  return makeRound(shuffled(expressions).map((expression, index) => ({
    expression,
    format: mode === "mixed" ? (index % 2 === 0 ? "order" : "fill") : mode,
  })));
}

export function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[‘’ʼ]/g, "'")
    .trim().replace(/[.!?,]+$/, "").trim().replace(/\s+/g, " ");
}

// 語数のヒントと採点で同じ単語の区切りを使い、短縮形は1語として扱う。
export function sentenceWords(value: string) {
  return normalize(value).split(/[\s(),.!?]+/).filter(Boolean);
}

export function isCorrect(question: Question, selected: number[], answers: string[]) {
  const { expression: { chunks, parts }, format } = question;
  if (format === "order") {
    return selected.length === chunks.length &&
      selected.every((value, i) => chunks[value] === chunks[i]);
  }
  if (format !== "fill") {
    return answers.length === 1 &&
      sentenceWords(answers[0]).join(" ") === sentenceWords(chunks.join(" ")).join(" ");
  }
  const expected = parts.filter((_, i) => i % 2 === 1);
  return expected.length === answers.length &&
    expected.every((value, i) => normalize(answers[i]) === normalize(value));
}
