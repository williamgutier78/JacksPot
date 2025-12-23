# Vercel Deployment Fixes

This document outlines all the fixes applied to resolve Vercel deployment errors.

## Issues Fixed

### 1. **Removed Invalid `crypto` Dependency**
   - **Problem**: The `crypto` package was listed as a dependency, but it's a Node.js built-in module
   - **Fix**: Removed `"crypto": "^1.0.1"` from `package.json`
   - **Note**: Browser crypto API is used via `window.crypto` which is available natively

### 2. **SSR Issues with Three.js**
   - **Problem**: Three.js and @react-three/fiber cannot run on the server
   - **Fix**: 
     - Created `Coin3DWrapper.jsx` with dynamic imports using `ssr: false`
     - All Three.js components are now dynamically imported
     - Added Suspense boundaries for loading states

### 3. **SSR Issues with react-particles**
   - **Problem**: react-particles tries to access browser APIs during SSR
   - **Fix**: 
     - Updated `ParticlesBackground.jsx` to use dynamic imports
     - Added client-side only rendering with loading state

### 4. **SSR Issues with canvas-confetti**
   - **Problem**: canvas-confetti accesses browser APIs during SSR
   - **Fix**: Changed to dynamic imports using `import()` instead of static imports
   - All confetti calls now check `typeof window !== 'undefined'` before executing

### 5. **Webpack Configuration**
   - **Problem**: Three.js and other libraries need special webpack configuration
   - **Fix**: Updated `next.config.js` with:
     - Fallback configuration for Node.js modules (fs, path, crypto)
     - Package optimization for Three.js libraries

### 6. **Vercel Configuration**
   - **Added**: `vercel.json` with Node.js 18.x specification
   - **Added**: `.vercelignore` to exclude unnecessary files

## Files Modified

1. `package.json` - Removed crypto dependency
2. `next.config.js` - Added webpack configuration
3. `components/ParticlesBackground.jsx` - Dynamic imports
4. `components/Coin3DWrapper.jsx` - New wrapper with dynamic imports
5. `app/coinflip/page.js` - Updated to use Coin3DWrapper and dynamic confetti
6. `app/page.js` - Updated confetti to use dynamic imports
7. `vercel.json` - Added Vercel configuration
8. `.vercelignore` - Added ignore file

## Testing Deployment

After these fixes, the project should deploy successfully to Vercel. The main changes ensure:

- ✅ No server-side rendering of client-only libraries
- ✅ Proper webpack configuration for Three.js
- ✅ Dynamic imports for all browser-dependent code
- ✅ Node.js version specification for Vercel

## Build Command

The project uses the standard Next.js build:
```bash
npm run build
```

Vercel will automatically detect Next.js and use the correct build settings.

