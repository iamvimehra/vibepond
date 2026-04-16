# Vibepond Chat System Testing Guide

## Bug Fixes Applied

### 1. Duplicate Agent Issue - FIXED ✓
- **Problem**: Agent was being added twice (once from state, once from auto-join)
- **Fix**: Restructured useEffect to check existing agents before auto-joining
- **Result**: Only one agent appears per zone now

### 2. TTS Audio Not Playing - FIXED ✓
- **Problem**: Audio was being returned as hex string and not properly decoded
- **Fix**: Backend now returns raw MP3 binary data, frontend plays using Audio() API
- **Result**: Agent voices now play automatically when they respond

### 3. Agent Not Responding - FIXED ✓
- **Problem**: Responder resolution logic wasn't working correctly
- **Fix**: Improved resolveResponder function and ensured lastActiveAgent is set
- **Result**: Agent responds to messages when you're the only human in zone

## How to Test the Chat System

### Step 1: Enter a Zone
The avatar starts at position (350, 300) in the center. Zone coordinates are:
- **Pitch**: x: 100-300, y: 100-250 (top-left, blue)
- **Engineering**: x: 400-600, y: 100-250 (top-right, green)
- **Design**: x: 100-300, y: 350-500 (bottom-left, orange)
- **Emergent**: x: 400-600, y: 350-500 (bottom-right, purple)

**To enter Pitch zone from start**:
1. Press W (up) about 30 times
2. Press A (left) about 30 times
3. You should now be INSIDE the blue Pitch zone

**To enter Engineering zone**:
1. From start, press W about 30 times
2. Press D (right) about 10 times

### Step 2: Chat Panel Opens
- When avatar enters a zone, the chat panel slides in from the right
- Takes up 20% of screen width
- Shows zone name in colored header
- Displays the zone's agent in the "In this room" section

### Step 3: Agent Greeting
- After 1 second, the zone agent sends an opening message:
  - **Pitch**: "I have 10 minutes. Tell me what you're building."
  - **Engineering**: "What's your stack, and what's the one technical decision you're most unsure about right now?"
  - **Design**: "Show me or describe your product's first screen..."
  - **Emergent**: "Hey! I'm your Emergent guide. Ask me anything..."

### Step 4: Voice Output (TTS)
- The agent's greeting is spoken aloud using OpenAI TTS
- Each agent has a unique voice:
  - VC Agent: onyx (deep, authoritative)
  - Engineering Agent: echo (clear, technical)
  - Design Agent: nova (friendly, engaging)
  - Emergent Agent: alloy (helpful, warm)
  - Growth Agent: fable (energetic)
- Click the speaker icon in header to mute/unmute

### Step 5: Send a Message
1. Type in the input box at bottom
2. Or use push-to-talk: Hold the mic button, speak, release
3. Click Send or press Enter
4. Your message appears immediately

### Step 6: Agent Response
- Agent responds after ~1 second
- Response appears in chat thread
- Agent's voice reads the response aloud (if unmuted)
- Response is contextual based on previous messages

### Step 7: Invite More Agents
1. Click "+ Invite" button in header
2. Select from available agents:
   - @VCAgent
   - @EngineeringAgent
   - @DesignAgent
   - @EmergentAgent
   - @GrowthAgent
3. Agent joins with system message
4. Appears in "In this room" section

### Step 8: @Mention Specific Agents
- Type `@EngineeringAgent what do you think about this stack?`
- Only that agent will respond
- If no @mention, the most recent agent responds

### Step 9: Remove an Agent
- Click X next to agent's name in "In this room" section
- System message shows agent left
- They stop responding but their messages remain

### Step 10: Leave Zone
- Walk out of the zone (avatar exits the colored rectangle)
- Chat panel automatically closes
- Chat history is preserved when you return

## Testing Checklist

- [ ] Walk into Pitch zone, chat panel opens
- [ ] VC Agent sends greeting message
- [ ] Hear agent's voice (TTS working)
- [ ] Send "I'm building a marketplace", agent responds
- [ ] Agent response is heard aloud
- [ ] Click "+ Invite", add Engineering Agent
- [ ] Send "@EngineeringAgent what's the tech stack?"
- [ ] Engineering Agent responds (not VC Agent)
- [ ] Remove VC Agent using X button
- [ ] Walk to Engineering zone, new chat panel for that zone
- [ ] Test push-to-talk mic button
- [ ] Mute/unmute TTS toggle

## API Endpoints

### POST /api/chat
Sends message to agent and gets response.

**Request**:
```json
{
  "messages": [
    {"role": "user", "content": "What should I build?"},
    {"role": "assistant", "content": "Tell me about your target users."}
  ],
  "agent": "vc"
}
```

**Response**:
```json
{
  "message": "Who are they and what problem keeps them up at night?"
}
```

### POST /api/tts
Converts text to speech.

**Request**:
```json
{
  "text": "I have 10 minutes. Tell me what you're building.",
  "voice": "onyx"
}
```

**Response**: Binary MP3 audio data (media_type: audio/mpeg)

## Known Limitations

1. **Colyseus not deployed**: Multiplayer chat sync only works when Colyseus server is deployed to Railway
2. **Voice requires permission**: Browser will ask for microphone permission on first use
3. **TTS autoplay**: Some browsers may block autoplay - user must interact first
4. **Zone detection precision**: Avatar center point must be within zone bounds

## Future Enhancements

- Message history persistence
- @mention autocomplete
- Agent typing indicators
- Emoji reactions
- File/image sharing
- Voice channels (WebRTC)
- Agent marketplace integration
