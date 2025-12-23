# VIOLETPOT - Solana Jackpot & Coinflip Game

A modern CS:GO-style jackpot and coinflip game with Solana integration and admin panel for bot management.

## Features

- 🎰 **Jackpot Game**: Wheel-based jackpot with real-time betting
- 🪙 **Coinflip Game**: 1v1 coinflip matches
- 🤖 **Bot Management**: Admin panel to add/remove bots and modify their bets
- 🏆 **Winner Selection**: Admin controls to select winners for games
- 💜 **Modern UI**: Beautiful, modern interface with smooth animations
- ⚡ **Solana Ready**: Prepared for Solana wallet integration

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Admin Panel

Access the admin panel at `/admin`

**Default Admin Key**: `admin-secret-key-change-in-production`

⚠️ **IMPORTANT**: Change the admin key in production by setting the `ADMIN_KEY` environment variable.

### Admin Features

1. **Bot Management**
   - Add new bots with custom names, avatars, bet amounts, and levels
   - Edit existing bot bet amounts
   - Remove bots

2. **Winner Selection**
   - Select winners for Jackpot games
   - Select winners for Coinflip games
   - Only accessible through admin authentication

3. **Game State**
   - View current game state
   - Monitor active games

## Project Structure

```
violetpot/
├── app/
│   ├── admin/
│   │   └── page.js          # Admin panel
│   ├── coinflip/
│   │   └── page.js          # Coinflip game page
│   ├── api/
│   │   └── admin/
│   │       └── route.js     # Admin API endpoints
│   ├── page.js              # Main jackpot page
│   ├── layout.js            # Root layout
│   └── globals.css          # Global styles
├── package.json
└── README.md
```

## API Endpoints

### Admin API (`/api/admin`)

**GET** `/api/admin?type=bots` - Get all bots
**GET** `/api/admin?type=gameState` - Get game state
**POST** `/api/admin` - Admin actions:
  - `action: 'addBot'` - Add a new bot
  - `action: 'updateBot'` - Update bot properties
  - `action: 'removeBot'` - Remove a bot
  - `action: 'selectWinner'` - Select winner for game

All admin endpoints require the `x-admin-key` header or `Authorization: Bearer <ADMIN_KEY>` header.

## Security Notes

- The admin panel uses a simple key-based authentication
- In production, implement proper authentication (JWT, sessions, etc.)
- Store admin keys securely using environment variables
- Add rate limiting and additional security measures
- Use a proper database instead of in-memory storage

## Next Steps

- [ ] Implement Solana wallet connection
- [ ] Add transaction handling for bets
- [ ] Implement provably fair system
- [ ] Add database persistence
- [ ] Add WebSocket for real-time updates
- [ ] Implement proper authentication system
- [ ] Add user profiles and history

## License

Private project

