# OpenAI API Key Required

The Vibepond chat system with AI agents requires an OpenAI API key for:
1. Agent chat responses (GPT-4o-mini)
2. Text-to-speech voice output (TTS-1)

## Quick Setup

### Option 1: Use Your OpenAI Key (Recommended)

1. Get your API key from: https://platform.openai.com/api-keys
2. Add it to `/app/backend/.env`:
   ```bash
   OPENAI_API_KEY=sk-proj-...your-key-here...
   ```
3. Restart backend:
   ```bash
   sudo supervisorctl restart backend
   ```

### Option 2: Top Up Emergent Universal Key

1. Go to your Emergent Profile → Universal Key
2. Click "Add Balance"  
3. Enable auto top-up to avoid interruptions

## Testing the Voice Flow

Once you've added a valid API key:

### 1. Enter the Pitch Zone
From start position (350, 300):
- Press **W** key 30 times (move up)
- Press **A** key 30 times (move left)
- Chat panel slides in from right

### 2. Opening Message
- VC Agent automatically says: "I have 10 minutes. Tell me what you're building."
- **If autoplay blocked by browser**: Click the "🔊 Play" button next to the message
- You should hear a deep voice (onyx)

### 3. Send Your First Message
Type or speak:
```
I'm building a SaaS platform for developers
```

### 4. Agent Response
- Agent responds in ~1 second
- Response appears in chat
- **Voice automatically plays** (deep VC voice)
- If muted, click speaker icon in header to unmute

### 5. Test Different Agents
Try the Engineering zone:
- Walk right and stay up: **D** key 15 times
- Engineering Agent joins
- Send: "What stack should I use?"
- Hear technical response in different voice (echo)

### 6. Test Push-to-Talk
- **Hold** the mic button
- Speak: "How do I monetize this?"
- **Release** button
- Your speech converts to text and sends
- Agent responds with voice

## Verify It's Working

### Check Console Logs (Browser DevTools)
Look for:
```
[TTS] Playing: I have 10 minutes... Voice: onyx
[TTS] Got audio blob, size: 45231
[TTS] Playback started successfully
```

### Check Backend Logs
```bash
tail -f /var/log/supervisor/backend.err.log
```
Should show:
```
INFO:     POST /api/chat - 200 OK
INFO:     POST /api/tts - 200 OK
```

### Test API Directly
```bash
# Test chat
curl -X POST https://avatar-sync-5.preview.emergentagent.com/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hi"}],"agent":"vc"}'

# Test TTS
curl -X POST https://avatar-sync-5.preview.emergentagent.com/api/tts \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello","voice":"onyx"}' \
  --output test.mp3 && ls -lh test.mp3
```

## Troubleshooting

### No Voice on Opening Message
- **Cause**: Browser autoplay policy blocks audio without user interaction
- **Fix**: Click the "🔊 Play" button that appears next to first message
- **Or**: Send any message first (this enables audio), then voice works automatically

### Agent Not Responding
- **Check**: Are you inside the zone? Avatar must be within colored rectangle
- **Check**: Is there an agent in "In this room" section?
- **Check**: Console shows `[TTS]` logs?
- **Check**: Backend logs show `/api/chat` calls?

### 401 Error
- **Cause**: API key invalid or missing
- **Fix**: Add valid `OPENAI_API_KEY` to `/app/backend/.env`
- **Restart**: `sudo supervisorctl restart backend`

### Audio Plays But No Sound
- **Check**: System volume up?
- **Check**: Speaker icon in chat header not muted (red line through it)?
- **Try**: Unmute by clicking speaker icon

## Expected Behavior

✓ Enter zone → Chat panel opens  
✓ Wait 1s → Agent greeting appears  
✓ Click "🔊 Play" OR send message → Voice plays  
✓ Type message → Agent responds in ~1s  
✓ Agent response → Voice plays automatically  
✓ Different zones → Different voices  
✓ @mention → Specific agent responds  
✓ Multiple agents → Collaborate in same room  

## Voice Characteristics

- **VC Agent (onyx)**: Deep, authoritative, professional
- **Engineering Agent (echo)**: Clear, technical, precise
- **Design Agent (nova)**: Friendly, engaging, warm
- **Emergent Agent (alloy)**: Helpful, approachable, guide-like
- **Growth Agent (fable)**: Energetic, motivating, dynamic

Audio quality: 24kHz, MP3, ~1-2 seconds latency
