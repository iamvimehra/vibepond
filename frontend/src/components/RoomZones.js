import React from 'react';

const RoomZones = ({ rooms }) => {
  return (
    <>
      {rooms.map((room) => (
        <group key={room.name}>
          <mesh position={[room.x + room.width / 2, 0.05, room.z + room.height / 2]}>
            <boxGeometry args={[room.width, 0.1, room.height]} />
            <meshStandardMaterial 
              color={room.color} 
              emissive={room.color}
              emissiveIntensity={0.4}
              transparent
              opacity={0.6}
            />
          </mesh>
        </group>
      ))}
    </>
  );
};

export default RoomZones;