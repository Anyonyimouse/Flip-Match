import React, { useState } from "react";
import { ChevronLeft, Trash2, Trophy, Clock, Heart, Filter, SlidersHorizontal, Hash } from "lucide-react";
import ParticlesBackground from "../assets/Particles.jsx";

export default function Leaderboard({ scores, setGameState, setScores }) {
  // 1. Updated sort criteria to include 'score'
  const [sortCriteria, setSortCriteria] = useState('score'); 
  const [viewMode, setViewMode] = useState('all'); 
  const [viewDiff, setViewDiff] = useState('all'); 

  const clearLeaderboard = () => {
    if (window.confirm("Delete all top ranks?")) {
      localStorage.removeItem("flipmatch_leaderboard");
      setScores([]);
    }
  };

  const getFilteredAndSortedScores = (mode) => {
    let filtered = scores.filter(s => s.mode === mode);
    if (viewDiff !== 'all') {
      filtered = filtered.filter(s => s.diff === viewDiff);
    }

    return [...filtered].sort((a, b) => {
      if (sortCriteria === 'score') {
        // Primary: Numerical Score, Secondary: Rank Tier
        return b.score - a.score;
      } else {
        // Primary: Rank Tier (S > A > B), Secondary: Score
        const rankOrder = { S: 3, A: 2, B: 1, C: 0 };
        if (rankOrder[b.rank] !== rankOrder[a.rank]) {
          return rankOrder[b.rank] - rankOrder[a.rank];
        }
        return b.score - a.score;
      }
    });
  };

  // 2. Updated ScoreCard to display the points
  const ScoreCard = ({ score, idx }) => (
    <div className="group relative bg-white/[0.03] border border-white/5 p-4 rounded-2xl flex justify-between items-center transition-all hover:bg-white/[0.06] hover:translate-x-1">
      <div className={`absolute left-0 w-1 h-8 rounded-full blur-[2px] opacity-50 ${
        score.rank === 'S' ? 'bg-yellow-400' : score.rank === 'A' ? 'bg-emerald-400' : 'bg-sky-400'
      }`} />
      
      <div className="flex items-center gap-4 pl-2">
        <span className="text-slate-600 font-mono text-xs font-bold">{(idx + 1).toString().padStart(2, '0')}</span>
        <div>
          <p className="text-sm font-bold text-slate-200 capitalize tracking-tight">{score.diff}</p>
          {/* Displaying the dedicated score */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-black text-indigo-400 font-mono">{score.score} PTS</span>
            <span className="text-[8px] text-slate-600">•</span>
            <span className="text-[9px] text-slate-500 font-medium uppercase tracking-wider">{score.date}</span>
          </div>
        </div>
      </div>

      <div className="text-right">
        <span className={`text-xl font-black italic ${
          score.rank === 'S' ? 'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.3)]' : 
          score.rank === 'A' ? 'text-emerald-400' : 'text-sky-400'
        }`}>{score.rank}</span>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center">
      <ParticlesBackground />
      
      <header className="sticky top-0 z-20 w-full max-w-5xl px-6 py-6 flex flex-col lg:flex-row gap-6 justify-between items-center backdrop-blur-md bg-[#05060b]/80 border-b border-white/5">
        <div className="flex items-center gap-6">
          <button onClick={() => setGameState("menu")} className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-white transition-colors">
            <ChevronLeft size={16} /> Back
          </button>
          <h2 className="text-xl font-black tracking-tighter text-white uppercase italic">Hall of Fame</h2>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {/* Mode Filter */}
          <div className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl border border-white/10">
            <Filter size={12} className="text-slate-500" />
            <select 
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value)}
              className="bg-transparent text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer text-white"
            >
              <option value="all" className="bg-[#0f111a]">All Modes</option>
              <option value="timeTrial" className="bg-[#0f111a]">Timed</option>
              <option value="hearts" className="bg-[#0f111a]">Survival</option>
            </select>
          </div>

          {/* Difficulty Filter */}
          <div className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl border border-white/10">
            <SlidersHorizontal size={12} className="text-slate-500" />
            <select 
              value={viewDiff}
              onChange={(e) => setViewDiff(e.target.value)}
              className="bg-transparent text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer text-white"
            >
              <option value="all" className="bg-[#0f111a]">All Diffs</option>
              <option value="normal" className="bg-[#0f111a]">Normal</option>
              <option value="hard" className="bg-[#0f111a]">Hard</option>
              <option value="expert" className="bg-[#0f111a]">Expert</option>
            </select>
          </div>

          {/* 3. Updated Sort Controls */}
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
            {['score', 'rank'].map(type => (
              <button 
                key={type}
                onClick={() => setSortCriteria(type)}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${sortCriteria === type ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {type}
              </button>
            ))}
          </div>

          <button onClick={clearLeaderboard} className="p-2 text-slate-500 hover:text-red-400 transition-colors bg-white/5 rounded-xl border border-white/10">
            <Trash2 size={16} />
          </button>
        </div>
      </header>

      <main className={`relative z-10 w-full max-w-5xl px-6 py-10 grid gap-12 transition-all duration-500 ${
        viewMode === 'all' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-2xl'
      }`}>
        
        {(viewMode === 'all' || viewMode === 'timeTrial') && (
          <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-3">
                <Clock size={18} className="text-indigo-400" />
                <h3 className="text-xs font-black text-white uppercase tracking-[0.3em]">Timed Session</h3>
              </div>
            </div>
            <div className="space-y-3">
              {getFilteredAndSortedScores('timeTrial').length > 0 ? (
                getFilteredAndSortedScores('timeTrial').map((score, idx) => (
                  <ScoreCard key={score.id} score={score} idx={idx} />
                ))
              ) : (
                <EmptyState />
              )}
            </div>
          </section>
        )}

        {(viewMode === 'all' || viewMode === 'hearts') && (
          <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-3">
                <Heart size={18} className="text-rose-400" />
                <h3 className="text-xs font-black text-white uppercase tracking-[0.3em]">Survival Session</h3>
              </div>
            </div>
            <div className="space-y-3">
              {getFilteredAndSortedScores('hearts').length > 0 ? (
                getFilteredAndSortedScores('hearts').map((score, idx) => (
                  <ScoreCard key={score.id} score={score} idx={idx} />
                ))
              ) : (
                <EmptyState />
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="py-20 text-center border border-dashed border-white/10 rounded-[2.5rem] bg-white/[0.01]">
      <Trophy size={32} className="mx-auto mb-4 text-slate-800 opacity-10" />
      <p className="text-[9px] text-slate-600 uppercase font-black tracking-widest">No matching results found</p>
    </div>
  );
}