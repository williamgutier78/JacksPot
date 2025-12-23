'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

// Dynamically import Canvas to avoid SSR issues
const Canvas = dynamic(() => import('@react-three/fiber').then(mod => mod.Canvas), {
  ssr: false,
});

const Coin3D = dynamic(() => import('./Coin3D'), {
  ssr: false,
});

const OrbitControls = dynamic(() => import('@react-three/drei').then(mod => mod.OrbitControls), {
  ssr: false,
});

const PerspectiveCamera = dynamic(() => import('@react-three/drei').then(mod => mod.PerspectiveCamera), {
  ssr: false,
});

const Environment = dynamic(() => import('@react-three/drei').then(mod => mod.Environment), {
  ssr: false,
});

export default function Coin3DWrapper({ rotation, isFlipping, result }) {
  return (
    <Suspense fallback={<div className="w-full h-full flex items-center justify-center text-purple-400">Loading 3D...</div>}>
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 0, 5]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} castShadow />
        <spotLight
          position={[0, 5, 0]}
          angle={0.3}
          penumbra={1}
          intensity={1}
          castShadow
        />
        <Coin3D 
          rotation={rotation} 
          isFlipping={isFlipping}
          result={result}
        />
        <OrbitControls enableZoom={false} enablePan={false} />
        <Environment preset="night" />
      </Canvas>
    </Suspense>
  );
}

