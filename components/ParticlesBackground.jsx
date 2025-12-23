'use client';

import { useCallback, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import Particles to avoid SSR issues
const Particles = dynamic(() => import('react-particles').then(mod => mod.default), {
  ssr: false,
  loading: () => null,
});

export default function ParticlesBackground() {
  const [particlesLoaded, setParticlesLoaded] = useState(false);

  useEffect(() => {
    setParticlesLoaded(true);
  }, []);

  const particlesInit = useCallback(async (engine) => {
    if (typeof window !== 'undefined') {
      const { loadSlim } = await import('tsparticles-slim');
      await loadSlim(engine);
    }
  }, []);

  if (!particlesLoaded) return null;

  return (
    <Particles
      id="tsparticles"
      init={particlesInit}
      options={{
        background: {
          color: {
            value: 'transparent',
          },
        },
        fpsLimit: 120,
        particles: {
          number: {
            value: 50,
            density: {
              enable: true,
              value_area: 800,
            },
          },
          color: {
            value: '#A855F7',
          },
          shape: {
            type: 'circle',
          },
          opacity: {
            value: 0.3,
            random: true,
            animation: {
              enable: true,
              speed: 0.5,
              minimumValue: 0.1,
              sync: false,
            },
          },
          size: {
            value: 3,
            random: true,
            animation: {
              enable: true,
              speed: 2,
              minimumValue: 1,
              sync: false,
            },
          },
          move: {
            enable: true,
            speed: 1,
            direction: 'none',
            random: true,
            straight: false,
            outModes: {
              default: 'out',
            },
            attract: {
              enable: false,
            },
          },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: {
            onHover: {
              enable: true,
              mode: 'repulse',
            },
            resize: true,
          },
          modes: {
            repulse: {
              distance: 100,
              duration: 0.4,
            },
          },
        },
        detectRetina: true,
      }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
