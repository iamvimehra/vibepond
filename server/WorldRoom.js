import { Room } from 'colyseus';
import { Schema, MapSchema, type } from '@colyseus/schema';

class Player extends Schema {
  constructor(id, name, color, x, y) {
    super();
    this.id = id;
    this.name = name;
    this.color = color;
    this.x = x;
    this.y = y;
  }
}

type('string')(Player.prototype, 'id');
type('string')(Player.prototype, 'name');
type('string')(Player.prototype, 'color');
type('number')(Player.prototype, 'x');
type('number')(Player.prototype, 'y');

class WorldState extends Schema {
  constructor() {
    super();
    this.players = new MapSchema();
  }
}

type({ map: Player })(WorldState.prototype, 'players');

export class WorldRoom extends Room {
  maxClients = 50;

  onCreate(options) {
    this.setState(new WorldState());

    this.onMessage('move', (client, data) => {
      const player = this.state.players.get(client.sessionId);
      if (player) {
        player.x = data.x;
        player.y = data.y;
      }
    });

    this.onMessage('init', (client, data) => {
      const player = new Player(
        client.sessionId,
        data.name,
        data.color,
        data.x || 0,
        data.y || 0
      );
      this.state.players.set(client.sessionId, player);
    });
  }

  onJoin(client, options) {
    console.log(`Player ${client.sessionId} joined`);
  }

  onLeave(client, consented) {
    console.log(`Player ${client.sessionId} left`);
    this.state.players.delete(client.sessionId);
  }

  onDispose() {
    console.log('Room disposed');
  }
}