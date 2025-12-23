'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import ParticlesBackground from '../components/ParticlesBackground';
import { ProvablyFair, getOrCreateSeeds } from '../lib/provablyFair';

// Default players (will be merged with bots from API)
const DEFAULT_PLAYERS = [
  { id: 1, name: 'CryptoKing', avatar: '👑', bet: 0.45, level: 67, color: '#a855f7', isBot: false },
  { id: 2, name: 'MoonBoi', avatar: '🌙', bet: 0.22, level: 23, color: '#3b82f6', isBot: false },
];

const CHAT_MESSAGES = [
  { user: 'NightOwl', level: 42, msg: 'lets gooo 🚀', color: '#a855f7' },
  { user: 'ChadTrader', level: 78, msg: 'all in baby', color: '#3b82f6' },
  { user: 'Wojak', level: 12, msg: 'i always lose lmao', color: '#22c55e' },
  { user: 'PumpIt', level: 56, msg: 'gg', color: '#f59e0b' },
  { user: 'GigaBrain', level: 91, msg: 'easy money', color: '#06b6d4' },
  { user: 'Pepe', level: 33, msg: '🐸🐸🐸', color: '#22c55e' },
];

const RECENT_ROUNDS = [
  { id: 210791, winner: 'charzard', level: 50, avatar: '🐉', won: 1.138, chance: 26.71, badge: 'LAST WINNER', badgeColor: 'yellow' },
  { id: 210750, winner: 'Zaza-man', level: 3, avatar: '😶‍🌫️', won: 1.953, chance: 4.82, badge: 'LUCK OF THE DAY', badgeColor: 'green' },
];

export default function WheelJackpot() {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(60); // 1 minute timer
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winner, setWinner] = useState(null);
  const [betAmount, setBetAmount] = useState('0.1');
  const [onlineCount, setOnlineCount] = useState(247);
  const [players, setPlayers] = useState(DEFAULT_PLAYERS);
  const [roundId, setRoundId] = useState(210792);
  const [showWinModal, setShowWinModal] = useState(false);
  const [provablyFair, setProvablyFair] = useState(null);
  const [nonce, setNonce] = useState(0);
  const wheelRef = useRef(null);
  const timerRef = useRef(null);

  // Load bots from admin API
  useEffect(() => {
    const loadBots = async () => {
      try {
        const res = await fetch('/api/admin?type=bots');
        if (res.ok) {
          const data = await res.json();
          const bots = data.bots || [];
          setPlayers([...DEFAULT_PLAYERS, ...bots]);
        }
      } catch (error) {
        console.error('Failed to load bots:', error);
      }
    };
    loadBots();
    const interval = setInterval(loadBots, 5000);
    return () => clearInterval(interval);
  }, []);

  // Initialize provably fair
  useEffect(() => {
    const seeds = getOrCreateSeeds();
    setProvablyFair(new ProvablyFair(seeds.serverSeed, seeds.clientSeed));
  }, []);

  const totalPot = players.reduce((sum, p) => sum + p.bet, 0);

  // Auto-spin timer (every minute)
  useEffect(() => {
    if (timeLeft > 0 && !isSpinning && players.length >= 2) {
      timerRef.current = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0 && !isSpinning && players.length >= 2) {
      spinWheel();
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [timeLeft, isSpinning, players.length]);

  useEffect(() => {
    const i = setInterval(() => setOnlineCount(p => Math.max(200, p + Math.floor(Math.random() * 7) - 3)), 3000);
    return () => clearInterval(i);
  }, []);

  const spinWheel = async () => {
    if (isSpinning || players.length < 2) return;
    setIsSpinning(true);
    setWinner(null);

    // Determine winner (admin selection or provably fair)
    let winnerIndex = Math.floor(Math.random() * players.length);
    
    try {
      const res = await fetch('/api/admin?type=gameState');
      if (res.ok) {
        const data = await res.json();
        if (data.gameState?.jackpot?.winnerId) {
          const adminWinnerId = data.gameState.jackpot.winnerId;
          winnerIndex = players.findIndex(p => p.id === adminWinnerId);
          if (winnerIndex === -1) winnerIndex = Math.floor(Math.random() * players.length);
        } else if (provablyFair) {
          winnerIndex = await provablyFair.jackpot(players, nonce);
          setNonce(nonce + 1);
        }
      }
    } catch (error) {
      console.error('Failed to check admin winner:', error);
      if (provablyFair) {
        winnerIndex = await provablyFair.jackpot(players, nonce);
        setNonce(nonce + 1);
      }
    }
    
    const segments = players.map(p => ({
      ...p,
      percentage: (p.bet / totalPot) * 100,
      angle: (p.bet / totalPot) * 360
    }));

    let winnerAngle = 0;
    for (let i = 0; i < winnerIndex; i++) {
      winnerAngle += segments[i].angle;
    }
    winnerAngle += segments[winnerIndex].angle / 2;

    // Accelerate then decelerate over 10 seconds
    const spins = 8 + Math.random() * 4; // 8-12 spins
    const targetRotation = rotation + (spins * 360) + (360 - winnerAngle);
    
    setRotation(targetRotation);

    // Play tick sound effect (simulated)
    const tickInterval = setInterval(() => {
      // In production, play actual sound: new Audio('/tick.mp3').play()
    }, 100);

    setTimeout(() => {
      clearInterval(tickInterval);
      const winnerPlayer = players[winnerIndex];
      setWinner(winnerPlayer);
      
      // Confetti and particles
      if (typeof window !== 'undefined') {
        import('canvas-confetti').then((confetti) => {
          confetti.default({
            particleCount: 200,
            spread: 100,
            origin: { y: 0.5 },
            colors: ['#A855F7', '#22C55E', '#FFFFFF'],
          });
        });
      }

      setTimeout(() => {
        setShowWinModal(true);
      }, 500);
    }, 10000);

    setTimeout(() => {
      setIsSpinning(false);
      setWinner(null);
      setTimeLeft(60);
      setRoundId(prev => prev + 1);
    }, 12000);
  };

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const chance = (bet) => totalPot > 0 ? ((bet / totalPot) * 100).toFixed(2) : '0.00';

  const getSegments = () => {
    let cumulative = 0;
    return players.map(p => {
      const start = cumulative;
      const angle = (p.bet / totalPot) * 360;
      cumulative += angle;
      return { ...p, startAngle: start, angle };
    });
  };

  const segments = getSegments();
  const winnerChance = winner ? chance(winner.bet) : '0.00';

  return (
    <div className="min-h-screen text-white relative overflow-hidden">
      <ParticlesBackground />
      
      {/* Background gradient overlay */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#1A0033] via-[#000000] to-[#1A0033] opacity-90 z-0" />

      <div className="relative z-10">
        {/* Header */}
        <header className="h-16 border-b border-purple-500/20 flex items-center justify-between px-6 backdrop-blur-sm bg-black/20">
          <div className="flex items-center gap-6">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2.5"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center glow-purple"
                style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}>
                <span className="text-white text-lg font-bold">◎</span>
              </div>
              <span className="text-2xl font-black italic tracking-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
                VIOLETPOT
              </span>
            </motion.div>
            <div className="flex items-center gap-4 text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
              <span className="cursor-pointer hover:text-white transition-colors">Provably Fair</span>
              <span className="cursor-pointer hover:text-white transition-colors">Terms</span>
              <button
                onClick={() => router.push('/admin')}
                className="text-xs px-2 py-1 rounded transition-colors hover:text-white"
                style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.2)' }}
              >
                ⚙️ Admin
              </button>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
              <span className="text-white font-semibold">12,099,185</span> Total Bets
            </span>
            <button className="h-10 px-4 rounded-lg font-semibold text-sm flex items-center gap-2 transition-all hover:scale-105 glow-purple"
              style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}>
              <span>◎</span> Connect
            </button>
          </div>
        </header>

        {/* Sub Nav */}
        <div className="h-12 border-b border-purple-500/20 flex items-center justify-between px-6 backdrop-blur-sm bg-black/10">
          <div className="flex items-center gap-1">
            <button className="h-8 px-4 rounded-md flex items-center gap-2 text-sm font-medium"
              style={{ background: 'rgba(168,85,247,0.15)', color: '#a855f7' }}>
              <span>🎰</span> Jackpot
            </button>
            <button onClick={() => router.push('/coinflip')} className="h-8 px-4 rounded-md flex items-center gap-2 text-sm font-medium transition-colors hover:bg-white/5"
              style={{ color: 'rgba(255,255,255,0.5)' }}>
              <span>🪙</span> Coinflip
            </button>
          </div>
          <button className="h-8 px-4 rounded-md font-bold text-sm flex items-center gap-2"
            style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
            💰 $25K WEEKLY LEADERBOARD
          </button>
        </div>

        <div className="flex">
          {/* Left Sidebar - Chat */}
          <aside className="w-64 border-r border-purple-500/20 flex flex-col backdrop-blur-sm bg-black/10"
            style={{ height: 'calc(100vh - 112px)' }}>
            <div className="h-12 px-4 border-b border-purple-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span>🔥</span>
                <span className="font-semibold text-sm">Degen Chat</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded"
                style={{ background: 'rgba(255,255,255,0.05)' }}>
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-xs" style={{ color: 'rgba(255,255,255,0.7)' }}>{onlineCount}</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {CHAT_MESSAGES.map((m, i) => (
                <div key={i}>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <div className="w-5 h-5 rounded-full flex-shrink-0" style={{ background: m.color }}></div>
                    <span className="font-semibold text-xs">{m.user}</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold"
                      style={{ background: 'rgba(168,85,247,0.3)', color: '#c084fc' }}>{m.level}</span>
                  </div>
                  <p className="text-xs pl-6" style={{ color: 'rgba(255,255,255,0.6)' }}>{m.msg}</p>
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-purple-500/20">
              <input placeholder="Type Message Here..." className="w-full h-9 px-3 rounded-lg text-xs outline-none"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }} />
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 p-6 overflow-y-auto" style={{ height: 'calc(100vh - 112px)' }}>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🎰</span>
                <div>
                  <h1 className="text-3xl font-black tracking-wide flex items-center gap-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
                    JACKPOT <span className="text-3xl">💰</span>
                  </h1>
                  <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Winner takes all...</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  value={betAmount}
                  onChange={e => setBetAmount(e.target.value)}
                  className="w-28 h-12 px-3 rounded-xl text-center font-semibold outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
                <button className="h-12 px-5 rounded-xl font-semibold text-sm transition-all hover:scale-105 glow-purple"
                  style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}>
                  Buy Tickets
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 mb-8">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="p-5 rounded-2xl backdrop-blur-sm"
                style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.2)' }}>
                <div className="flex items-center gap-2 mb-1">
                  <span style={{ color: '#a855f7' }}>◎</span>
                  <span className="text-2xl font-bold" style={{ color: '#c084fc' }}>{totalPot.toFixed(3)}</span>
                </div>
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Jackpot Value</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="p-5 rounded-2xl backdrop-blur-sm"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="flex items-center gap-2 mb-1">
                  <span style={{ color: 'rgba(255,255,255,0.4)' }}>◎</span>
                  <span className="text-2xl font-bold">0.000</span>
                </div>
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Your Wager</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="p-5 rounded-2xl backdrop-blur-sm"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="text-2xl font-bold mb-1">0.00%</div>
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Your Chance</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="p-5 rounded-2xl backdrop-blur-sm"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className={`text-2xl font-bold mb-1 ${timeLeft < 10 ? 'text-red-400' : ''}`}>{fmt(timeLeft)}</div>
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Time Remaining</div>
              </motion.div>
            </div>

            {/* WHEEL SECTION */}
            <div className="flex justify-center items-center py-8 relative mb-8">
              {/* Background glow */}
              <div
                className="absolute w-[500px] h-[500px] rounded-full blur-[100px] opacity-50"
                style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.4) 0%, transparent 70%)' }}
              />

              {/* Wheel Container */}
              <div className="relative">
                {/* Pointer */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                  <div
                    style={{
                      width: 0,
                      height: 0,
                      borderLeft: '20px solid transparent',
                      borderRight: '20px solid transparent',
                      borderTop: '35px solid #A855F7',
                      filter: 'drop-shadow(0 0 15px rgba(168,85,247,1)) drop-shadow(0 0 30px rgba(168,85,247,0.6))'
                    }}
                  />
                </div>

                {/* Outer Ring */}
                <div
                  className="absolute -inset-4 rounded-full"
                  style={{
                    background: 'linear-gradient(135deg, rgba(168,85,247,0.3), rgba(124,58,237,0.1))',
                    border: '3px solid rgba(168,85,247,0.3)'
                  }}
                />

                {/* The Wheel */}
                <motion.div
                  ref={wheelRef}
                  className="relative w-[400px] h-[400px] rounded-full overflow-hidden"
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: isSpinning ? 'transform 10s cubic-bezier(0.15, 0.6, 0.2, 1)' : 'none',
                    boxShadow: '0 0 50px rgba(168,85,247,0.4), inset 0 0 80px rgba(0,0,0,0.6)'
                  }}
                  animate={isSpinning ? {
                    boxShadow: [
                      '0 0 50px rgba(168,85,247,0.4), inset 0 0 80px rgba(0,0,0,0.6)',
                      '0 0 80px rgba(168,85,247,0.8), inset 0 0 80px rgba(0,0,0,0.6)',
                      '0 0 50px rgba(168,85,247,0.4), inset 0 0 80px rgba(0,0,0,0.6)',
                    ]
                  } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  {/* SVG Wheel */}
                  <svg viewBox="0 0 400 400" className="w-full h-full">
                    {segments.map((seg, i) => {
                      const startAngle = (seg.startAngle - 90) * (Math.PI / 180);
                      const endAngle = (seg.startAngle + seg.angle - 90) * (Math.PI / 180);
                      const largeArc = seg.angle > 180 ? 1 : 0;
                      const radius = 200;
                      const cx = 200, cy = 200;
                      
                      const x1 = cx + radius * Math.cos(startAngle);
                      const y1 = cy + radius * Math.sin(startAngle);
                      const x2 = cx + radius * Math.cos(endAngle);
                      const y2 = cy + radius * Math.sin(endAngle);

                      const midAngle = (seg.startAngle + seg.angle / 2 - 90) * (Math.PI / 180);
                      const textRadius = 140;
                      const textX = cx + textRadius * Math.cos(midAngle);
                      const textY = cy + textRadius * Math.sin(midAngle);

                      const isWinner = winner && winner.id === seg.id;

                      return (
                        <g key={seg.id}>
                          <path
                            d={`M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`}
                            fill={isWinner ? seg.color : seg.color}
                            stroke="rgba(0,0,0,0.3)"
                            strokeWidth="3"
                            style={isWinner ? {
                              filter: 'drop-shadow(0 0 20px rgba(34,197,94,0.8))',
                              opacity: 1
                            } : {}}
                          />
                          <text
                            x={textX}
                            y={textY}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fontSize="36"
                            style={{ filter: isWinner ? 'drop-shadow(0 0 10px rgba(34,197,94,1))' : 'none' }}
                          >
                            {seg.avatar}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Center Circle */}
                  <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full flex items-center justify-center"
                    style={{
                      background: 'linear-gradient(135deg, #1a1a2e 0%, #0a0b10 100%)',
                      border: '4px solid rgba(168,85,247,0.5)',
                      boxShadow: '0 0 30px rgba(168,85,247,0.4), inset 0 0 30px rgba(0,0,0,0.6)'
                    }}
                  >
                    <span className="text-3xl font-black" style={{ color: '#c084fc' }}>◎</span>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Player List */}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>
                <span>👥</span>
                <span>{players.length} Players</span>
              </div>
              <div className="ml-auto text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Round: <span className="text-white font-medium">#{roundId}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {players.map((player) => {
                const pct = chance(player.bet);
                const isWinner = winner && winner.id === player.id;
                return (
                  <motion.div
                    key={player.id}
                    whileHover={{ scale: 1.02 }}
                    className={`relative rounded-xl overflow-hidden backdrop-blur-sm ${
                      isWinner ? 'glow-green' : ''
                    }`}
                    style={{
                      background: isWinner 
                        ? 'rgba(34,197,94,0.1)'
                        : 'rgba(255,255,255,0.02)',
                      border: isWinner
                        ? '2px solid rgba(34,197,94,0.5)'
                        : '1px solid rgba(255,255,255,0.06)'
                    }}
                  >
                    <div
                      className="absolute inset-y-0 left-0"
                      style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${player.color}40 0%, ${player.color}10 100%)` }}
                    />
                    <div className="relative flex items-center p-4 gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                        style={{ background: `${player.color}30`, border: `2px solid ${player.color}50` }}
                      >
                        {player.avatar}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">{player.name}</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold"
                            style={{ background: `${player.color}30`, color: player.color }}>{player.level}</span>
                        </div>
                        <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>◎ {player.bet.toFixed(3)}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold" style={{ color: player.color }}>{pct}%</div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </main>

          {/* Right Sidebar */}
          <aside className="w-56 border-l border-purple-500/20 p-4 space-y-4 overflow-y-auto backdrop-blur-sm bg-black/10"
            style={{ height: 'calc(100vh - 112px)' }}>
            {RECENT_ROUNDS.map((r) => (
              <motion.div
                key={r.id}
                whileHover={{ scale: 1.02 }}
                className="rounded-xl p-4 backdrop-blur-sm"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="text-[10px] mb-3 flex items-center justify-between" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  <span>ROUND</span>
                  <span>#{r.id}</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-xl mb-3 flex items-center justify-center text-3xl"
                    style={{ background: 'linear-gradient(135deg, rgba(251,191,36,0.2) 0%, rgba(245,158,11,0.2) 100%)', border: '1px solid rgba(251,191,36,0.3)' }}>
                    {r.avatar}
                  </div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="font-semibold text-sm">{r.winner}</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold"
                      style={{ background: 'rgba(251,191,36,0.3)', color: '#fbbf24' }}>{r.level}</span>
                  </div>
                  <div className="w-full grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <div style={{ color: 'rgba(255,255,255,0.4)' }}>Won</div>
                      <div className="font-bold" style={{ color: '#c084fc' }}>◎ {r.won.toFixed(3)}</div>
                    </div>
                    <div className="text-right">
                      <div style={{ color: 'rgba(255,255,255,0.4)' }}>Chance</div>
                      <div className="font-bold" style={{ color: '#22c55e' }}>{r.chance}%</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </aside>
        </div>
      </div>

      {/* Win Modal */}
      <AnimatePresence>
        {showWinModal && winner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md"
            style={{ background: 'rgba(0, 0, 0, 0.9)' }}
            onClick={() => setShowWinModal(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="p-8 rounded-3xl max-w-lg w-full mx-4 text-center"
              style={{
                background: 'linear-gradient(135deg, rgba(26, 0, 51, 0.95) 0%, rgba(0, 0, 0, 0.95) 100%)',
                border: '2px solid rgba(168, 85, 247, 0.5)',
                boxShadow: '0 20px 60px rgba(168, 85, 247, 0.4)'
              }}
            >
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="text-7xl mb-4"
              >
                {winner.avatar}
              </motion.div>
              
              <h2 className="text-4xl font-black mb-2" style={{ fontFamily: "'Poppins', sans-serif", color: winner.color }}>
                {winner.name}
              </h2>
              <div className="text-xl mb-6" style={{ color: 'rgba(255,255,255,0.6)' }}>WINS THE JACKPOT!</div>

              <div className="mb-6 p-4 rounded-xl"
                style={{ 
                  background: 'rgba(34, 197, 94, 0.2)',
                  border: '1px solid rgba(34, 197, 94, 0.5)'
                }}>
                <div className="text-sm text-green-300 mb-1">Total Won</div>
                <div className="text-5xl font-black text-green-400 glow-green">
                  ◎{totalPot.toFixed(3)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.4)' }}>Total Players</div>
                  <div className="font-bold text-lg">{players.length}</div>
                </div>
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.4)' }}>Win Chance</div>
                  <div className="font-bold text-lg text-green-400">{winnerChance}%</div>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowWinModal(false);
                  setWinner(null);
                }}
                className="w-full h-14 rounded-xl font-black text-lg neon-glow"
                style={{ 
                  background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)',
                }}
              >
                Try Your Luck Again
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
