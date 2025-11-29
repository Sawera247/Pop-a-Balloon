import { getDatabase, ref, set, update } from "firebase/database";
import { auth } from "../auth/Firebase"; // your existing firebase setup

export async function saveGameData(userId, level, score, events) {
  if (!userId) return;

  try {
    const db = getDatabase();

    // path: /users/{userId}/levels/level_{level}
    const levelRef = ref(db, `users/${userId}/levels/level_${level}`);
    await set(levelRef, {
      level,
      score,
      events: events || [],
      completedAt: Date.now(),
    });

    // optional: update user stats
    const userRef = ref(db, `users/${userId}`);
    await update(userRef, {
      lastActivity: Date.now(),
      lastLevelCompleted: level,
    });

    console.log(`✓ Level ${level} saved for user ${userId}`);
  } catch (error) {
    console.error("Error saving game data:", error);
  }
}
export async function saveSession(userId, sessionData) {
  if (!userId || !sessionData) return;  
    try {
    const db = getDatabase();
    const sessionRef = ref(db, `users/${userId}/sessions/${sessionData.sessionId}`);
    await set(sessionRef, sessionData);
    console.log(`✓ Session ${sessionData.sessionId} saved for user ${userId}`);
  } catch (error) { 
    console.error("Error saving session data:", error);
    }
}