import React, { useEffect, useState } from 'react';

const RoomToast = ({ roomName, rooms }) => {
  const [visible, setVisible] = useState(false);
  const [currentRoom, setCurrentRoom] = useState(null);

  useEffect(() => {
    if (roomName && roomName !== currentRoom) {
      setCurrentRoom(roomName);
      setVisible(true);
    } else if (!roomName && currentRoom) {
      setVisible(false);
      setTimeout(() => setCurrentRoom(null), 300);
    }
  }, [roomName, currentRoom]);

  if (!currentRoom) return null;

  const room = rooms.find(r => r.name === currentRoom);

  return (
    <div
      className={`fixed bottom-32 left-1/2 -translate-x-1/2 z-50 bg-black/60 backdrop-blur-xl px-6 py-3 rounded-full border-2 transition-all duration-300 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
      style={{ borderColor: room?.color || '#ffffff' }}
      data-testid="room-toast"
    >
      <span className="font-mono text-sm font-medium">
        You entered <span style={{ color: room?.color }}>{currentRoom}</span>
      </span>
    </div>
  );
};

export default RoomToast;