export const THEMES = {
  emojis: ["🐉","🦋","🌙","⚡","🔥","🌊","🍄","🦊","🌸","🎭","🦁","🐬","🌈","🦄","🎯","🧿"],
  space: ["🚀","🛸","👽","👾","🌍","☄️","🌌","🛰️","🔭","🌑","⭐","🧑‍🚀","🪐","💫","🌠","🌞"],
  animals: ["🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼","🐨","🐯","🦁","🐮","🐷","🐸","🐒","🐔"],
  food: ["🍔","🍕","🍟","🌭","🍿","🍩","🍪","🍫","🍬","🍭","🍎","🍓","🍉","🍇","🍌","🍒"],
};

export const CONFIG = {
  timeTrial: {
    normal: { time: 10, grid: 4, bonus: 2 },
    medium: { time: 15, grid: 5, bonus: 3 }, 
    hard: { time: 25, grid: 6, bonus: 5 }, 
    expert: { time: 20, grid: 6, bonus: 5 }, 
  },
  hearts: {
    normal: { hearts: 5, grid: 4 },
    medium: { hearts: 4, grid: 5, removeAfter: 1 },
    hard: { hearts: 3, grid: 6, removeAfter: 2 },
    expert: { hearts: 3, grid: 6, removeAfter: 0 },
  },
  multiplayer: { // No time/hearts config needed, just grid size
    normal: { grid: 4 },
    medium: { grid: 5 },
    hard: { grid: 6 },
    expert: { grid: 6 },
  }
};

// -----------------------------
// Build Deck: Fixed Fisher-Yates Shuffle
// -----------------------------
export function buildDeck(gridSize, themeKey = "emojis") {
  const total = gridSize * gridSize;
  const pairsCount = Math.floor(total / 2);
  
  const themeAssets = THEMES[themeKey] || THEMES.emojis;
  
  let selected = [];
  for (let i = 0; i < pairsCount; i++) {
    selected.push(themeAssets[i % themeAssets.length]);
  }
  
  // Create pairs
  let deck = [...selected, ...selected];
  
  // Handle odd grids (like 5x5) by adding a single "Wildcard"
  if (total % 2 !== 0) {
    deck.push("⭐"); 
  }

  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck.map((emoji, i) => ({
    id: i,
    emoji,
    flipped: false,
    matched: false,
    removed: false,
    wrongCount: 0,
    isWildcard: emoji === "⭐",
  }));
}

// -----------------------------
// Ranking & Scoring: Dynamic Thresholds
// -----------------------------
export function getRank(score, mode, diff) {
  if (score >= 200) return "S";
  if (score >= 120) return "A";
  if (score >= 60) return "B";
  return "C";
}

// -----------------------------
// Scoring Calculation
// -----------------------------
const POINTS_PER_MATCH = 10;

export function calculateScore(stats, mode) {
  const matchPoints = stats.matchFlips * POINTS_PER_MATCH;
  
  if (mode === "timeTrial") {
    // Bonus for speed (timeLeft) and Streaks
    return matchPoints + (stats.timeLeft * 2) + (stats.maxStreak * 5) - (stats.wrongFlips * 1);
  } else if (mode === "hearts") {
    // Survival bonus for remaining hearts
    return matchPoints + (stats.heartsLeft * 25) + (stats.maxStreak * 10);
  } else {
    // Multiplayer mode logic
    return matchPoints + (stats.maxStreak * 5);
  }
}

// -----------------------------
// Save & Get High Scores
// -----------------------------
export function saveHighScore(mode, diff, theme, stats) {
  // Don't save multiplayer scores to the main leaderboard
  if (mode === "multiplayer") return;

  const finalScore = calculateScore(stats, mode);
  const rank = getRank(finalScore, mode, diff); 
  const key = `flipmatch_leaderboard`;
  const existingScores = JSON.parse(localStorage.getItem(key) || "[]");

  const newEntry = {
    id: Date.now(),
    mode,
    diff,
    theme,
    rank,
    score: Math.max(0, finalScore), // Prevent negative scores
    date: new Date().toLocaleDateString(),
    username: stats.username || "Player 1",
  };

  const updatedScores = [newEntry, ...existingScores]
    .sort((a, b) => b.score - a.score) 
    .slice(0, 15);
    
  localStorage.setItem(key, JSON.stringify(updatedScores));
}

export function getHighScores() {
  return JSON.parse(localStorage.getItem(`flipmatch_leaderboard`) || "[]");
}

// -----------------------------
// Achievements Logic
// -----------------------------
export const ACHIEVEMENTS = [
  { id: 'first_win', title: 'First Blood', desc: 'Win your first game.', reward: 50 },
  { id: 'flawless', title: 'Flawless', desc: 'Win a game without making a single mistake.', reward: 250 },
  { id: 'speed_demon', title: 'Speed Demon', desc: 'Win a Normal Timed game with >5 seconds remaining.', reward: 150 },
  { id: 'grandmaster', title: 'Grandmaster', desc: 'Beat the Expert CPU in Versus mode.', reward: 500 },
];

export function checkAchievements(stats, config, currentAchievements) {
  const newUnlocks = [];
  const has = (id) => currentAchievements.includes(id);

  if (!has('first_win')) {
    newUnlocks.push('first_win');
  }

  if (!has('flawless') && stats.wrongFlips === 0) {
    newUnlocks.push('flawless');
  }

  if (!has('speed_demon') && config.mode === 'timeTrial' && config.diff === 'normal' && stats.timeLeft > 5) {
    newUnlocks.push('speed_demon');
  }

  if (!has('grandmaster') && config.mode === 'multiplayer' && config.vsCpu && config.diff === 'expert' && stats.winner === 1) {
    newUnlocks.push('grandmaster');
  }

  return newUnlocks;
}