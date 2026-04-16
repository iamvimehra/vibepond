import { Server } from 'colyseus';
import { createServer } from 'http';
import express from 'express';
import cors from 'cors';
import { WorldRoom } from './WorldRoom.js';

const app = express();
app.use(cors());
app.use(express.json());

const gameServer = new Server({
  server: createServer(app)
});

gameServer.define('world-presence', WorldRoom);

const PORT = process.env.PORT || 2567;
gameServer.listen(PORT);

console.log(`🎮 Colyseus server listening on ws://localhost:${PORT}`);