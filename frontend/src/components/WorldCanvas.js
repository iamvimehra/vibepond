import React, { useRef, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import * as Colyseus from 'colyseus.js';
import Floor from './Floor';
import RoomZones from './RoomZones';
import UserAvatar from './UserAvatar';
import OtherPlayers from './OtherPlayers';
import LiveCounter from './LiveCounter';
import RoomToast from './RoomToast';
import VoiceControls from './VoiceControls';
import RoomLabels from './RoomLabels';

const ROOMS = [
  { name: 'Pitch', color: '#3B82F6', x: -15, z: -10, width: 10, height: 8 },
  { name: 'Engineering', color: '#10B981', x: 5, z: -10, width: 10, height: 8 },
  { name: 'Design', color: '#F59E0B', x: -15, z: 5, width: 10, height: 8 },
  { name: 'Emergent', color: '#8B5CF6', x: 5, z: 5, width: 10, height: 8 }
];

const WorldCanvas = ({ userName, userColor }) => {
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState({});
  const [sessionId, setSessionId] = useState(null);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [position, setPosition] = useState({ x: 0, z: 0 });

  useEffect(() => {
    const colyseusUrl = process.env.REACT_APP_COLYSEUS_URL;
    
    if (!colyseusUrl || colyseusUrl.includes('localhost')) {
      console.log('Colyseus URL not configured or pointing to localhost. Running in single-player mode.');
      setSessionId('local-player');
      return;
    }

    const client = new Colyseus.Client(colyseusUrl);

    client.joinOrCreate('world-presence').then(colyRoom => {
      setRoom(colyRoom);
      setSessionId(colyRoom.sessionId);

      colyRoom.send('init', { name: userName, color: userColor, x: 0, y: 0 });

      colyRoom.state.players.onAdd((player, key) => {
        setPlayers(prev => ({ ...prev, [key]: player }));
      });

      colyRoom.state.players.onRemove((player, key) => {
        setPlayers(prev => {
          const newPlayers = { ...prev };
          delete newPlayers[key];
          return newPlayers;
        });
      });

      colyRoom.state.players.onChange((player, key) => {
        setPlayers(prev => ({ ...prev, [key]: player }));
      });
    }).catch(err => {
      console.error('Colyseus connection error:', err);
      setSessionId('local-player');
    });

    return () => {
      if (room) room.leave();
    };
  }, [userName, userColor]);

  const handlePositionUpdate = (newPos) => {
    setPosition(newPos);
    if (room) {
      room.send('move', { x: newPos.x, y: newPos.z });
    }

    const inRoom = ROOMS.find(r => {
      return newPos.x >= r.x && newPos.x <= r.x + r.width &&
             newPos.z >= r.z && newPos.z <= r.z + r.height;
    });

    if (inRoom && currentRoom !== inRoom.name) {
      setCurrentRoom(inRoom.name);
    } else if (!inRoom && currentRoom) {
      setCurrentRoom(null);
    }
  };

  const playerCount = Object.keys(players).length + 1;

  return (
    <div className="relative w-full h-screen bg-[#0f0f0f]" data-testid="world-canvas">
      <Canvas>
        <OrthographicCamera makeDefault position={[0, 30, 0]} zoom={15} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 20, 10]} intensity={1} />
        
        <Floor />
        <RoomZones rooms={ROOMS} />
        <UserAvatar 
          color={userColor} 
          name={userName}
          onPositionUpdate={handlePositionUpdate}
        />
        <OtherPlayers players={players} sessionId={sessionId} />
      </Canvas>

      <RoomLabels rooms={ROOMS} />
      <LiveCounter count={playerCount} />
      <RoomToast roomName={currentRoom} rooms={ROOMS} />
      <VoiceControls />
    </div>
  );
};

export default WorldCanvas;