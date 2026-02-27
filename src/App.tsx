/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Timer, RotateCcw, Play, Info, CheckCircle2, XCircle, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---

interface Color {
  h: number;
  s: number;
  l: number;
}

type GameStatus = 'idle' | 'playing' | 'gameover';

// --- Constants ---

const GRID_SIZE = 5;
const INITIAL_TIME = 15;
const TIME_BONUS = 2;
const INITIAL_DIFF = 15; // Initial lightness difference in %
const MIN_DIFF = 1.5; // Minimum difference for extreme difficulty
const MAX_LEVEL = 25; // Maximum level of the challenge

// --- Utilities ---

const generateRandomColor = (): Color => ({
  h: Math.floor(Math.random() * 360),
  s: 40 + Math.floor(Math.random() * 40), // 40-80% saturation
  l: 30 + Math.floor(Math.random() * 40), // 30-70% lightness
});

const colorToCSS = (color: Color) => `hsl(${color.h}, ${color.s}%, ${color.l}%)`;

export default function App() {
  const [status, setStatus] = useState<GameStatus>('idle');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [level, setLevel] = useState(1);
  const [grid, setGrid] = useState<{ color: Color; isTarget: boolean }[]>([]);
  const [lastResult, setLastResult] = useState<{ success: boolean; base: Color; target: Color } | null>(null);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // --- Game Logic ---

  const generateLevel = useCallback(() => {
    const base = generateRandomColor();
    // Difficulty formula: difference decreases as level increases
    const diffValue = Math.max(MIN_DIFF, INITIAL_DIFF / (1 + (level - 1) * 0.15));
    
    // Randomly decide whether to make it lighter or darker
    const isLighter = Math.random() > 0.5;
    const targetL = isLighter 
      ? Math.min(95, base.l + diffValue) 
      : Math.max(5, base.l - diffValue);
    
    const target: Color = { ...base, l: targetL };
    const targetIndex = Math.floor(Math.random() * (GRID_SIZE * GRID_SIZE));

    const newGrid = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({
      color: i === targetIndex ? target : base,
      isTarget: i === targetIndex,
    }));

    setGrid(newGrid);
    setLastResult(null);
  }, [level]);

  const startGame = () => {
    setScore(0);
    setLevel(1);
    setTimeLeft(INITIAL_TIME);
    setStatus('playing');
    generateLevel();
  };

  const handleBlockClick = (isTarget: boolean, base: Color, target: Color) => {
    if (status !== 'playing') return;

    if (isTarget) {
      const nextLevel = level + 1;
      setScore(s => s + 1);
      
      if (nextLevel > MAX_LEVEL) {
        setScore(MAX_LEVEL);
        gameOver();
        return;
      }

      setLevel(nextLevel);
      setTimeLeft(t => Math.min(30, t + TIME_BONUS));
      setLastResult({ success: true, base, target });
      // Small delay to show feedback before next level
      setTimeout(() => generateLevel(), 200);
    } else {
      // Wrong choice penalty
      setTimeLeft(t => Math.max(0, t - 3));
      setLastResult({ success: false, base, target });
    }
  };

  const gameOver = useCallback(() => {
    setStatus('gameover');
    if (timerRef.current) clearInterval(timerRef.current);
    if (score > 10) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [score]);

  // --- Effects ---

  useEffect(() => {
    if (status === 'playing') {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 0) {
            gameOver();
            return 0;
          }
          return t - 0.1;
        });
      }, 100);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, gameOver]);

  // --- Render Helpers ---

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-[#1C1917] font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-stone-200 z-50 flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white shadow-sm">
            <Play size={18} fill="currentColor" />
          </div>
          <h1 className="font-bold tracking-tight text-lg">ColorChallenge <span className="text-stone-400 font-normal ml-1 hidden sm:inline">色彩敏感度挑战</span></h1>
        </div>
        
        {status === 'playing' && (
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Trophy size={16} className="text-amber-500" />
              <span className="font-mono font-bold text-xl">{score}</span>
            </div>
            <div className={cn(
              "flex items-center gap-2 px-3 py-1 rounded-full transition-colors",
              timeLeft < 5 ? "bg-red-100 text-red-600" : "bg-stone-100 text-stone-600"
            )}>
              <Timer size={16} />
              <span className="font-mono font-bold text-xl">{timeLeft.toFixed(1)}s</span>
            </div>
          </div>
        )}
      </header>

      <main className="pt-24 pb-12 px-4 flex flex-col items-center max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          {status === 'idle' && (
            <motion.div 
              key="idle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center space-y-8"
            >
              <div className="space-y-4">
                <h2 className="text-4xl font-black tracking-tighter sm:text-6xl">
                  SHARPEN YOUR <br />
                  <span className="text-emerald-600">COLOR SENSE</span>
                </h2>
                <p className="text-stone-500 max-w-md mx-auto text-lg leading-relaxed">
                  A precision training tool for artists. Spot the subtly different hue in the grid. 
                  Difficulty scales with your accuracy.
                </p>
                <p className="text-stone-400 text-sm">专为艺术生设计的色彩敏感度训练工具。在网格中找出细微差异的色块。</p>
              </div>

              <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto">
                {[...Array(9)].map((_, i) => (
                  <div 
                    key={i} 
                    className="aspect-square rounded-xl shadow-inner"
                    style={{ backgroundColor: colorToCSS({ h: 160 + i * 5, s: 60, l: 50 + (i === 4 ? 5 : 0) }) }}
                  />
                ))}
              </div>

              <button 
                onClick={startGame}
                className="group relative px-8 py-4 bg-[#1C1917] text-white rounded-2xl font-bold text-xl shadow-xl hover:shadow-emerald-200/50 transition-all hover:-translate-y-1 active:translate-y-0 overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  START CHALLENGE <ChevronRight size={20} />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </motion.div>
          )}

          {status === 'playing' && (
            <motion.div 
              key="playing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full space-y-8"
            >
              {/* Game Grid */}
              <div 
                className="grid gap-2 sm:gap-4 w-full aspect-square bg-white p-4 sm:p-6 rounded-[2rem] shadow-2xl shadow-stone-200 border border-stone-100"
                style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}
              >
                {grid.map((block, i) => (
                  <motion.button
                    key={`${level}-${i}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleBlockClick(block.isTarget, grid[0].color, block.color)}
                    className="w-full h-full rounded-lg sm:rounded-xl shadow-sm transition-shadow hover:shadow-md"
                    style={{ backgroundColor: colorToCSS(block.color) }}
                  />
                ))}
              </div>

              {/* Visual Explanation / Info */}
              <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-stone-400">
                    <Info size={16} />
                    <span className="text-xs font-bold uppercase tracking-widest">Color Analysis</span>
                  </div>
                  <div className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded uppercase tracking-tighter border border-emerald-100">
                    Active Session
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-stone-400 uppercase tracking-tight">Progress <span className="text-[10px] opacity-50 ml-1">当前进度</span></p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black">{level}</span>
                      <span className="text-stone-300 font-bold">/ {MAX_LEVEL}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-bold text-stone-400 uppercase tracking-tight">Difficulty Metrics <span className="text-[10px] opacity-50 ml-1">难度指标</span></p>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-stone-500">Lightness Delta</span>
                        <span className="font-mono">
                          ±{Math.max(MIN_DIFF, INITIAL_DIFF / (1 + (level - 1) * 0.15)).toFixed(2)}%
                        </span>
                      </div>
                      <div className="w-full h-1 bg-stone-100 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-emerald-500"
                          initial={{ width: "100%" }}
                          animate={{ width: `${Math.max(5, (INITIAL_DIFF / (1 + (level - 1) * 0.15)) / INITIAL_DIFF * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 pt-4 border-t border-stone-50">
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-stone-400 uppercase tracking-tight">Hue Profile <span className="text-[10px] opacity-50 ml-1">色彩概况</span></p>
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col items-center gap-1">
                        <div 
                          className="w-10 h-10 rounded-lg shadow-inner border border-stone-200"
                          style={{ backgroundColor: grid.length > 0 ? colorToCSS(grid[0].color) : 'transparent' }}
                        />
                        <span className="text-[8px] font-bold text-stone-400 uppercase">Base</span>
                      </div>
                      <div className="h-4 w-px bg-stone-100" />
                      <div className="flex flex-col items-center gap-1">
                        <div 
                          className="w-10 h-10 rounded-lg shadow-inner border border-stone-200"
                          style={{ backgroundColor: grid.length > 0 ? colorToCSS(grid.find(b => b.isTarget)?.color || grid[0].color) : 'transparent' }}
                        />
                        <span className="text-[8px] font-bold text-emerald-500 uppercase">Target</span>
                      </div>
                      <div className="ml-2 text-[10px] font-mono text-stone-500 leading-tight">
                        H: {grid.length > 0 ? grid[0].color.h : 0}°<br />
                        S: {grid.length > 0 ? grid[0].color.s : 0}%
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-50">
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    <span className="font-bold text-stone-600">Tip:</span> Art students should focus on the "vibration" between blocks. 
                    As the delta drops below 3%, look for the block that appears slightly "flatter" or "sharper" than the rest.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {status === 'gameover' && (
            <motion.div 
              key="gameover"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-8 w-full"
            >
              <div className="bg-white rounded-[2.5rem] p-12 shadow-2xl border border-stone-100 space-y-6">
                <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-3xl flex items-center justify-center mx-auto mb-4">
                  <Trophy size={40} />
                </div>
                <h2 className="text-4xl font-black tracking-tight">CHALLENGE COMPLETE</h2>
                <p className="text-stone-400 -mt-4 font-medium uppercase tracking-widest text-xs">挑战已结束</p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-stone-50 p-6 rounded-2xl border border-stone-100">
                    <p className="text-stone-500 text-sm font-bold uppercase mb-1">Final Score <span className="block text-[10px] opacity-50">最终得分</span></p>
                    <p className="text-4xl font-black text-emerald-600">{score}</p>
                  </div>
                  <div className="bg-stone-50 p-6 rounded-2xl border border-stone-100">
                    <p className="text-stone-500 text-sm font-bold uppercase mb-1">Target Level <span className="block text-[10px] opacity-50">目标等级</span></p>
                    <p className="text-4xl font-black text-teal-600">{MAX_LEVEL}</p>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-stone-100">
                  <p className="text-stone-500 text-sm italic">
                    {score >= MAX_LEVEL ? "Perfect! You've mastered the color sensitivity challenge." :
                     score < 10 ? "Keep practicing! Color sensitivity is a muscle." : 
                     score < 20 ? "Impressive! You have a keen eye for detail." : 
                     "Masterful! Your color perception is professional grade."}
                  </p>
                </div>
              </div>

              <button 
                onClick={startGame}
                className="flex items-center gap-2 mx-auto px-8 py-4 bg-[#1C1917] text-white rounded-2xl font-bold text-xl shadow-xl hover:bg-emerald-600 transition-all hover:-translate-y-1"
              >
                <RotateCcw size={20} /> TRY AGAIN
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer / Instructions */}
      <footer className="mt-auto py-8 text-center text-stone-400 text-sm">
        <p>© 2024 ColorChallenge • Professional Art Training</p>
      </footer>
    </div>
  );
}
