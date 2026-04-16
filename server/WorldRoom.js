import { Room } from 'colyseus';
import { Schema, MapSchema, ArraySchema, type } from '@colyseus/schema';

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

class ChatMessage extends Schema {
  constructor(id, sender, senderType, text, timestamp, zone) {
    super();
    this.id = id;
    this.sender = sender;
    this.senderType = senderType;
    this.text = text;
    this.timestamp = timestamp;
    this.zone = zone;
  }
}

type('string')(ChatMessage.prototype, 'id');
type('string')(ChatMessage.prototype, 'sender');
type('string')(ChatMessage.prototype, 'senderType');
type('string')(ChatMessage.prototype, 'text');
type('number')(ChatMessage.prototype, 'timestamp');
type('string')(ChatMessage.prototype, 'zone');

class ZoneState extends Schema {
  constructor() {
    super();
    this.members = new ArraySchema();
    this.agents = new ArraySchema();
    this.messages = new ArraySchema();
  }
}

type([{ type: 'string' }])(ZoneState.prototype, 'members');
type([{ type: 'string' }])(ZoneState.prototype, 'agents');
type([ChatMessage])(ZoneState.prototype, 'messages');

class WorldState extends Schema {
  constructor() {
    super();
    this.players = new MapSchema();
    this.zones = new MapSchema();
    
    ['Pitch', 'Engineering', 'Design', 'Emergent'].forEach(zone => {
      this.zones.set(zone, new ZoneState());
    });
  }
}

type({ map: Player })(WorldState.prototype, 'players');
type({ map: ZoneState })(WorldState.prototype, 'zones');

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

    this.onMessage('zone_enter', (client, data) => {
      const zone = this.state.zones.get(data.zone);
      if (zone && !zone.members.includes(client.sessionId)) {
        zone.members.push(client.sessionId);
        this.broadcast('zone_update', { zone: data.zone, members: Array.from(zone.members) });
      }
    });

    this.onMessage('zone_leave', (client, data) => {
      const zone = this.state.zones.get(data.zone);
      if (zone) {
        const index = zone.members.indexOf(client.sessionId);
        if (index > -1) {
          zone.members.splice(index, 1);
          this.broadcast('zone_update', { zone: data.zone, members: Array.from(zone.members) });
        }
      }
    });

    this.onMessage('chat_message', (client, data) => {
      const zone = this.state.zones.get(data.zone);
      if (zone) {
        const message = new ChatMessage(
          Date.now().toString(),
          data.sender,
          data.senderType || 'human',
          data.text,
          Date.now(),
          data.zone
        );
        zone.messages.push(message);
        
        if (zone.messages.length > 50) {
          zone.messages.shift();
        }
        
        this.broadcast('chat_message', {
          zone: data.zone,
          message: {
            id: message.id,
            sender: message.sender,
            senderType: message.senderType,
            text: message.text,
            timestamp: message.timestamp
          }
        });
      }
    });

    this.onMessage('agent_join', (client, data) => {
      const zone = this.state.zones.get(data.zone);
      if (zone && !zone.agents.includes(data.agentId)) {
        zone.agents.push(data.agentId);
        this.broadcast('agent_join', { 
          zone: data.zone, 
          agentId: data.agentId,
          agentName: data.agentName,
          accent: data.accent
        });
        
        const systemMsg = new ChatMessage(
          Date.now().toString(),
          'System',
          'system',
          `${data.agentName} joined the room`,
          Date.now(),
          data.zone
        );
        zone.messages.push(systemMsg);
      }
    });

    this.onMessage('agent_leave', (client, data) => {
      const zone = this.state.zones.get(data.zone);
      if (zone) {
        const index = zone.agents.indexOf(data.agentId);
        if (index > -1) {
          zone.agents.splice(index, 1);
          this.broadcast('agent_leave', { 
            zone: data.zone, 
            agentId: data.agentId,
            agentName: data.agentName
          });
          
          const systemMsg = new ChatMessage(
            Date.now().toString(),
            'System',
            'system',
            `${data.agentName} left the room`,
            Date.now(),
            data.zone
          );
          zone.messages.push(systemMsg);
        }
      }
    });
  }

  onJoin(client, options) {
    console.log(`Player ${client.sessionId} joined`);
  }

  onLeave(client, consented) {
    console.log(`Player ${client.sessionId} left`);
    this.state.players.delete(client.sessionId);
    
    ['Pitch', 'Engineering', 'Design', 'Emergent'].forEach(zoneName => {
      const zone = this.state.zones.get(zoneName);
      if (zone) {
        const index = zone.members.indexOf(client.sessionId);
        if (index > -1) {
          zone.members.splice(index, 1);
        }
      }
    });
  }

  onDispose() {
    console.log('Room disposed');
  }
}