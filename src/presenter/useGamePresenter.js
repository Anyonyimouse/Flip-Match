import { useState, useEffect, useCallback, useRef, useContext } from "react";
import { buildDeck, CONFIG } from "../model/gameLogic";
import { GameContext } from "../model/GameContext";
import { playSound } from "../utils/audio";

export function useGamePresenter(onEnd) {
  const { config, volume } = useContext(GameContext);
  const { mode, diff, theme, vsCpu } = config;
  const cfg = CONFIG[mode][diff];

  const [isPreview, setIsPreview] = useState(true);
  const [cards, setCards] = useState(() =>
    buildDeck(cfg.grid, theme).map((c) => ({
      ...c,
      flipped: true, 
    }))
  );

  const [flipped, setFlipped] = useState([]);
  const [timeLeft, setTimeLeft] = useState(mode === "timeTrial" ? cfg.time : null);
  const [hearts, setHearts] = useState(mode === "hearts" ? cfg.hearts : null);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [locked, setLocked] = useState(false);
  const [bonusPopup, setBonusPopup] = useState(null);
  const [score, setScore] = useState(0);
  
  // Multiplayer & Bot states
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [score1, setScore1] = useState(0);
  const [score2, setScore2] = useState(0);
  const botMemory = useRef(new Map());

  const stats = useRef({
    totalFlips: 0,
    matchFlips: 0,
    wrongFlips: 0,
  });

  // ---------------------------------------------------------
  // 1. PREVIEW TIMER
  // ---------------------------------------------------------
  useEffect(() => {
    if (!isPreview) return;
    const timeout = setTimeout(() => {
      setCards((prev) => prev.map((c) => ({ ...c, flipped: false })));
      setIsPreview(false);
    }, 1500);
    return () => clearTimeout(timeout);
  }, [isPreview]);

  // ---------------------------------------------------------
  // 2. TIMER LOGIC
  // ---------------------------------------------------------
  const [isFrozen, setIsFrozen] = useState(false);
  const [eyeActive, setEyeActive] = useState(false);
  const { inventory, setInventory } = useContext(GameContext);

  useEffect(() => {
    if (mode !== "timeTrial" || timeLeft <= 0 || isPreview || isFrozen) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [mode, timeLeft, isPreview, isFrozen]);

  // POWERUPS API
  const useItem = useCallback((itemId) => {
    if (inventory[itemId] > 0) {
      setInventory(prev => ({ ...prev, [itemId]: prev[itemId] - 1 }));
      playSound("match", volume);
      
      if (itemId === 'freeze' && mode === 'timeTrial') {
        setIsFrozen(true);
        setBonusPopup("Time Frozen!");
        setTimeout(() => setIsFrozen(false), 5000);
      } else if (itemId === 'heart' && mode === 'hearts') {
        setHearts(h => h + 1);
        setBonusPopup("+1 Heart!");
      } else if (itemId === 'eye') {
        setEyeActive(true);
        setBonusPopup("All-Seeing Eye!");
        setTimeout(() => setEyeActive(false), 1500);
      } else {
        // Refund if used in wrong mode somehow
        setInventory(prev => ({ ...prev, [itemId]: prev[itemId] + 1 }));
      }
      
      setTimeout(() => setBonusPopup(null), 1500);
    }
  }, [inventory, mode, setInventory, volume]);

  // ---------------------------------------------------------
  // 3. GAME END CHECK
  // ---------------------------------------------------------
  useEffect(() => {
    const allCleared = cards.length > 0 && cards.every((c) => c.matched || c.removed);
    const outOfTime = mode === "timeTrial" && timeLeft === 0;
    const outOfHearts = mode === "hearts" && hearts === 0;

    if (allCleared || outOfTime || outOfHearts) {
      if (allCleared) playSound("win", volume);
      
      const timeout = setTimeout(() => {
        onEnd({
          won: allCleared && (mode === "hearts" ? hearts > 0 : true),
          stats: {
            ...stats.current,
            maxStreak,
            heartsLeft: hearts || 0,
            timeLeft: timeLeft || 0,
            score: mode === "multiplayer" ? Math.max(score1, score2) : score, 
            score1,
            score2,
            winner: score1 > score2 ? 1 : score2 > score1 ? 2 : 0, // 0 for tie
          },
        });
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [cards, timeLeft, hearts, mode, onEnd, maxStreak, score, score1, score2, volume]);

  // ---------------------------------------------------------
  // BOT LOGIC
  // ---------------------------------------------------------
  const memorize = useCallback((idx, emoji) => {
    if (mode !== "multiplayer" || !vsCpu) return;
    
    // Retention chance scales with difficulty
    let chance = 0.5;
    if (diff === 'normal') chance = 0.2;
    if (diff === 'medium') chance = 0.5;
    if (diff === 'hard') chance = 0.85;
    if (diff === 'expert') chance = 1.0;

    if (Math.random() <= chance) {
      const mem = botMemory.current;
      if (!mem.has(emoji)) mem.set(emoji, new Set());
      mem.get(emoji).add(idx);
    }
  }, [mode, vsCpu, diff]);

  // ---------------------------------------------------------
  // 4. HANDLE FLIP
  // ---------------------------------------------------------
  const handleFlip = useCallback(
    (idx, isBot = false) => {
      // Prevent human from clicking during bot's turn
      if (mode === "multiplayer" && vsCpu && currentPlayer === 2 && !isBot) return;

      if (
        isPreview || locked || flipped.length === 2 ||
        cards[idx].flipped || cards[idx].matched || cards[idx].removed
      ) return;

      playSound("flip", volume);
      
      // Bot memorizes the card just flipped
      memorize(idx, cards[idx].emoji);

      // WILDCARD INSTANT MATCH
      if (cards[idx].isWildcard) {
        setCards((prev) => {
          const newC = [...prev];
          newC[idx] = { ...newC[idx], flipped: true, matched: true };
          return newC;
        });
        playSound("wildcard", volume);
        setBonusPopup("Wildcard!");
        setTimeout(() => setBonusPopup(null), 1500);
        
        if (mode === "multiplayer") {
           if (currentPlayer === 1) setScore1(s => s + 15);
           else setScore2(s => s + 15);
        } else {
           setScore(prev => prev + 15);
        }
        return;
      }

      const newCards = [...cards];
      newCards[idx] = { ...newCards[idx], flipped: true };
      setCards(newCards);

      stats.current.totalFlips++;
      const newFlipped = [...flipped, idx];

      if (newFlipped.length === 2) {
        setLocked(true);
        setFlipped(newFlipped);

        const [a, b] = newFlipped;
        const isMatch = newCards[a].emoji === newCards[b].emoji;

        setTimeout(() => {
          if (!isMatch && mode === "hearts") {
            setHearts((h) => Math.max(0, h - 1));
            playSound("mismatch", volume);
          }

          if (isMatch) {
            stats.current.matchFlips++;
            playSound("match", volume);

            if (mode === "multiplayer") {
              if (currentPlayer === 1) setScore1(s => s + 10);
              else setScore2(s => s + 10);
            } else {
              setScore(prev => prev + 10);
            }

            setStreak((s) => {
              const ns = s + 1;
              setMaxStreak((ms) => Math.max(ms, ns));
              return ns;
            });

            if (mode === "timeTrial") {
              const bonusValue = cfg.bonus || 0;
              setTimeLeft((t) => t + bonusValue);
            }
          } else {
            setStreak(0);
            stats.current.wrongFlips++;
            
            if (mode !== "hearts") {
               playSound("mismatch", volume * 0.5); 
            }

            if (mode === "multiplayer") {
              setCurrentPlayer(p => (p === 1 ? 2 : 1));
            }
          }

          setCards((prevCards) => {
            const updated = [...prevCards];

            if (isMatch) {
              updated[a].matched = true;
              updated[b].matched = true;
            } else {
              updated[a].flipped = false;
              updated[b].flipped = false;

              if (mode === "hearts") {
                [a, b].forEach((i) => {
                  updated[i].wrongCount++;
                  if (updated[i].wrongCount > cfg.removeAfter) {
                    updated[i].removed = true;
                  }
                });
              }
            }
            return updated;
          });

          setFlipped([]);
          setLocked(false);
        }, 600);
      } else {
        setFlipped(newFlipped);
      }
    },
    [cards, flipped, locked, mode, cfg, isPreview, currentPlayer, volume, memorize]
  );

  // ---------------------------------------------------------
  // BOT TURN EFFECT
  // ---------------------------------------------------------
  useEffect(() => {
    if (mode !== "multiplayer" || !vsCpu || currentPlayer !== 2 || locked || isPreview) return;
    
    const botTimer = setTimeout(() => {
       let targetIdx = -1;

       if (flipped.length === 0) {
         // FIRST FLIP
         // Look for any fully memorized pair
         for (let indices of botMemory.current.values()) {
           if (indices.size >= 2) {
             const arr = Array.from(indices);
             // Ensure neither is matched yet
             if (!cards[arr[0]].matched && !cards[arr[1]].matched) {
                targetIdx = arr[0];
                break;
             }
           }
         }
         
         // Otherwise random
         if (targetIdx === -1) {
            const available = cards.map((c, i) => (!c.flipped && !c.matched ? i : -1)).filter(i => i !== -1);
            if (available.length > 0) {
               targetIdx = available[Math.floor(Math.random() * available.length)];
            }
         }
       } else if (flipped.length === 1) {
         // SECOND FLIP
         const firstIdx = flipped[0];
         const firstEmoji = cards[firstIdx].emoji;
         
         // Does bot know where the match is?
         if (botMemory.current.has(firstEmoji) && botMemory.current.get(firstEmoji).size > 1) {
            const arr = Array.from(botMemory.current.get(firstEmoji));
            const found = arr.find(i => i !== firstIdx && !cards[i].matched);
            if (found !== undefined) targetIdx = found;
         }
         
         if (targetIdx === -1) {
             const available = cards.map((c, i) => (!c.flipped && !c.matched && i !== firstIdx ? i : -1)).filter(i => i !== -1);
             if (available.length > 0) {
               targetIdx = available[Math.floor(Math.random() * available.length)];
             }
         }
       }
       
       if (targetIdx !== -1) {
         handleFlip(targetIdx, true);
       }
    }, 800); 

    return () => clearTimeout(botTimer);
  }, [currentPlayer, mode, vsCpu, locked, isPreview, flipped, cards, handleFlip]);


  return {
    cards,
    timeLeft,
    hearts,
    streak,
    score,
    score1,
    score2,
    currentPlayer,
    handleFlip,
    gridSize: cfg.grid,
    bonusPopup,
    eyeActive,
    isFrozen,
    useItem,
  };
}