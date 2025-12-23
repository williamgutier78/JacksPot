// Provably Fair RNG System (Browser-compatible)

async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export class ProvablyFair {
  constructor(serverSeed, clientSeed) {
    this.serverSeed = serverSeed || this.generateServerSeed();
    this.clientSeed = clientSeed || this.generateClientSeed();
  }

  generateServerSeed() {
    if (typeof window === 'undefined') return 'default-seed';
    return Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  generateClientSeed() {
    if (typeof window === 'undefined') return 'default-seed';
    return Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  // Generate hash from seeds
  async generateHash(serverSeed, clientSeed, nonce) {
    const combined = `${serverSeed}:${clientSeed}:${nonce}`;
    return await sha256(combined);
  }

  // Generate random number between 0 and 1
  async generateRandom(serverSeed, clientSeed, nonce) {
    const hash = await this.generateHash(serverSeed, clientSeed, nonce);
    // Use first 8 characters of hash as hex number, convert to decimal
    const hex = hash.substring(0, 8);
    const num = parseInt(hex, 16);
    return num / 0xFFFFFFFF; // Normalize to 0-1
  }

  // Coinflip: returns 'heads' or 'tails'
  async coinflip(nonce = 0) {
    const random = await this.generateRandom(this.serverSeed, this.clientSeed, nonce);
    return random < 0.5 ? 'heads' : 'tails';
  }

  // Jackpot: returns index of winner based on weighted probabilities
  async jackpot(players, nonce = 0) {
    if (players.length === 0) return -1;
    
    const totalPot = players.reduce((sum, p) => sum + p.bet, 0);
    const random = await this.generateRandom(this.serverSeed, this.clientSeed, nonce);
    
    let cumulative = 0;
    for (let i = 0; i < players.length; i++) {
      cumulative += players[i].bet / totalPot;
      if (random <= cumulative) {
        return i;
      }
    }
    return players.length - 1;
  }

  // Get verification data
  async getVerification(nonce) {
    const hash = await sha256(this.serverSeed);
    return {
      serverSeedHash: hash,
      clientSeed: this.clientSeed,
      nonce,
      hash: await this.generateHash(this.serverSeed, this.clientSeed, nonce),
    };
  }
}

// Store in localStorage for client-side verification
export function getOrCreateSeeds() {
  if (typeof window === 'undefined') return { serverSeed: null, clientSeed: null };
  
  let serverSeed = localStorage.getItem('pf_server_seed');
  let clientSeed = localStorage.getItem('pf_client_seed');
  
  if (!clientSeed) {
    clientSeed = Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    localStorage.setItem('pf_client_seed', clientSeed);
  }
  
  return { serverSeed, clientSeed };
}

