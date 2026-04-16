import React, { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';

const SPEED = 0.15;
const BOUNDS = { minX: -40, maxX: 40, minZ: -40, maxZ: 40 };

const UserAvatar = ({ color, name, onPositionUpdate }) => {
  const meshRef = useRef();
  const [keys, setKeys] = useState({});
  const positionRef = useRef({ x: 0, z: 0 });

  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        setKeys(prev => ({ ...prev, [key]: true }));
      }
    };

    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase();
      setKeys(prev => ({ ...prev, [key]: false }));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useFrame(() => {
    if (!meshRef.current) return;

    let dx = 0;
    let dz = 0;

    if (keys['w'] || keys['arrowup']) dz -= SPEED;
    if (keys['s'] || keys['arrowdown']) dz += SPEED;
    if (keys['a'] || keys['arrowleft']) dx -= SPEED;
    if (keys['d'] || keys['arrowright']) dx += SPEED;

    if (dx !== 0 || dz !== 0) {
      const newX = Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, positionRef.current.x + dx));
      const newZ = Math.max(BOUNDS.minZ, Math.min(BOUNDS.maxZ, positionRef.current.z + dz));

      positionRef.current.x = newX;
      positionRef.current.z = newZ;

      meshRef.current.position.x = newX;
      meshRef.current.position.z = newZ;

      onPositionUpdate({ x: newX, z: newZ });
    }
  });

  return (
    <group ref={meshRef} position={[0, 0.5, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.5, 0.5, 0.3, 32]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
};

export default UserAvatar;