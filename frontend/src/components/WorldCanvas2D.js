import React, { useRef, useEffect, useState } from 'react';
import * as Colyseus from 'colyseus.js';
import LiveCounter from './LiveCounter';
import RoomToast from './RoomToast';
import VoiceControls from './VoiceControls';
import ChatPanel from './ChatPanel';

const ROOMS = [
  { name: 'Pitch', color: '#3B82F6', x: 100, y: 100, width: 200, height: 150 },
  { name: 'Engineering', color: '#10B981', x: 400, y: 100, width: 200, height: 150 },
  { name: 'Design', color: '#F59E0B', x: 100, y: 350, width: 200, height: 150 },
  { name: 'Emergent', color: '#8B5CF6', x: 400, y: 350, width: 200, height: 150 }
];

const WorldCanvas2D = ({ userName, userColor }) => {
  const canvasRef = useRef(null);
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState({});
  const [sessionId, setSessionId] = useState(null);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [openChatZone, setOpenChatZone] = useState(null);
  const positionRef = useRef({ x: 350, y: 300 });
  const keysRef = useRef({});

  useEffect(() => {
    const colyseusUrl = process.env.REACT_APP_COLYSEUS_URL;
    
    if (!colyseusUrl || colyseusUrl.includes('localhost')) {
      console.log('Colyseus URL not configured or pointing to localhost. Running in single-player mode.');
      setSessionId('local-player');
    } else {
      const client = new Colyseus.Client(colyseusUrl);

      client.joinOrCreate('world-presence').then(colyRoom => {
        setRoom(colyRoom);
        setSessionId(colyRoom.sessionId);

        colyRoom.send('init', { name: userName, color: userColor, x: positionRef.current.x, y: positionRef.current.y });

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
    }
  }, [userName, userColor]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        keysRef.current[key] = true;
      }
    };

    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase();
      keysRef.current[key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const SPEED = 3;

    const gameLoop = () => {
      let dx = 0;
      let dy = 0;

      if (keysRef.current['w'] || keysRef.current['arrowup']) dy -= SPEED;
      if (keysRef.current['s'] || keysRef.current['arrowdown']) dy += SPEED;
      if (keysRef.current['a'] || keysRef.current['arrowleft']) dx -= SPEED;
      if (keysRef.current['d'] || keysRef.current['arrowright']) dx += SPEED;

      if (dx !== 0 || dy !== 0) {
        positionRef.current.x = Math.max(30, Math.min(canvas.width - 30, positionRef.current.x + dx));
        positionRef.current.y = Math.max(30, Math.min(canvas.height - 30, positionRef.current.y + dy));

        if (room) {
          room.send('move', { x: positionRef.current.x, y: positionRef.current.y });
        }

        const inRoom = ROOMS.find(r => {
          return positionRef.current.x >= r.x && positionRef.current.x <= r.x + r.width &&
                 positionRef.current.y >= r.y && positionRef.current.y <= r.y + r.height;
        });

        if (inRoom && currentRoom !== inRoom.name) {
          console.log('[Zone] Entering room:', inRoom.name);
          setCurrentRoom(inRoom.name);
          setOpenChatZone(inRoom.name);
        } else if (!inRoom && currentRoom) {
          console.log('[Zone] Leaving room:', currentRoom);
          setCurrentRoom(null);
          setOpenChatZone(null);
        }
      }

      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#2a2a2a';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 50) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let i = 0; i < canvas.height; i += 50) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }

      ROOMS.forEach(roomObj => {
        ctx.fillStyle = roomObj.color + '60';
        ctx.fillRect(roomObj.x, roomObj.y, roomObj.width, roomObj.height);
        ctx.strokeStyle = roomObj.color;
        ctx.lineWidth = 3;
        ctx.strokeRect(roomObj.x, roomObj.y, roomObj.width, roomObj.height);

        ctx.fillStyle = roomObj.color;
        ctx.font = 'bold 24px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = roomObj.color;
        ctx.shadowBlur = 15;
        ctx.fillText(roomObj.name, roomObj.x + roomObj.width / 2, roomObj.y + roomObj.height / 2);
        ctx.shadowBlur = 0;
      });

      Object.values(players).forEach(player => {
        if (player.id !== sessionId) {
          ctx.beginPath();
          ctx.arc(player.x, player.y, 20, 0, Math.PI * 2);
          ctx.fillStyle = player.color;
          ctx.fill();
          ctx.strokeStyle = '#ffffff40';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = '12px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(player.name, player.x, player.y - 30);
        }
      });

      ctx.beginPath();
      ctx.arc(positionRef.current.x, positionRef.current.y, 20, 0, Math.PI * 2);
      ctx.fillStyle = userColor;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(userName, positionRef.current.x, positionRef.current.y - 30);

      requestAnimationFrame(gameLoop);
    };

    gameLoop();
  }, [room, players, sessionId, userName, userColor, currentRoom]);

  const playerCount = Object.keys(players).length + 1;

  return (
    <div className="relative w-full h-screen bg-[#0f0f0f]" data-testid="world-canvas">
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="mx-auto"
        style={{ marginTop: '100px' }}
      />
      
      <LiveCounter count={playerCount} />
      <RoomToast roomName={currentRoom} rooms={ROOMS} />
      <VoiceControls />

      {openChatZone && (
        <ChatPanel
          zone={openChatZone}
          room={room}
          userName={userName}
          onClose={() => setOpenChatZone(null)}
        />
      )}
    </div>
  );
};

export default WorldCanvas2D;
