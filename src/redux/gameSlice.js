// gameSlice.js
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  level: 1,
  score: 0,
  lives: 3,
  targetColor: "red",
  speed: 1,
};

const gameSlice = createSlice({
  name: "game",
  initialState,
  reducers: {
    nextLevel: (state) => {
      state.level += 1;
      state.lives = 3; // reset lives each level
      state.score = state.score; // keep total score
    },
    resetLevel: (state) => {
      state.lives = 3;
      state.score = 0;
      state.level = 1;
    },
    addScore: (state, action) => {
      state.score += action.payload || 10; // default 10 points per pop
    },
    loseLife: (state) => {
      state.lives = Math.max(0, state.lives - 1);
    },
    setTargetColor: (state, action) => {
      state.targetColor = action.payload;
    },
    setSpeed: (state, action) => {
      state.speed = action.payload;
    }
  }
});

export const { nextLevel, resetLevel, addScore, loseLife, setTargetColor, setSpeed } = gameSlice.actions;
export default gameSlice.reducer;
