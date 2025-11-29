import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { FaHeart, FaPause, FaPlay, FaRedo } from "react-icons/fa";
import Balloon from "./Balloon";
import { saveGameData } from "../utils/saveGameData";
import { auth } from "../auth/Firebase";
import { nextLevel, setTargetColor } from "../redux/gameSlice";
import LevelSummary from "./LevelSummary";

export default function Game() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { level, targetColor } = useSelector((s) => s.game);

  const [colors] = useState(["#EF4444", "#3B82F6", "#22C55E", "#FACC15", "#D946EF"]);
  const [score, setScore] = useState(0); // Score per level
  const [levelDone, setLevelDone] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [startedAt, setStartedAt] = useState(null);
  const [events, setEvents] = useState([]);
  const [balloons, setBalloons] = useState([]);
  const [nextBalloonId, setNextBalloonId] = useState(0);
  const [timeLeft, setTimeLeft] = useState(null);
  const [paused, setPaused] = useState(false);
  const [levelLives, setLevelLives] = useState(3);
  const [lastTargetChange, setLastTargetChange] = useState(Date.now());
  const [speed, setSpeed] = useState(1); // Speed per level

  const user = auth.currentUser;

  // Set target color & reset per level
  useEffect(() => {
    const newColor = colors[Math.floor(Math.random() * colors.length)];
    dispatch(setTargetColor(newColor));
    setLastTargetChange(Date.now());
    setLevelLives(3);
    setScore(0);
    setEvents([]);
    setSpeed(1 + level * 0.5); // Increase speed per level
  }, [level, colors, dispatch]);

  // Initialize balloons per level
  useEffect(() => {
    const count = Math.min(12, 4 + level);
    let list = Array.from({ length: count }).map((_, i) => ({
      id: `${Date.now()}-${i}`,
      color: colors[i % colors.length],
      initialPos: { top: "90%", left: Math.random() * 90 + "%" },
    }));

    if (level === 1) {
      const cols = 3;
      const rows = Math.ceil(count / cols);
      const colGap = 80 / cols;
      const rowGap = 60 / rows;
      list = list.map((b, i) => {
        const row = Math.floor(i / cols);
        const col = i % cols;
        return { ...b, initialPos: { top: `${20 + row * rowGap}%`, left: `${10 + col * colGap}%` } };
      });
    }

    setBalloons(list);
    setNextBalloonId(count);
  }, [level, colors]);

  // Redirect if game not started
  useEffect(() => {
    if (!startedAt && location.state?.startedAt) setStartedAt(location.state.startedAt);
    if (!startedAt && !location.state) navigate("/game/start", { replace: true });
  }, [location, startedAt, navigate]);

  // Check lives
  useEffect(() => {
    if (levelLives <= 0) setGameOver(true);
  }, [levelLives]);

  // Timer per level
  useEffect(() => {
    const baseTime = 60;
    const adjustedTime = Math.max(30, baseTime - level * 5);
    setTimeLeft(adjustedTime);
  }, [level]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || levelDone || gameOver || paused) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, levelDone, gameOver, paused]);

  // Level completion
  useEffect(() => {
    if (score >= level * 50) setLevelDone(true); // Score threshold per level
  }, [score, level]);

  // Spawn balloons
  useEffect(() => {
    const spawnDelay = Math.max(1500, Math.round(2500 / Math.sqrt(Math.max(1, speed))));
    const spawnInterval = setInterval(() => {
      if (paused) return;
      const newBalloon = {
        id: `${Date.now()}-${nextBalloonId}`,
        color: colors[Math.floor(Math.random() * colors.length)],
        initialPos: { top: Math.random() * 80 + "%", left: Math.random() * 90 + "%" },
      };
      setBalloons((prev) => [...prev, newBalloon]);
      setNextBalloonId((prev) => prev + 1);
    }, spawnDelay);

    return () => clearInterval(spawnInterval);
  }, [speed, colors, nextBalloonId, paused]);

  // Pause on tab change
  useEffect(() => {
    const handleVisibility = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Auto-change target every 10 sec
  useEffect(() => {
    if (paused || gameOver || levelDone) return;
    const interval = setInterval(() => {
      if (Date.now() - lastTargetChange >= 10000) {
        const newColor = colors[Math.floor(Math.random() * colors.length)];
        dispatch(setTargetColor(newColor));
        setLastTargetChange(Date.now());
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lastTargetChange, paused, gameOver, levelDone, colors, dispatch]);

  // Balloon pop
  function handlePop(event) {
    const { id, color, pos, time, disappeared } = event;
    setBalloons((prev) => prev.filter((b) => b.id !== id));
    if (disappeared) return;

    const correct = color === targetColor;
    setEvents((prev) => [...prev, { id, color, pos, time, correct }]);

    if (correct) setScore((s) => s + 10);
    else setLevelLives((l) => l - 1);

    // Change target on pop
    const newColor = colors[Math.floor(Math.random() * colors.length)];
    dispatch(setTargetColor(newColor));
    setLastTargetChange(Date.now());
  }

  if (level > 10)
    return <h2 className="text-center mt-12 text-2xl text-accent">🏆 ALL LEVELS CLEARED!</h2>;

  if (gameOver)
    return (
      <div className="min-h-screen flex items-center justify-center bg-main">
        <div className="bg-secondary p-8 rounded shadow-lg text-center max-w-md">
          <h2 className="text-3xl font-bold mb-4 text-accent">Game Over</h2>
          <p className="mb-2">Level: {level}</p>
          <p className="mb-6">Final Score: {score}</p>
          <button
            onClick={() => {
              setGameOver(false);
              setLevelDone(false);
              setEvents([]);
              setStartedAt(null);
              setBalloons([]);
              setNextBalloonId(0);
              setScore(0);
              setLevelLives(3);
              navigate("/game/start", { replace: true });
            }}
            className="px-6 py-2 btn-pause rounded font-semibold hover:brightness-110"
          >
            Back to Start
          </button>
        </div>
      </div>
    );

  return !levelDone ? (
    <div className="relative h-screen w-screen overflow-hidden bg-main text-main font-['Work_Sans']">
      {/* HUD */}
      <div className="absolute top-4 left-4 flex items-center gap-6 z-20 hud">
        <div className="text-lg font-semibold">Level: {level}</div>
        <div className="text-lg font-semibold">Score: {score}</div>
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full border-2 border-white"
            style={{ background: targetColor }}
          />
          <div className="text-sm">Target</div>
        </div>
      </div>

      {/* Lives + Controls */}
      <div className="absolute bottom-4 right-4 flex items-center gap-3 z-20 hud">
        {Array.from({ length: 3 }).map((_, i) => (
          <FaHeart key={i} size={24} color={i < levelLives ? "#EF4444" : "#4B5563"} />
        ))}

        <button
          onClick={() => setPaused((prev) => !prev)}
          className="p-2 btn-pause flex items-center justify-center"
        >
          {paused ? <FaPlay size={18} /> : <FaPause size={18} />}
        </button>

        <button
          onClick={() => {
            setGameOver(false);
            setLevelDone(false);
            setEvents([]);
            setStartedAt(null);
            setBalloons([]);
            setNextBalloonId(0);
            setTimeLeft(Math.max(30, 60 - level * 5));
            setScore(0);
            setLevelLives(3);
          }}
          className="p-2 btn-restart flex items-center justify-center"
        >
          <FaRedo size={18} />
        </button>
      </div>

      {/* Timer */}
      <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-20 hud">
        <div className="text-2xl font-bold text-center">⏱️ {timeLeft}s</div>
      </div>

      {/* Balloons */}
      {balloons.map((b) => (
        <Balloon
          key={b.id}
          id={b.id}
          color={b.color}
          onPop={handlePop}
          speed={speed}
          initialPos={b.initialPos}
          paused={paused}
        />
      ))}
    </div>
  ) : (
    <LevelSummary
    onNext={() => {
    const userId = auth.currentUser?.uid || "guest";

    saveGameData(userId, level, score, events)
        .then(() => console.log("Saved successfully!"))
        .catch(err => console.error(err));

    // Reset game state
    setLevelDone(false);
    setEvents([]);
    setStartedAt(null);
    setBalloons([]);
    setNextBalloonId(0);
    setScore(0);
    setLevelLives(3);

    dispatch(nextLevel());
    }}
    currentScore={score}
    previousEvents={events}
    />
  );
}
