import React from 'react';

const RoomLabels = ({ rooms }) => {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {rooms.map((room) => {
        const centerX = ((room.x + room.width / 2) + 40) / 80 * 100;
        const centerZ = ((room.z + room.height / 2) + 40) / 80 * 100;
        
        return (
          <div
            key={room.name}
            className="absolute font-mono text-2xl font-bold"
            style={{
              left: `${centerX}%`,
              top: `${centerZ}%`,
              transform: 'translate(-50%, -50%)',
              color: room.color,
              textShadow: `0 0 20px ${room.color}80`
            }}
          >
            {room.name}
          </div>
        );
      })}
    </div>
  );
};

export default RoomLabels;