import React from 'react';

const OtherPlayers = ({ players, sessionId }) => {
  const otherPlayers = Object.entries(players).filter(([id]) => id !== sessionId);

  return (
    <>
      {otherPlayers.map(([id, player]) => {
        return (
          <group key={id} position={[player.x, 0.5, player.y]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.5, 0.5, 0.3, 32]} />
              <meshStandardMaterial 
                color={player.color} 
                emissive={player.color} 
                emissiveIntensity={0.3} 
              />
            </mesh>
          </group>
        );
      })}
    </>
  );
};

export default OtherPlayers;