import React, { createContext, useState, useEffect } from 'react';
import { getHighScores } from './gameLogic';

export const GameContext = createContext();

export const GameProvider = ({ children }) => {
  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem('flipmatch_config');
    const parsed = saved ? JSON.parse(saved) : {};
    return { mode: 'timeTrial', diff: 'normal', theme: 'emojis', vsCpu: false, ...parsed };
  });

  const [username, setUsername] = useState(() => {
    return localStorage.getItem('player_name') || 'Player 1';
  });

  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem('flipmatch_volume');
    return saved ? parseFloat(saved) : 1;
  });

  const [scores, setScores] = useState([]);

  // --- NEW V4 STATE ---
  const [coins, setCoins] = useState(() => {
    const saved = localStorage.getItem('flipmatch_coins');
    return saved ? parseInt(saved, 10) : 0; // Default 0 coins
  });

  const [inventory, setInventory] = useState(() => {
    const saved = localStorage.getItem('flipmatch_inventory');
    return saved ? JSON.parse(saved) : { freeze: 0, eye: 0, heart: 0 };
  });

  const [unlockedThemes, setUnlockedThemes] = useState(() => {
    const saved = localStorage.getItem('flipmatch_unlocked_themes');
    return saved ? JSON.parse(saved) : ['emojis']; // Emojis unlocked by default
  });

  const [achievements, setAchievements] = useState(() => {
    const saved = localStorage.getItem('flipmatch_achievements');
    return saved ? JSON.parse(saved) : [];
  });

  // Apply theme class to document body whenever config changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', config.theme);
    localStorage.setItem('flipmatch_config', JSON.stringify(config));
  }, [config]);

  // Save volume changes
  useEffect(() => {
    localStorage.setItem('flipmatch_volume', volume.toString());
  }, [volume]);

  // Save username changes
  useEffect(() => {
    localStorage.setItem('player_name', username);
  }, [username]);

  // Save V4 Data
  useEffect(() => { localStorage.setItem('flipmatch_coins', coins.toString()); }, [coins]);
  useEffect(() => { localStorage.setItem('flipmatch_inventory', JSON.stringify(inventory)); }, [inventory]);
  useEffect(() => { localStorage.setItem('flipmatch_unlocked_themes', JSON.stringify(unlockedThemes)); }, [unlockedThemes]);
  useEffect(() => { localStorage.setItem('flipmatch_achievements', JSON.stringify(achievements)); }, [achievements]);

  // Load scores initially
  useEffect(() => {
    setScores(getHighScores());
  }, []);

  const refreshScores = () => {
    setScores(getHighScores());
  };

  return (
    <GameContext.Provider value={{
      config, setConfig,
      username, setUsername,
      volume, setVolume,
      scores, refreshScores,
      coins, setCoins,
      inventory, setInventory,
      unlockedThemes, setUnlockedThemes,
      achievements, setAchievements
    }}>
      {children}
    </GameContext.Provider>
  );
};
