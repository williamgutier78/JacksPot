// Admin API routes - protected by admin check
import { NextResponse } from 'next/server';

// In production, use proper authentication (JWT, sessions, etc.)
// For now, using a simple admin key check
const ADMIN_KEY = process.env.ADMIN_KEY || 'admin-secret-key-change-in-production';

// Store bots and game state in memory (use database in production)
let bots = [
  { id: 1, name: 'BotAlpha', avatar: '🤖', bet: 0.15, level: 45, color: '#8b5cf6', isBot: true },
  { id: 2, name: 'BotBeta', avatar: '⚡', bet: 0.25, level: 67, color: '#3b82f6', isBot: true },
];

let gameState = {
  jackpot: {
    players: [],
    totalPot: 0,
    roundId: 210792,
    timeLeft: 30,
    isSpinning: false,
  },
  coinflip: {
    activeGames: [],
    history: [],
  },
};

// Middleware to check admin access
function checkAdmin(request) {
  const authHeader = request.headers.get('authorization');
  const adminKey = request.headers.get('x-admin-key');
  
  if (authHeader === `Bearer ${ADMIN_KEY}` || adminKey === ADMIN_KEY) {
    return true;
  }
  return false;
}

// GET - Get all bots (public read, admin write)
export async function GET(request) {
  // Allow public read access for bots and game state
  // Only write operations require admin auth

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');

  if (type === 'bots') {
    return NextResponse.json({ bots });
  } else if (type === 'gameState') {
    return NextResponse.json({ gameState });
  }

  return NextResponse.json({ bots, gameState });
}

// POST - Add bot, update bot, or select winner
export async function POST(request) {
  if (!checkAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { action, ...data } = body;

  switch (action) {
    case 'addBot':
      const newBot = {
        id: Date.now(),
        name: data.name || `Bot${bots.length + 1}`,
        avatar: data.avatar || '🤖',
        bet: parseFloat(data.bet) || 0.1,
        level: parseInt(data.level) || 50,
        color: data.color || '#8b5cf6',
        isBot: true,
      };
      bots.push(newBot);
      return NextResponse.json({ success: true, bot: newBot });

    case 'updateBot':
      const botIndex = bots.findIndex(b => b.id === data.id);
      if (botIndex === -1) {
        return NextResponse.json({ error: 'Bot not found' }, { status: 404 });
      }
      if (data.bet !== undefined) bots[botIndex].bet = parseFloat(data.bet);
      if (data.name !== undefined) bots[botIndex].name = data.name;
      if (data.avatar !== undefined) bots[botIndex].avatar = data.avatar;
      return NextResponse.json({ success: true, bot: bots[botIndex] });

    case 'removeBot':
      bots = bots.filter(b => b.id !== data.id);
      return NextResponse.json({ success: true });

    case 'selectWinner':
      // Select winner for jackpot or coinflip
      const { gameType, winnerId } = data;
      if (gameType === 'jackpot') {
        gameState.jackpot.winnerId = winnerId;
      } else if (gameType === 'coinflip') {
        gameState.coinflip.winnerId = winnerId;
      }
      return NextResponse.json({ success: true, winnerId });

    case 'updateGameState':
      if (data.jackpot) gameState.jackpot = { ...gameState.jackpot, ...data.jackpot };
      if (data.coinflip) gameState.coinflip = { ...gameState.coinflip, ...data.coinflip };
      return NextResponse.json({ success: true, gameState });

    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }
}

