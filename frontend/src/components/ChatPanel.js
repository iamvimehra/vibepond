import React, { useState, useEffect, useRef } from 'react';
import { X, Mic, Volume2, VolumeX, Plus, Send } from 'lucide-react';

const AGENTS = [
  { id: 'vc', name: 'VC Agent', handle: '@VCAgent', specialty: 'Pitch feedback', voice: 'onyx', accent: '#EF4444', zone: 'Pitch' },
  { id: 'engineering', name: 'Engineering Agent', handle: '@EngineeringAgent', specialty: 'Technical decisions', voice: 'echo', accent: '#10B981', zone: 'Engineering' },
  { id: 'design', name: 'Design Agent', handle: '@DesignAgent', specialty: 'UX + product', voice: 'nova', accent: '#F59E0B', zone: 'Design' },
  { id: 'emergent', name: 'Emergent Agent', handle: '@EmergentAgent', specialty: 'Platform help', voice: 'alloy', accent: '#8B5CF6', zone: 'Emergent' },
  { id: 'growth', name: 'Growth Agent', handle: '@GrowthAgent', specialty: 'GTM, distribution', voice: 'fable', accent: '#EC4899', zone: null }
];

const OPENING_MESSAGES = {
  'Pitch': "I have 10 minutes. Tell me what you're building.",
  'Engineering': "What's your stack, and what's the one technical decision you're most unsure about right now?",
  'Design': "Show me or describe your product's first screen. What does a brand new user see, and what are they supposed to do?",
  'Emergent': "Hey! I'm your Emergent guide. Ask me anything — what it can build, how to write better prompts, what integrations work, or why your last prompt went sideways."
};

const ChatPanel = ({ zone, room, userName, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [members, setMembers] = useState([]);
  const [activeAgents, setActiveAgents] = useState([]);
  const [lastActiveAgent, setLastActiveAgent] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [lastAudioUrl, setLastAudioUrl] = useState(null);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const audioContextRef = useRef(null);

  const zoneAgent = AGENTS.find(a => a.zone === zone);

  useEffect(() => {
    if (hasInitialized) return;

    if (room) {
      room.send('zone_enter', { zone });

      const zoneState = room.state.zones?.get(zone);
      if (zoneState) {
        const msgs = Array.from(zoneState.messages || []).slice(-20);
        setMessages(msgs.map(m => ({
          id: m.id,
          sender: m.sender,
          senderType: m.senderType,
          text: m.text,
          timestamp: m.timestamp
        })));

        const agents = Array.from(zoneState.agents || []);
        setActiveAgents(agents);
        
        if (agents.length > 0) {
          setLastActiveAgent(agents[0]);
        }
      }
    }

    const handleChatMessage = (data) => {
      if (data.zone === zone) {
        setMessages(prev => [...prev, data.message]);
        if (data.message.senderType === 'agent' && !isMuted) {
          const agent = AGENTS.find(a => a.name === data.message.sender);
          if (agent) {
            playTTS(data.message.text, agent.voice);
          }
        }
      }
    };

    const handleAgentJoin = (data) => {
      if (data.zone === zone) {
        setActiveAgents(prev => prev.includes(data.agentId) ? prev : [...prev, data.agentId]);
      }
    };

    const handleAgentLeave = (data) => {
      if (data.zone === zone) {
        setActiveAgents(prev => prev.filter(id => id !== data.agentId));
      }
    };

    if (room) {
      room.onMessage('chat_message', handleChatMessage);
      room.onMessage('agent_join', handleAgentJoin);
      room.onMessage('agent_leave', handleAgentLeave);
    }

    setHasInitialized(true);

    setTimeout(() => {
      if (zoneAgent) {
        setActiveAgents(prev => {
          if (!prev.includes(zoneAgent.id)) {
            if (room) {
              room.send('agent_join', { 
                zone, 
                agentId: zoneAgent.id,
                agentName: zoneAgent.name,
                accent: zoneAgent.accent
              });
            }
            
            const openingMsg = {
              id: Date.now().toString(),
              sender: zoneAgent.name,
              senderType: 'agent',
              text: OPENING_MESSAGES[zone] || 'Hello!',
              timestamp: Date.now()
            };
            setMessages(prevMsgs => [...prevMsgs, openingMsg]);
            setLastActiveAgent(zoneAgent.id);

            if (!isMuted) {
              playTTS(openingMsg.text, zoneAgent.voice);
            }

            return [...prev, zoneAgent.id];
          }
          return prev;
        });
      }
    }, 1000);

    return () => {
      if (room) {
        room.send('zone_leave', { zone });
      }
    };
  }, [zone, room, hasInitialized, zoneAgent, isMuted]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const playTTS = async (text, voice) => {
    if (isMuted) return;
    
    try {
      console.log('[TTS] Playing:', text.substring(0, 50), 'Voice:', voice);
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
      const response = await fetch(`${backendUrl}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice })
      });

      if (!response.ok) {
        console.error('[TTS] Failed:', response.status);
        return;
      }

      const blob = await response.blob();
      console.log('[TTS] Got audio blob, size:', blob.size);
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      
      audio.onended = () => {
        console.log('[TTS] Playback ended');
        URL.revokeObjectURL(audioUrl);
      };
      
      audio.onerror = (e) => {
        console.error('[TTS] Audio error:', e);
      };
      
      try {
        await audio.play();
        console.log('[TTS] Playback started successfully');
      } catch (playErr) {
        console.error('[TTS] Autoplay blocked:', playErr.message);
        // Store for manual replay
        setLastAudioUrl(audioUrl);
      }
    } catch (err) {
      console.error('[TTS] Error:', err);
    }
  };

  const resolveResponder = (messageText) => {
    const mentioned = AGENTS.find(a => 
      messageText.toLowerCase().includes(a.handle.toLowerCase())
    );
    if (mentioned && activeAgents.includes(mentioned.id)) {
      return mentioned;
    }
    if (lastActiveAgent) {
      return AGENTS.find(a => a.id === lastActiveAgent);
    }
    return activeAgents.length > 0 ? AGENTS.find(a => a.id === activeAgents[0]) : null;
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    // Enable audio context on user interaction
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        await audioContextRef.current.resume();
        console.log('[TTS] Audio context initialized');
      } catch (e) {
        console.log('[TTS] Audio context init failed:', e);
      }
    }

    const userMsg = {
      id: Date.now().toString(),
      sender: userName,
      senderType: 'human',
      text: input,
      timestamp: Date.now()
    };

    if (room) {
      room.send('chat_message', {
        zone,
        sender: userName,
        senderType: 'human',
        text: input
      });
    }

    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput('');

    const responder = resolveResponder(currentInput);
    if (responder && activeAgents.includes(responder.id)) {
      setTimeout(async () => {
        try {
          const chatHistory = messages.map(m => ({
            role: m.senderType === 'agent' ? 'assistant' : 'user',
            content: m.text
          }));
          chatHistory.push({ role: 'user', content: currentInput });

          const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
          const response = await fetch(`${backendUrl}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: chatHistory, agent: responder.id })
          });

          if (response.ok) {
            const data = await response.json();
            const agentMsg = {
              id: Date.now().toString(),
              sender: responder.name,
              senderType: 'agent',
              text: data.message,
              timestamp: Date.now()
            };

            if (room) {
              room.send('chat_message', {
                zone,
                sender: responder.name,
                senderType: 'agent',
                text: data.message
              });
            }

            setMessages(prev => [...prev, agentMsg]);
            setLastActiveAgent(responder.id);

            if (!isMuted) {
              playTTS(data.message, responder.voice);
            }
          }
        } catch (err) {
          console.error('Chat error:', err);
        }
      }, 800);
    }
  };

  const startRecording = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) return;

    const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;

    recognitionRef.current.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setTimeout(() => sendMessage(), 100);
    };

    recognitionRef.current.start();
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  const inviteAgent = (agent) => {
    if (!activeAgents.includes(agent.id)) {
      if (room) {
        room.send('agent_join', {
          zone,
          agentId: agent.id,
          agentName: agent.name,
          accent: agent.accent
        });
      }
      setActiveAgents(prev => [...prev, agent.id]);
    }
    setShowInvite(false);
  };

  const removeAgent = (agentId) => {
    if (room) {
      room.send('agent_leave', {
        zone,
        agentId,
        agentName: AGENTS.find(a => a.id === agentId)?.name
      });
    }
    setActiveAgents(prev => prev.filter(id => id !== agentId));
  };

  const zoneColor = {
    'Pitch': '#3B82F6',
    'Engineering': '#10B981',
    'Design': '#F59E0B',
    'Emergent': '#8B5CF6'
  }[zone];

  const supportsSpeech = ('webkitSpeechRecognition' in window) || ('SpeechRecognition' in window);

  return (
    <div 
      className="fixed right-0 top-0 h-screen w-1/5 bg-[#111] border-l border-white/10 flex flex-col animate-slide-in z-50"
      data-testid="chat-panel"
    >
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div>
          <h2 className="font-bold text-lg" style={{ color: zoneColor }}>{zone}</h2>
          <div className="flex items-center gap-2 mt-1">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-1 hover:bg-white/10 rounded transition-colors"
              data-testid="tts-toggle"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setShowInvite(!showInvite)}
              className="px-2 py-1 text-xs bg-white/10 hover:bg-white/20 rounded flex items-center gap-1 transition-colors"
              data-testid="invite-agent-btn"
            >
              <Plus className="w-3 h-3" />
              Invite
            </button>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded transition-colors" data-testid="close-chat">
          <X className="w-5 h-5" />
        </button>
      </div>

      {showInvite && (
        <div className="absolute top-16 right-4 bg-[#1a1a1a] border border-white/20 rounded p-2 z-10 w-64">
          {AGENTS.filter(a => !activeAgents.includes(a.id)).map(agent => (
            <button
              key={agent.id}
              onClick={() => inviteAgent(agent)}
              className="w-full text-left p-2 hover:bg-white/10 rounded flex items-center gap-2"
            >
              <div className="w-6 h-6 rounded-full" style={{ backgroundColor: agent.accent }} />
              <div className="flex-1">
                <div className="text-sm font-medium">{agent.name}</div>
                <div className="text-xs text-white/60">{agent.specialty}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="p-3 border-b border-white/10">
        <div className="text-xs text-white/60 mb-2">In this room:</div>
        <div className="flex flex-wrap gap-2">
          {activeAgents.map(agentId => {
            const agent = AGENTS.find(a => a.id === agentId);
            return (
              <div key={agentId} className="flex items-center gap-1 bg-white/10 rounded-full px-2 py-1 text-xs group">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: agent.accent }} />
                <span className="font-mono">{agent.handle}</span>
                <span className="text-white/60 ml-1">[AI]</span>
                <button 
                  onClick={() => removeAgent(agentId)}
                  className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3" data-testid="chat-messages">
        {messages.map((msg, idx) => (
          <div key={msg.id} className={`${msg.senderType === 'system' ? 'text-center' : ''}`}>
            {msg.senderType === 'system' ? (
              <div className="text-xs text-white/40 italic">{msg.text}</div>
            ) : (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold">{msg.sender}</span>
                  {msg.senderType === 'agent' && (
                    <>
                      <span className="text-white/60 font-mono">[AI]</span>
                      {idx === 0 && !isMuted && (
                        <button
                          onClick={() => {
                            const agent = AGENTS.find(a => a.name === msg.sender);
                            if (agent) playTTS(msg.text, agent.voice);
                          }}
                          className="text-xs px-2 py-0.5 bg-white/10 hover:bg-white/20 rounded transition-colors"
                        >
                          🔊 Play
                        </button>
                      )}
                    </>
                  )}
                  <span className="text-white/40 text-xs">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="text-sm leading-relaxed">{msg.text}</div>
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-white/30 transition-colors"
            data-testid="chat-input"
          />
          {supportsSpeech && (
            <button
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              onMouseLeave={stopRecording}
              className={`p-2 rounded transition-colors ${
                isRecording ? 'bg-red-500' : 'bg-white/10 hover:bg-white/20'
              }`}
              data-testid="push-to-talk"
            >
              <Mic className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={sendMessage}
            className="p-2 bg-white/10 hover:bg-white/20 rounded transition-colors"
            data-testid="send-message"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPanel;