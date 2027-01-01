"use client";

import { useState } from "react";
import { useApp } from "@/components/app-context";

const QUESTIONS = [
  { id: "p1", prompt: "What does print(\"Hi\") do?", options: ["Saves a file", "Shows Hi", "Creates a variable"], answer: "1" },
  { id: "p2", prompt: "Which value is a string?", options: ["\"42\"", "42", "4.2"], answer: "0" },
  { id: "p3", prompt: "What does a for loop do?", options: ["Stops the program", "Defines a class", "Repeats a block"], answer: "2" },
  { id: "p4", prompt: "Which structure maps keys to values?", options: ["list", "dict", "tuple"], answer: "1" },
];

export default function PlacementPage() {
  const { post, toast } = useApp();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<string | null>(null);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Optional placement check</h1>
      <p className="text-sm text-muted">This does not mark lessons complete. It only unlocks earlier levels if you already know the basics.</p>
      {QUESTIONS.map((q) => (
        <fieldset key={q.id} className="card p-4">
          <legend className="text-sm font-medium">{q.prompt}</legend>
          <div className="mt-2 space-y-2">
            {q.options.map((opt, i) => (
              <label key={opt} className="flex items-center gap-2 text-sm">
                <input type="radio" name={q.id} checked={answers[q.id] === String(i)} onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: String(i) }))} />
                {opt}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <button
        type="button"
        className="btn-primary"
        onClick={async () => {
          const r = await post("/api/placement", { answers });
          const data = r.data as { placementLevel?: number; score?: number; total?: number } | undefined;
          if (!r.ok) toast(r.error ?? "Could not save placement.", "error");
          else setResult(`Score ${data?.score}/${data?.total}. Levels below ${data?.placementLevel} are unlocked.`);
        }}
      >
        Submit placement
      </button>
      {result && <p className="text-sm">{result}</p>}
    </div>
  );
}
