"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  FiArrowRight, FiCheck, FiCheckCircle, FiEdit3, FiLayers, FiRefreshCw,
  FiShuffle, FiType, FiX, FiXCircle,
} from "react-icons/fi";
import {
  isCorrect, makeRound, sentenceWords, startRound,
  type Expression, type Question, type TypingFormat,
} from "./quiz";

const modes = [
  { id: "order", label: "並び替え", hint: "語句を順番に選ぶ", Icon: FiLayers },
  { id: "fill", label: "空欄補充", hint: "重要な表現を入力", Icon: FiEdit3 },
  { id: "mixed", label: "混合", hint: "並び替え・補充を各21問", Icon: FiShuffle },
  { id: "typing", label: "全文タイピング", hint: "和訳から英文を入力", Icon: FiType },
] as const;

const typingOptions = [
  { id: "typing", label: "カッコあり", hint: "1語につき1つのカッコを表示" },
  { id: "typing-hard", label: "激ムズ", hint: "和訳のみ・語数のヒントなし" },
] as const;

const primary = "focus-ring inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500";
const secondary = "focus-ring inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50";
const panel = "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8";

type QuizProps = {
  expressions: Expression[];
  children: ReactNode;
};

export default function ExpressionQuiz({ expressions, children }: QuizProps) {
  const [mode, setMode] = useState<(typeof modes)[number]["id"]>("mixed");
  const [typingFormat, setTypingFormat] = useState<TypingFormat>("typing");
  const [round, setRound] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [mistakes, setMistakes] = useState<Question[]>([]);
  const top = useRef<HTMLDivElement>(null);

  function moveToTop() {
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  function start(questions: Question[]) {
    setIndex(0);
    setMistakes([]);
    setRound(questions);
    moveToTop();
  }

  const question = round[index];
  return (
    <div ref={top} tabIndex={-1} className="scroll-mt-4 outline-none">
      {!round.length ? (
        <>
          <div className={panel}>
            <div className="flex items-center gap-2 text-sm font-bold text-blue-700">
              実践英語 <span className="text-blue-300">/</span> 令和8年度
            </div>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Useful Expressions
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              和訳を見て、プリントの英文を完成させましょう。全42問のうち、最後の8文はことわざです。
            </p>
            <fieldset className="mt-6">
              <legend className="mb-3 font-bold">出題形式</legend>
              <div className="grid gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
                {modes.map(({ id, label, hint, Icon }) => (
                  <label key={id} className={`relative flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 pr-9 transition focus-within:ring-2 focus-within:ring-blue-400 focus-within:ring-offset-2 sm:block sm:p-4 ${
                    id === mode ? "border-blue-600 bg-blue-50 text-blue-800" : "border-slate-200 hover:border-blue-300"
                  }`}>
                    <input className="sr-only" type="radio" name="mode" checked={mode === id}
                      onChange={() => setMode(id)} value={id} />
                    <Icon className="size-5 shrink-0 sm:mb-4" aria-hidden />
                    <span className="shrink-0 font-bold">{label}</span>
                    <span className="text-xs text-slate-600 sm:mt-1 sm:block sm:text-sm lg:text-xs">{hint}</span>
                    {id === mode && <FiCheck className="absolute right-3 text-blue-600 sm:top-4" aria-hidden />}
                  </label>
                ))}
              </div>
            </fieldset>
            {mode === "typing" && (
              <fieldset className="mt-5">
                <legend className="mb-2 font-bold">全文タイピングの難易度</legend>
                <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
                  {typingOptions.map(({ id, label, hint }) => (
                    <label key={id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${
                      typingFormat === id ? "border-blue-600 bg-blue-50 text-blue-800" : "border-slate-200 hover:border-blue-300"
                    }`}>
                      <input type="radio" name="typingFormat" value={id} checked={typingFormat === id}
                        onChange={() => setTypingFormat(id)} className="size-4 accent-blue-600" />
                      <span>
                        <span className="block font-bold">{label}</span>
                        <span className="text-sm text-slate-600">{hint}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
              <span className="text-sm text-slate-600">全42問・ランダム出題</span>
              <button className={primary + " w-full sm:w-auto"}
                onClick={() => start(startRound(expressions, mode === "typing" ? typingFormat : mode))}>
                学習を始める <FiArrowRight aria-hidden />
              </button>
            </div>
          </div>
          {children}
        </>
      ) : question ? (
        <div className={panel}>
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-bold text-blue-700">Useful Expressions</h1>
            <button className="focus-ring flex min-h-10 cursor-pointer items-center gap-1 text-sm font-bold text-slate-600"
              onClick={() => {
                if (!index || window.confirm("今回の進捗を破棄して出題形式の選択に戻りますか？")) start([]);
              }}>
              <FiX aria-hidden /> 終了
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm font-bold tabular-nums">
            <span>第 {index + 1} 問 <span className="text-slate-500">/ {round.length}</span></span>
            <span className="text-emerald-700">正解 {index - mistakes.length}</span>
          </div>
          <div className="mt-2 mb-6 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: ((index + 1) / round.length * 100) + "%" }} />
          </div>
          <Exercise key={index} question={question} last={index + 1 === round.length}
            onNext={correct => {
              if (!correct) setMistakes([...mistakes, question]);
              setIndex(index + 1);
              moveToTop();
            }} />
        </div>
      ) : (
        <div className={panel}>
          <div className="text-center">
            <FiCheckCircle size={36} className="mx-auto text-emerald-600" aria-hidden />
            <h1 className="mt-3 text-xl font-black">{mistakes.length ? "学習結果" : "全問正解！"}</h1>
            <p className="my-5 text-4xl font-black text-blue-700">
              {round.length - mistakes.length} <span className="text-xl text-slate-600">/ {round.length} 問正解</span>
            </p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              {mistakes.length > 0 && (
                <button className={primary} onClick={() => start(makeRound(mistakes))}>
                  <FiRefreshCw aria-hidden /> 間違えた {mistakes.length} 問を復習
                </button>
              )}
              <button className={secondary} onClick={() => start([])}>出題形式の選択に戻る</button>
            </div>
          </div>
          {mistakes.length > 0 && (
            <div className="mt-8 divide-y divide-slate-200">
              <h2 className="pb-3 font-bold">間違えた問題</h2>
              {mistakes.map(({ expression: e }) => (
                <div key={e.id} className="py-4">
                  <p className="text-sm text-slate-600">No. {e.id}　{e.ja}</p>
                  <p className="mt-1 text-lg font-semibold" lang="en">{e.chunks.join(" ")}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function WordHint({ total, answer }: { total: number; answer: string }) {
  const count = sentenceWords(answer).length;
  return (
    <div className="mt-5">
      <p className="text-sm font-bold tabular-nums text-slate-600">入力済み {count} / {total} 語</p>
      <div aria-hidden className="mt-2 flex flex-wrap gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`inline-flex h-8 w-11 items-center justify-between rounded-lg px-1.5 ${
            i < count ? "bg-blue-50 text-blue-600" : "bg-slate-50 text-slate-500"
          }`}>
            (<span className={`size-2 rounded-full ${i < count ? "bg-current" : ""}`} />)
          </span>
        ))}
      </div>
    </div>
  );
}

function Exercise({ question, last, onNext }: {
  question: Question;
  last: boolean;
  onNext: (correct: boolean) => void;
}) {
  const { expression: { id, ja, chunks, parts, tip }, format, choices } = question;
  const ordering = format === "order";
  const typing = format === "typing" || format === "typing-hard";
  const [selected, setSelected] = useState<number[]>([]);
  const [answers, setAnswers] = useState(() => typing ? [""] : parts.filter((_, i) => i % 2).map(() => ""));
  const [result, setResult] = useState<boolean | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const checked = result !== null;
  const ready = ordering ? selected.length === chunks.length : answers.every(value => value.trim());

  function checkAnswer(skip = false) {
    if (checked) return;
    setResult(!skip && isCorrect(question, selected, answers));
    requestAnimationFrame(() => {
      nextButton.current?.focus({ preventScroll: true });
      feedback.current?.scrollIntoView({ block: "nearest" });
    });
  }

  return (
    <form onSubmit={event => {
      event.preventDefault();
      if (ready && !checked) checkAnswer();
    }}>
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500">
        <span className="rounded-md bg-blue-50 px-2.5 py-1.5 text-blue-700">
          {typing ? `全文タイピング・${format === "typing" ? "カッコあり" : "激ムズ"}`
            : ordering ? "並び替え" : "空欄補充"}
        </span>
        {!typing && <>プリント {id <= 21 ? 1 : 2} ・ No. {id}
          {id >= 35 && <span className="text-amber-700">ことわざ</span>}
        </>}
      </div>
      <h2 className="mt-3 text-xl leading-relaxed font-bold text-slate-950 sm:text-2xl">{ja}</h2>

      {typing ? (
        <>
          {format === "typing" && <WordHint total={sentenceWords(chunks.join(" ")).length} answer={answers[0]} />}
          <textarea autoFocus aria-label="英文を全文入力" lang="en" rows={3} value={answers[0]}
            onChange={event => setAnswers([event.target.value])}
            onKeyDown={event => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            readOnly={checked} autoComplete="off" autoCapitalize="off" spellCheck={false} autoCorrect="off"
            className="mt-4 block w-full resize-y rounded-2xl border-2 border-slate-300 p-4 text-lg leading-relaxed font-medium text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 read-only:bg-slate-50 sm:text-xl" />
        </>
      ) : ordering ? (
        <>
          <p className="mt-5 text-sm leading-6 text-slate-600">
            語句を英文の順に選びます。選んだ語句を押すと戻せます。
          </p>
          <div className="mt-3 flex min-h-24 flex-wrap content-center gap-2 rounded-2xl border border-dashed border-blue-300 bg-blue-50/50 p-3" aria-label="あなたの解答">
            {!selected.length && <span className="px-2 text-sm text-slate-500">選んだ語句がここに並びます</span>}
            {selected.map(value => (
              <button type="button" key={value} disabled={checked} lang="en"
                className="focus-ring inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-left font-semibold text-white hover:bg-blue-700 disabled:cursor-default"
                onClick={() => setSelected(selected.filter(i => i !== value))}>
                {chunks[value]}{!checked && <FiX className="shrink-0" aria-hidden />}
              </button>
            ))}
          </div>
          {!checked && (
            <>
              <div className="my-2 flex items-center justify-between text-sm text-slate-500">
                <span>{selected.length} / {chunks.length} 語句</span>
                <button type="button" disabled={!selected.length} onClick={() => setSelected([])}
                  className="focus-ring min-h-10 cursor-pointer px-1 font-semibold text-blue-700 disabled:text-slate-400">
                  すべて戻す
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {choices.map(value => (
                  <button type="button" key={value} disabled={selected.includes(value)} lang="en"
                    onClick={() => setSelected([...selected, value])}
                    className="focus-ring min-h-11 max-w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3 py-2 text-left font-semibold shadow-sm enabled:hover:border-blue-500 enabled:hover:bg-blue-50 disabled:cursor-default disabled:border-slate-100 disabled:bg-slate-50 disabled:text-slate-400 disabled:shadow-none">
                    {chunks[value]}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <p className="mt-5 text-sm text-slate-600">プリントの表現を使って、空欄に入る英語を入力してください。</p>
          <div className="mt-3 rounded-2xl bg-slate-50 px-4 py-5 text-xl leading-loose font-medium sm:text-2xl" lang="en">
            {parts.map((part, i) => {
              if (i % 2 === 0) return part;
              const pos = (i - 1) / 2;
              return (
                <input key={i} aria-label={`空欄 ${pos + 1}`} value={answers[pos]}
                  onChange={event => setAnswers(answers.map((value, j) => j === pos ? event.target.value : value))}
                  readOnly={checked} autoComplete="off" autoCapitalize="off" spellCheck={false} autoCorrect="off"
                  style={{ width: Math.max(7, part.length + 3) + "ch" }}
                  className="my-1 max-w-full rounded-lg border-b-2 border-blue-500 bg-white px-2 py-1 text-center text-lg font-semibold text-blue-800 outline-none focus:ring-2 focus:ring-blue-500" />
              );
            })}
          </div>
        </>
      )}

      {!checked ? (
        <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-5">
          <button type="button" className="focus-ring min-h-11 cursor-pointer px-1 text-sm font-bold text-slate-600" onClick={() => checkAnswer(true)}>
            わからない
          </button>
          <button type="submit" className={primary} disabled={!ready}>答え合わせ</button>
        </div>
      ) : (
        <div ref={feedback} className="mt-6 scroll-mb-4" role="status">
          <div className={`rounded-2xl p-4 sm:p-5 ${result ? "bg-emerald-50" : "bg-amber-50"}`}>
            <p className={`flex items-center gap-2 font-bold ${result ? "text-emerald-800" : "text-amber-900"}`}>
              {result ? <FiCheckCircle aria-hidden /> : <FiXCircle aria-hidden />}
              {result ? "正解！" : "もう一度復習しましょう"}
            </p>
            <p className="mt-2 text-lg leading-relaxed font-semibold text-slate-950" lang="en">
              {parts.map((part, i) => i % 2 ? (
                <strong key={i} className="text-blue-800 underline decoration-blue-300 underline-offset-4">{part}</strong>
              ) : part)}
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-700">{tip}</p>
          </div>
          <button ref={nextButton} type="button" className={primary + " mt-4 w-full"}
            onKeyDown={event => {
              if (event.key === "Enter" && event.repeat) event.preventDefault();
            }}
            onClick={() => onNext(result)}>
            {last ? "結果を見る" : "次の問題へ"} <FiArrowRight aria-hidden />
          </button>
        </div>
      )}
    </form>
  );
}
