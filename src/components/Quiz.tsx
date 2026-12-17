"use client";
import { useState } from "react";
import type { QuizQuestion } from "@/lib/types";

export function Quiz({ questions, onSubmit, previous }: { questions: QuizQuestion[]; onSubmit: (score: number, total: number) => Promise<void>; previous?: { score: number; total: number } }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const score = answers.reduce<number>((s, a, i) => s + (a === questions[i].answer ? 1 : 0), 0);
  const complete = answers.every((a) => a !== null);

  const submit = async () => {
    setSaving(true); setErr("");
    try { await onSubmit(score, questions.length); setSubmitted(true); } catch { setErr("Could not save your result. Check your connection and try again."); } finally { setSaving(false); }
  };

  return (
    <div className="space-y-4">
      {previous && !submitted && <p className="text-xs text-white/55">Last result: {previous.score}/{previous.total}</p>}
      {questions.map((q, qi) => (
        <fieldset key={qi} className="card p-4">
          <legend className="sr-only">Question {qi + 1}</legend>
          <p className="mb-3 font-semibold"><span className="text-soft">{qi + 1}.</span> {q.question}</p>
          <div className="grid gap-2">
            {q.options.map((o, oi) => {
              const picked = answers[qi] === oi;
              const correct = submitted && oi === q.answer;
              const wrong = submitted && picked && oi !== q.answer;
              return (
                <button
                  key={oi} type="button" disabled={submitted} aria-pressed={picked}
                  onClick={() => setAnswers(answers.map((a, i) => (i === qi ? oi : a)))}
                  className={`min-h-11 rounded-xl border px-3 py-2 text-left text-sm transition ${correct ? "border-emerald-400 bg-emerald-500/15" : wrong ? "border-red-400 bg-red-500/15" : picked ? "border-bright bg-bright/20" : "border-line bg-white/[0.03] hover:border-bright/60"}`}
                >
                  {o}
                </button>
              );
            })}
          </div>
          {submitted && q.explanation && <p className="mt-3 text-xs text-white/60">💡 {q.explanation}</p>}
        </fieldset>
      ))}
      {err && <p className="text-sm text-red-300" role="alert">{err}</p>}
      {submitted ? (
        <div className="card border-gold/40 p-4 text-center">
          <p className="text-2xl font-extrabold gold-text">{score} / {questions.length}</p>
          <p className="text-sm text-white/60">{Math.round((score / questions.length) * 100)}% — result saved to your account.</p>
          <button className="btn btn-ghost btn-sm mt-3" onClick={() => { setAnswers(questions.map(() => null)); setSubmitted(false); }}>Retry quiz</button>
        </div>
      ) : (
        <button className="btn btn-primary w-full sm:w-auto" disabled={!complete || saving} onClick={submit}>{saving ? "Saving…" : "Submit answers"}</button>
      )}
    </div>
  );
}
