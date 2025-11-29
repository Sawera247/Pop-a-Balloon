import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

export default function StartPage() {
  const navigate = useNavigate();
  const level = useSelector((s) => s.game.level);

  function handleStart() {
    navigate("/game", { state: { startedAt: Date.now() } });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-main font-['Work_Sans']">
      <div className="bg-secondary p-8 rounded shadow-md text-center max-w-md">
        <h1 className="text-4xl font-bold mb-4 text-accent">Pop A Balloon</h1>
        <p className="text-main text-lg mb-4">Level:</p>
        <div className="mx-auto mb-6 w-20 h-20 rounded-lg flex items-center justify-center bg-accent text-white text-4xl font-bold shadow-lg">
          {level}
        </div>
        <p className="text-main mb-6">Click balloons of the target color. Good luck!</p>
        <button
          onClick={handleStart}
          className="px-8 py-3 btn-pause rounded font-semibold hover:brightness-110 transition"
        >
          Start Now
        </button>
      </div>
    </div>
  );
}
