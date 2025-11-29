import React from "react";
import { generateAISummary } from "../utils/aiSummary";

export default function LevelSummary({ onNext, currentScore, previousEvents }) {
  const now = currentScore ?? 0;

  // derive simple metrics from previousEvents
  const correct = (previousEvents || []).filter(e => e.correct).length;
  const wrong = (previousEvents || []).filter(e => !e.correct).length;
  const times = (previousEvents || []).filter(e => e.correct).map(e => e.time);
  const diffs = times.map((t, i) => i === 0 ? 0 : t - times[i - 1]);
  const avgReaction = diffs.length ? Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length) : null;

  // placeholder previous score
  const prevScore = null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-main font-['Work_Sans'] text-main">
      <div className="bg-secondary p-8 rounded-lg shadow-lg text-center max-w-md">
        <h2 className="text-3xl font-bold mb-6 text-accent">Level Completed</h2>
        <p className="mb-2">Correct hits: <strong>{correct}</strong></p>
        <p className="mb-2">Wrong hits: <strong>{wrong}</strong></p>
        <p className="mb-4">Avg reaction: <strong>{avgReaction ? `${avgReaction} ms` : '—'}</strong></p>
        <p className="mb-6">{generateAISummary(now, prevScore)}</p>
        <button
          onClick={onNext}
          className="px-6 py-3 btn-pause rounded font-semibold hover:brightness-110 transition"
        >
          Next Level
        </button>
      </div>
    </div>
  );
}
