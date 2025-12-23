'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import ParticlesBackground from '../../components/ParticlesBackground';
import Coin3DWrapper from '../../components/Coin3DWrapper';
import { ProvablyFair, getOrCreateSeeds } from '../../lib/provablyFair';

const AVATARS = ['👻', '👑', '🌙', '💎', '🐋', '🦍', '🐸', '🔥', '⚡', '🎯', '🚀', '👾'];

export default function CoinflipPage() {
  const router = useRouter();
  const [selectedSide, setSelectedSide] = useState(null);
  const [betAmount, setBetAmount] = useState('0.1');
  const [isFlipping, setIsFlipping] = useState(false);
  const [result, setResult] = useState(null);
  const [showWinModal, setShowWinModal] = useState(false);
  const [opponent, setOpponent] = useState(null);
  const [coinRotation, setCoinRotation] = useState(0);
  const [provablyFair, setProvablyFair] = useState(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const seeds = getOrCreateSeeds();
    setProvablyFair(new ProvablyFair(seeds.serverSeed, seeds.clientSeed));
  }, []);

  const handleFlip = async () => {
    if (!selectedSide || !betAmount || parseFloat(betAmount) <= 0) {
      alert('Please select a side and enter a bet amount');
      return;
    }

    setIsFlipping(true);
    setResult(null);

    // Simulate opponent
    const opponentAvatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    const opponentSide = selectedSide === 'heads' ? 'tails' : 'heads';
    setOpponent({
      name: 'Opponent',
      avatar: opponentAvatar,
      side: opponentSide,
      bet: parseFloat(betAmount),
    });

    // Use provably fair RNG
    let flipResult;
    if (provablyFair) {
      flipResult = await provablyFair.coinflip(nonce);
      setNonce(nonce + 1);
    } else {
      flipResult = Math.random() < 0.5 ? 'heads' : 'tails';
    }

    // Animate coin flip
    const spins = 5 + Math.random() * 3; // 5-8 spins
    const targetRotation = flipResult === 'heads' 
      ? spins * Math.PI * 2 
      : spins * Math.PI * 2 + Math.PI;

    setCoinRotation(targetRotation);

    // Wait for animation (3-5 seconds)
    setTimeout(() => {
      setResult(flipResult);
      setIsFlipping(false);

      if (flipResult === selectedSide) {
        // Win!
        if (typeof window !== 'undefined') {
          import('canvas-confetti').then((confetti) => {
            confetti.default({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#22C55E', '#A855F7', '#FFFFFF'],
            });
          });
        }
        setTimeout(() => setShowWinModal(true), 500);
      } else {
        // Loss
        setTimeout(() => {
          alert('You lost! Try again.');
          setSelectedSide(null);
          setResult(null);
        }, 500);
      }
    }, 4000);
  };

  const totalWon = result === selectedSide && opponent 
    ? parseFloat(betAmount) * 2 
    : 0;

  return (
    <div className="min-h-screen text-white relative overflow-hidden">
      <ParticlesBackground />
      
      {/* Background gradient overlay */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#1A0033] via-[#000000] to-[#1A0033] opacity-90 z-0" />

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="h-16 border-b border-purple-500/20 flex items-center justify-between px-6 backdrop-blur-sm bg-black/20">
          <div className="flex items-center gap-4">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/')}
              className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer glow-purple"
              style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}
            >
              <span className="text-white text-lg font-bold">◎</span>
            </motion.div>
            <h1 className="text-2xl font-black italic tracking-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
              VIOLETPOT
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/')}
              className="h-10 px-4 rounded-lg font-semibold text-sm transition-all hover:scale-105"
              style={{ background: 'rgba(168, 85, 247, 0.2)', border: '1px solid rgba(168, 85, 247, 0.3)' }}
            >
              🎰 Jackpot
            </button>
            <button className="h-10 px-4 rounded-lg font-semibold text-sm transition-all hover:scale-105 glow-purple"
              style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)' }}>
              <span>◎</span> Connect Wallet
            </button>
          </div>
        </header>

        <main className="max-w-6xl mx-auto p-6 pt-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: Betting Interface */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-8 rounded-2xl backdrop-blur-sm"
              style={{ 
                background: 'rgba(26, 0, 51, 0.6)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                boxShadow: '0 8px 32px rgba(168, 85, 247, 0.2)'
              }}
            >
              <h2 className="text-3xl font-black mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Place Your Bet
              </h2>

              {/* Bet Amount Input */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2 text-purple-300">
                  Bet Amount (SOL)
                </label>
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  min="0.01"
                  step="0.01"
                  className="w-full h-14 px-4 rounded-xl outline-none text-lg font-bold text-center"
                  style={{ 
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '2px solid rgba(168, 85, 247, 0.5)',
                    color: 'white'
                  }}
                  placeholder="0.1"
                />
                <div className="flex gap-2 mt-2">
                  {[0.1, 0.5, 1, 5].map((amt) => (
                    <button
                      key={amt}
                      onClick={() => setBetAmount(amt.toString())}
                      className="flex-1 h-8 rounded-lg text-sm font-semibold transition-all hover:scale-105"
                      style={{ 
                        background: 'rgba(168, 85, 247, 0.2)',
                        border: '1px solid rgba(168, 85, 247, 0.3)'
                      }}
                    >
                      +{amt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Side Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-4 text-purple-300">
                  Choose Your Side
                </label>
                <div className="grid grid-cols-2 gap-4">
                  {/* Heads Button */}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedSide('heads')}
                    className={`h-24 rounded-2xl font-bold text-lg transition-all relative overflow-hidden ${
                      selectedSide === 'heads' ? 'glow-green' : ''
                    }`}
                    style={{
                      background: selectedSide === 'heads'
                        ? 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)'
                        : 'linear-gradient(135deg, rgba(168, 85, 247, 0.3) 0%, rgba(124, 58, 237, 0.2) 100%)',
                      border: `2px solid ${selectedSide === 'heads' ? '#22C55E' : 'rgba(168, 85, 247, 0.5)'}`,
                    }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-4xl">◎</span>
                    </div>
                    <div className="absolute bottom-2 left-0 right-0 text-center text-xs font-semibold">
                      HEADS
                    </div>
                    {selectedSide === 'heads' && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white flex items-center justify-center"
                      >
                        ✓
                      </motion.div>
                    )}
                  </motion.button>

                  {/* Tails Button */}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedSide('tails')}
                    className={`h-24 rounded-2xl font-bold text-lg transition-all relative overflow-hidden ${
                      selectedSide === 'tails' ? 'glow-green' : ''
                    }`}
                    style={{
                      background: selectedSide === 'tails'
                        ? 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)'
                        : 'linear-gradient(135deg, rgba(168, 85, 247, 0.3) 0%, rgba(124, 58, 237, 0.2) 100%)',
                      border: `2px solid ${selectedSide === 'tails' ? '#22C55E' : 'rgba(168, 85, 247, 0.5)'}`,
                    }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-4xl">👻</span>
                    </div>
                    <div className="absolute bottom-2 left-0 right-0 text-center text-xs font-semibold">
                      TAILS
                    </div>
                    {selectedSide === 'tails' && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white flex items-center justify-center"
                      >
                        ✓
                      </motion.div>
                    )}
                  </motion.button>
                </div>
              </div>

              {/* Flip Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleFlip}
                disabled={isFlipping || !selectedSide}
                className="w-full h-14 rounded-xl font-black text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ 
                  background: isFlipping 
                    ? 'rgba(168, 85, 247, 0.3)'
                    : 'linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)',
                  boxShadow: isFlipping ? 'none' : '0 0 30px rgba(168, 85, 247, 0.5)'
                }}
              >
                {isFlipping ? '🪙 Flipping...' : '🎲 FLIP COIN'}
              </motion.button>
            </motion.div>

            {/* Right: 3D Coin Animation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-8 rounded-2xl backdrop-blur-sm flex items-center justify-center"
              style={{ 
                background: 'rgba(26, 0, 51, 0.6)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                minHeight: '500px'
              }}
            >
              <div className="w-full h-full" style={{ height: '400px' }}>
                <Coin3DWrapper
                  rotation={coinRotation}
                  isFlipping={isFlipping}
                  result={result}
                />
              </div>
            </motion.div>
          </div>
        </main>
      </div>

      {/* Win Modal */}
      <AnimatePresence>
        {showWinModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md"
            style={{ background: 'rgba(0, 0, 0, 0.8)' }}
            onClick={() => setShowWinModal(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="p-8 rounded-3xl max-w-md w-full mx-4 text-center"
              style={{
                background: 'linear-gradient(135deg, rgba(26, 0, 51, 0.95) 0%, rgba(0, 0, 0, 0.95) 100%)',
                border: '2px solid rgba(168, 85, 247, 0.5)',
                boxShadow: '0 20px 60px rgba(168, 85, 247, 0.4)'
              }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="text-6xl mb-4"
              >
                🎉
              </motion.div>
              
              <h2 className="text-3xl font-black mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
                YOU WON!
              </h2>

              {opponent && (
                <div className="mb-6">
                  <div className="text-sm text-purple-300 mb-2">Opponent</div>
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
                      style={{ 
                        background: 'rgba(168, 85, 247, 0.3)',
                        border: '2px solid rgba(168, 85, 247, 0.5)'
                      }}>
                      {opponent.avatar}
                    </div>
                    <div className="text-left">
                      <div className="font-semibold">{opponent.name}</div>
                      <div className="text-sm text-purple-300">Bet: ◎{opponent.bet.toFixed(3)}</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mb-6 p-4 rounded-xl"
                style={{ 
                  background: 'rgba(34, 197, 94, 0.2)',
                  border: '1px solid rgba(34, 197, 94, 0.5)'
                }}>
                <div className="text-sm text-green-300 mb-1">Winning Side</div>
                <div className="text-2xl font-black text-green-400">
                  {result?.toUpperCase()}
                </div>
              </div>

              <div className="mb-6">
                <div className="text-sm text-purple-300 mb-2">Total Won</div>
                <div className="text-4xl font-black text-green-400 glow-green">
                  ◎{totalWon.toFixed(3)}
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowWinModal(false);
                  setSelectedSide(null);
                  setResult(null);
                  setOpponent(null);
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
