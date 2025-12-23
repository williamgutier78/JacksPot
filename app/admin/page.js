'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const ADMIN_KEY = 'admin-secret-key-change-in-production'; // In production, use proper auth

export default function AdminPanel() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [adminKey, setAdminKey] = useState('');
  const [bots, setBots] = useState([]);
  const [gameState, setGameState] = useState(null);
  const [activeTab, setActiveTab] = useState('bots');
  const [newBot, setNewBot] = useState({ name: '', bet: '0.1', avatar: '🤖', level: '50', color: '#8b5cf6' });
  const [editingBot, setEditingBot] = useState(null);

  useEffect(() => {
    // Check if already authenticated
    const stored = localStorage.getItem('admin_authenticated');
    if (stored === 'true') {
      setAuthenticated(true);
      loadData();
    }
  }, []);

  // Refresh data periodically
  useEffect(() => {
    if (!authenticated) return;
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, [authenticated]);

  const loadData = async () => {
    try {
      const res = await fetch('/api/admin?type=bots', {
        headers: {
          'x-admin-key': ADMIN_KEY,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setBots(data.bots || []);
      }

      const res2 = await fetch('/api/admin?type=gameState', {
        headers: {
          'x-admin-key': ADMIN_KEY,
        },
      });
      if (res2.ok) {
        const data = await res2.json();
        setGameState(data.gameState);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (adminKey === ADMIN_KEY) {
      setAuthenticated(true);
      localStorage.setItem('admin_authenticated', 'true');
      await loadData();
    } else {
      alert('Invalid admin key');
    }
  };

  const handleAddBot = async () => {
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': ADMIN_KEY,
        },
        body: JSON.stringify({
          action: 'addBot',
          ...newBot,
          bet: parseFloat(newBot.bet),
          level: parseInt(newBot.level),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setBots([...bots, data.bot]);
        setNewBot({ name: '', bet: '0.1', avatar: '🤖', level: '50', color: '#8b5cf6' });
      }
    } catch (error) {
      console.error('Failed to add bot:', error);
    }
  };

  const handleUpdateBot = async (botId, updates) => {
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': ADMIN_KEY,
        },
        body: JSON.stringify({
          action: 'updateBot',
          id: botId,
          ...updates,
        }),
      });
      if (res.ok) {
        setBots(bots.map(b => b.id === botId ? { ...b, ...updates } : b));
        setEditingBot(null);
      }
    } catch (error) {
      console.error('Failed to update bot:', error);
    }
  };

  const handleRemoveBot = async (botId) => {
    if (!confirm('Remove this bot?')) return;
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': ADMIN_KEY,
        },
        body: JSON.stringify({
          action: 'removeBot',
          id: botId,
        }),
      });
      if (res.ok) {
        setBots(bots.filter(b => b.id !== botId));
      }
    } catch (error) {
      console.error('Failed to remove bot:', error);
    }
  };

  const handleSelectWinner = async (gameType, winnerId) => {
    if (!confirm(`Select this winner for ${gameType}?`)) return;
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': ADMIN_KEY,
        },
        body: JSON.stringify({
          action: 'selectWinner',
          gameType,
          winnerId,
        }),
      });
      if (res.ok) {
        alert('Winner selected!');
        loadData();
      }
    } catch (error) {
      console.error('Failed to select winner:', error);
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0b10' }}>
        <div className="w-96 p-8 rounded-2xl" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <h1 className="text-2xl font-black mb-6 text-center" style={{ background: 'linear-gradient(90deg, #a855f7, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ADMIN PANEL
          </h1>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="Admin Key"
              className="w-full h-12 px-4 rounded-lg mb-4 outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
            />
            <button
              type="submit"
              className="w-full h-12 rounded-lg font-semibold"
              style={{ background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)' }}
            >
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white relative overflow-hidden">
      <div className="fixed inset-0 bg-gradient-to-br from-[#1A0033] via-[#000000] to-[#1A0033] opacity-90 z-0" />
      <div className="relative z-10">
      <header className="h-16 border-b border-purple-500/20 flex items-center justify-between px-6 backdrop-blur-sm bg-black/20">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)' }}>
            <span className="text-white text-sm font-bold">⚙️</span>
          </div>
          <span className="text-xl font-black italic tracking-tight">ADMIN PANEL</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/')}
            className="h-9 px-4 rounded-lg font-semibold text-sm"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            ← Back to Game
          </button>
          <button
            onClick={() => {
              localStorage.removeItem('admin_authenticated');
              setAuthenticated(false);
            }}
            className="h-9 px-4 rounded-lg font-semibold text-sm"
            style={{ background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex">
        <aside className="w-64 border-r p-4" style={{ borderColor: 'rgba(255,255,255,0.06)', height: 'calc(100vh - 56px)' }}>
          <div className="space-y-2">
            <button
              onClick={() => setActiveTab('bots')}
              className={`w-full h-10 px-4 rounded-lg text-left font-medium transition-colors ${
                activeTab === 'bots' ? 'bg-purple-500/20 text-purple-400' : 'hover:bg-white/5'
              }`}
            >
              🤖 Bot Management
            </button>
            <button
              onClick={() => setActiveTab('winners')}
              className={`w-full h-10 px-4 rounded-lg text-left font-medium transition-colors ${
                activeTab === 'winners' ? 'bg-purple-500/20 text-purple-400' : 'hover:bg-white/5'
              }`}
            >
              🏆 Winner Selection
            </button>
            <button
              onClick={() => setActiveTab('gameState')}
              className={`w-full h-10 px-4 rounded-lg text-left font-medium transition-colors ${
                activeTab === 'gameState' ? 'bg-purple-500/20 text-purple-400' : 'hover:bg-white/5'
              }`}
            >
              🎮 Game State
            </button>
          </div>
        </aside>

        <main className="flex-1 p-6 overflow-y-auto" style={{ height: 'calc(100vh - 56px)' }}>
          {activeTab === 'bots' && (
            <div>
              <h2 className="text-2xl font-black mb-6">Bot Management</h2>
              
              {/* Add Bot Form */}
              <div className="mb-6 p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="font-semibold mb-4">Add New Bot</h3>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <input
                    type="text"
                    placeholder="Bot Name"
                    value={newBot.name}
                    onChange={(e) => setNewBot({ ...newBot, name: e.target.value })}
                    className="h-10 px-3 rounded-lg outline-none"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                  />
                  <input
                    type="text"
                    placeholder="Bet Amount (SOL)"
                    value={newBot.bet}
                    onChange={(e) => setNewBot({ ...newBot, bet: e.target.value })}
                    className="h-10 px-3 rounded-lg outline-none"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                  />
                  <input
                    type="text"
                    placeholder="Avatar (emoji)"
                    value={newBot.avatar}
                    onChange={(e) => setNewBot({ ...newBot, avatar: e.target.value })}
                    className="h-10 px-3 rounded-lg outline-none"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                  />
                  <input
                    type="text"
                    placeholder="Level"
                    value={newBot.level}
                    onChange={(e) => setNewBot({ ...newBot, level: e.target.value })}
                    className="h-10 px-3 rounded-lg outline-none"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                  />
                </div>
                <button
                  onClick={handleAddBot}
                  className="h-10 px-4 rounded-lg font-semibold"
                  style={{ background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)' }}
                >
                  Add Bot
                </button>
              </div>

              {/* Bot List */}
              <div className="space-y-3">
                {bots.map((bot) => (
                  <div key={bot.id} className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: `${bot.color}30`, border: `1px solid ${bot.color}50` }}>
                          {bot.avatar}
                        </div>
                        <div>
                          <div className="font-semibold">{bot.name}</div>
                          <div className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
                            Bet: ◎{bot.bet.toFixed(3)} | Level: {bot.level}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingBot(editingBot === bot.id ? null : bot.id)}
                          className="h-8 px-3 rounded-lg text-sm font-medium"
                          style={{ background: 'rgba(59,130,246,0.2)', border: '1px solid rgba(59,130,246,0.3)', color: '#3b82f6' }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleRemoveBot(bot.id)}
                          className="h-8 px-3 rounded-lg text-sm font-medium"
                          style={{ background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    {editingBot === bot.id && (
                      <div className="mt-4 pt-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <input
                            type="text"
                            placeholder="Bet Amount"
                            defaultValue={bot.bet}
                            onBlur={(e) => handleUpdateBot(bot.id, { bet: parseFloat(e.target.value) || bot.bet })}
                            className="h-9 px-3 rounded-lg outline-none text-sm"
                            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                          />
                          <input
                            type="text"
                            placeholder="Name"
                            defaultValue={bot.name}
                            onBlur={(e) => handleUpdateBot(bot.id, { name: e.target.value || bot.name })}
                            className="h-9 px-3 rounded-lg outline-none text-sm"
                            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'winners' && (
            <div>
              <h2 className="text-2xl font-black mb-6">Winner Selection</h2>
              
              <div className="grid grid-cols-2 gap-6">
                {/* Jackpot Winner Selection */}
                <div className="p-6 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <h3 className="text-xl font-bold mb-4">🎰 Jackpot Winner</h3>
                  <div className="space-y-2 mb-4">
                    {bots.map((bot) => (
                      <div key={bot.id} className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{bot.avatar}</span>
                          <span className="font-medium">{bot.name}</span>
                        </div>
                        <button
                          onClick={() => handleSelectWinner('jackpot', bot.id)}
                          className="h-8 px-3 rounded-lg text-sm font-medium"
                          style={{ background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)' }}
                        >
                          Select Winner
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Coinflip Winner Selection */}
                <div className="p-6 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <h3 className="text-xl font-bold mb-4">🪙 Coinflip Winner</h3>
                  <div className="space-y-2 mb-4">
                    {bots.map((bot) => (
                      <div key={bot.id} className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{bot.avatar}</span>
                          <span className="font-medium">{bot.name}</span>
                        </div>
                        <button
                          onClick={() => handleSelectWinner('coinflip', bot.id)}
                          className="h-8 px-3 rounded-lg text-sm font-medium"
                          style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}
                        >
                          Select Winner
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gameState' && (
            <div>
              <h2 className="text-2xl font-black mb-6">Game State</h2>
              <pre className="p-4 rounded-xl overflow-auto" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)' }}>
                {JSON.stringify(gameState, null, 2)}
              </pre>
            </div>
          )}
        </main>
      </div>
      </div>
    </div>
  );
}

