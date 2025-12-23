'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

export default function Coin3D({ rotation: targetRotation = 0, isFlipping = false, result = null }) {
  const meshRef = useRef();
  const rotationRef = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    if (isFlipping) {
      // Accelerate then decelerate
      const speed = Math.max(0.1, 15 - rotationRef.current / 2);
      rotationRef.current += delta * speed;
      meshRef.current.rotation.y = rotationRef.current;
    } else {
      // Smoothly rotate to target
      meshRef.current.rotation.y = THREE.MathUtils.lerp(
        meshRef.current.rotation.y,
        targetRotation,
        0.1
      );
    }
  });

  return (
    <group ref={meshRef}>
      {/* Coin body */}
      <RoundedBox
        args={[2, 0.2, 2]}
        radius={0.1}
        smoothness={4}
        position={[0, 0, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={result === 'heads' ? '#A855F7' : result === 'tails' ? '#1A0033' : '#666'}
          metalness={0.8}
          roughness={0.2}
          emissive={result ? (result === 'heads' ? '#A855F7' : '#1A0033') : '#333'}
          emissiveIntensity={result ? 0.5 : 0}
        />
      </RoundedBox>

      {/* Heads side (Solana logo) */}
      <Text
        position={[0, 0.11, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        fontSize={0.8}
        color="#FFFFFF"
        anchorX="center"
        anchorY="center"
      >
        ◎
      </Text>

      {/* Tails side (Ghost) */}
      <Text
        position={[0, -0.11, 0]}
        rotation={[-Math.PI / 2, 0, Math.PI]}
        fontSize={0.8}
        color="#FFFFFF"
        anchorX="center"
        anchorY="center"
      >
        👻
      </Text>
    </group>
  );
}

