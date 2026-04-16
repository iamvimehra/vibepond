# Vibepond 🌊

A spatial collaboration platform where users move around as avatars in a 3D world and walk into rooms to have conversations.

## Features

- **3D Spatial World**: Top-down floor plan with React Three Fiber
- **Multiplayer Presence**: Real-time avatar movement via Colyseus
- **Named Rooms**: 4 glowing room zones (Pitch, Engineering, Design, Emergent)
- **Avatar System**: Colored circles with initials, 8 preset colors
- **Live Counter**: Shows how many people are in the world
- **Room Detection**: Toast notifications when entering/leaving rooms
- **Voice Transcription**: OpenAI Whisper integration for real-time speech-to-text

## Tech Stack

### Frontend
- React 19
- React Three Fiber (@react-three/fiber, @react-three/drei)
- Colyseus.js for multiplayer
- Tailwind CSS
- Lucide React icons

### Backend
- FastAPI
- OpenAI Whisper (via emergentintegrations)
- Python 3.10+

### Multiplayer Server
- Colyseus
- Node.js
- Express

## Local Development

### Prerequisites
- Node.js 20+
- Python 3.10+
- Yarn

### Setup

1. **Clone and install**
```bash
git clone <repo>
cd vibepond
```

2. **Backend Setup**
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Add your EMERGENT_LLM_KEY or OpenAI API key
python server.py
```

3. **Colyseus Server Setup**
```bash
cd server
npm install
npm start
# Server runs on ws://localhost:2567
```

4. **Frontend Setup**
```bash
cd frontend
yarn install
cp .env.example .env
yarn start
# App runs on http://localhost:3000
```

### Using Docker Compose

```bash
docker-compose up --build
```

Access the app at http://localhost:3000

## Deployment

### Colyseus on Railway

1. Create new project on Railway
2. Connect your repo
3. Set root directory to `/server`
4. Railway will auto-detect the Dockerfile
5. Copy the WebSocket URL (e.g., `wss://your-app.railway.app`)
6. Update `REACT_APP_COLYSEUS_URL` in frontend `.env`

### Backend & Frontend

Deploy backend and frontend separately to your preferred platform (Vercel, Railway, etc.)

Make sure to set environment variables:
- Backend: `EMERGENT_LLM_KEY`, `CORS_ORIGINS`
- Frontend: `REACT_APP_BACKEND_URL`, `REACT_APP_COLYSEUS_URL`

## Controls

- **WASD** or **Arrow Keys**: Move your avatar
- **Mic Button** (bottom right): Start/stop voice recording
- Voice is automatically transcribed and displayed at the bottom

## Environment Variables

### Frontend `.env`
```
REACT_APP_BACKEND_URL=http://localhost:8001
REACT_APP_COLYSEUS_URL=ws://localhost:2567
```

### Backend `.env`
```
EMERGENT_LLM_KEY=your-key-here
CORS_ORIGINS=*
```

## Project Structure

```
vibepond/
├── frontend/          # React app
│   ├── src/
│   │   ├── components/
│   │   │   ├── NameEntryModal.js
│   │   │   ├── WorldCanvas.js
│   │   │   ├── Floor.js
│   │   │   ├── RoomZones.js
│   │   │   ├── UserAvatar.js
│   │   │   ├── OtherPlayers.js
│   │   │   ├── LiveCounter.js
│   │   │   ├── RoomToast.js
│   │   │   └── VoiceControls.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── backend/           # FastAPI server
│   ├── server.py
│   └── requirements.txt
├── server/            # Colyseus multiplayer server
│   ├── index.js
│   ├── WorldRoom.js
│   ├── Dockerfile
│   └── railway.toml
└── docker-compose.yml
```

## License

MIT