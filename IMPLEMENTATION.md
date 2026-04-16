# Vibepond - Spatial Collaboration Platform

## Overview
Vibepond is a spatial collaboration platform where users move around as avatars in a 2D top-down world and can walk into different rooms. The platform includes real-time multiplayer presence and voice transcription capabilities.

## Features Implemented

### ✅ Core Features
1. **Name Entry Modal**
   - Full-screen dark modal on load
   - Display name input
   - 8 preset avatar colors to choose from
   - Beautiful glassmorphism design

2. **2D Spatial World**
   - Top-down canvas-based floor plan
   - 4 named glowing room zones:
     - Pitch (Blue - #3B82F6)
     - Engineering (Green - #10B981)
     - Design (Orange - #F59E0B)
     - Emergent (Purple - #8B5CF6)
   - Dark background with subtle grid
   - Room labels with glow effects

3. **Avatar Movement**
   - Colored circle avatars
   - WASD + Arrow keys for smooth movement
   - Name label above avatar
   - Bounded movement within world limits

4. **Multiplayer Presence (Colyseus)**
   - Real-time multiplayer via Colyseus WebSocket server
   - Other players render as colored circles
   - Position updates broadcast every frame
   - Players disappear when they leave
   - Runs locally on ws://localhost:2567
   - Ready for Railway deployment

5. **Live Counter**
   - Top center pill showing "X people in the world"
   - Green pulsing dot indicator
   - Glassmorphism styling

6. **Room Detection**
   - Detects when avatar enters a room zone
   - Toast notification appears: "You entered [Room Name]"
   - Toast disappears when leaving room
   - Border color matches room color

7. **Voice Transcription (OpenAI Whisper)**
   - Mic button (bottom right)
   - Records audio when clicked
   - Sends to backend /api/transcribe endpoint
   - Uses OpenAI Whisper API via emergentintegrations
   - Displays transcription in live bar at bottom
   - Auto-dismisses after 5 seconds

## Tech Stack

### Frontend
- React 18.3.1
- HTML5 Canvas API (for 2D rendering)
- Colyseus.js (multiplayer client)
- Tailwind CSS
- Lucide React (icons)

### Backend
- FastAPI
- OpenAI Whisper (emergentintegrations)
- Python 3.10+

### Multiplayer Server
- Colyseus 0.16
- Node.js 20
- Express
- @colyseus/schema for state management

## Project Structure

```
/app/
├── backend/
│   ├── server.py              # FastAPI server with /api/transcribe endpoint
│   ├── requirements.txt
│   └── .env                   # EMERGENT_LLM_KEY configured
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NameEntryModal.js      # Entry form with color picker
│   │   │   ├── WorldCanvas2D.js       # Main 2D canvas world
│   │   │   ├── LiveCounter.js         # People counter
│   │   │   ├── RoomToast.js           # Room entry notification
│   │   │   └── VoiceControls.js       # Mic button + transcription
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── .env                   # REACT_APP_BACKEND_URL, REACT_APP_COLYSEUS_URL
├── server/                    # Colyseus multiplayer server
│   ├── index.js               # Server entry point
│   ├── WorldRoom.js           # Room with player state
│   ├── package.json
│   ├── Dockerfile             # For Railway deployment
│   └── railway.toml           # Railway configuration
├── docker-compose.yml         # Full local development stack
└── README.md
```

## How It Works

1. **Entry**: User enters name and picks a color → smooth fade transition to world
2. **World**: Canvas renders 60fps with:
   - Grid background
   - 4 glowing room zones with labels
   - User avatar (controlled by WASD/arrows)
   - Other players' avatars (if Colyseus connected)
3. **Movement**: requestAnimationFrame loop handles smooth movement and collision detection
4. **Multiplayer**: Colyseus broadcasts position updates → other clients render them
5. **Room Detection**: On each frame, check if avatar is within room bounds
6. **Voice**: MediaRecorder API → WebM audio → POST to /api/transcribe → OpenAI Whisper → Display text

## Environment Variables

### Backend (.env)
```
EMERGENT_LLM_KEY=sk-emergent-242F455EdE0Ba55DeD
MONGO_URL=mongodb://localhost:27017
DB_NAME=vibepond
CORS_ORIGINS=*
```

### Frontend (.env)
```
REACT_APP_BACKEND_URL=https://avatar-sync-5.preview.emergentagent.com
REACT_APP_COLYSEUS_URL=ws://localhost:2567
```

## Local Development

### Start Backend
```bash
cd /app/backend
pip install -r requirements.txt
python server.py  # Runs on http://0.0.0.0:8001
```

### Start Colyseus Server
```bash
cd /app/server
npm install
node index.js  # Runs on ws://localhost:2567
```

### Start Frontend
```bash
cd /app/frontend
yarn install
yarn start  # Runs on http://localhost:3000
```

## Deployment

### Colyseus on Railway
1. Create new Railway project
2. Connect repository
3. Set root directory to `/server`
4. Deploy (Dockerfile auto-detected)
5. Copy WebSocket URL (e.g., `wss://vibepond-server.railway.app`)
6. Update `REACT_APP_COLYSEUS_URL` in frontend .env

### Full Stack with Docker Compose
```bash
docker-compose up --build
```

## API Endpoints

### Backend (FastAPI)
- `GET /api/health` - Health check
- `POST /api/transcribe` - Voice transcription
  - Accepts: `multipart/form-data` with `audio` file (WebM)
  - Returns: `{"text": "transcribed text"}`

### Colyseus Server
- `ws://localhost:2567` - WebSocket connection
- Room: `world-presence`
- Messages:
  - `init` - Join with {name, color, x, y}
  - `move` - Update position {x, y}

## Controls
- **WASD** or **Arrow Keys**: Move avatar
- **Mic Button** (bottom right): Start/stop voice recording
- Walk into colored room zones to see room name toast

## Features Ready for Expansion
- Voice transcription is working and can be extended for AI agent integration
- Colyseus multiplayer infrastructure ready for chat/voice features
- Room detection system ready for room-based conversations
- Canvas-based rendering can be extended with more visual elements

## Known Limitations
- Colyseus URL currently points to localhost (needs Railway deployment for production multiplayer)
- Voice transcription requires microphone permission
- Single-player mode when Colyseus is not available

## Next Steps for Production
1. Deploy Colyseus server to Railway
2. Update `REACT_APP_COLYSEUS_URL` with production URL
3. Test multiplayer with multiple users
4. Add chat functionality per room
5. Integrate AI agents for room-based assistance
