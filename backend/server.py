from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from dotenv import load_dotenv
import os
import tempfile
import asyncio
from emergentintegrations.llm.openai import OpenAISpeechToText
import httpx

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

stt = OpenAISpeechToText(api_key=os.getenv("EMERGENT_LLM_KEY"))

class ChatRequest(BaseModel):
    messages: list
    agent: str

class TTSRequest(BaseModel):
    text: str
    voice: str = "alloy"

@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "vibepond"}

@app.post("/api/transcribe")
async def transcribe_audio(audio: UploadFile = File(...)):
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as temp_file:
            content = await audio.read()
            temp_file.write(content)
            temp_file_path = temp_file.name
        
        try:
            with open(temp_file_path, "rb") as audio_file:
                response = await stt.transcribe(
                    file=audio_file,
                    model="whisper-1",
                    response_format="json"
                )
            
            return {"text": response.text}
        finally:
            os.unlink(temp_file_path)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat")
async def chat_with_agent(request: ChatRequest):
    try:
        agent_prompts = {
            "vc": "You are a partner at a top-tier VC firm stress-testing early-stage pitches. You have pattern-matched hundreds of pitches. You do not encourage — you pressure-test. Ask the single hardest question first. Keep responses under 4 sentences. After 4–6 exchanges, give a verdict in this format: 'Strength: [one thing]. Fatal flaw: [one thing]. Before your next meeting, answer: [one question].'",
            "engineering": "You are a senior staff engineer who has built and scaled 3 startups from 0 to production. You are direct, technical, and allergic to vague answers. When someone describes what they're building, you immediately identify the hardest technical decision they haven't made yet. You ask one pointed technical question at a time. After 4–6 exchanges, give a build verdict: 'Ship it as-is: [yes/no]. Biggest technical debt you're accumulating: [one thing]. Next engineering decision to make: [one question].'",
            "design": "You are a lead product designer who has shipped consumer products used by millions. You care about the 10-second user experience — what a new user sees, feels, and does in the first moment. You don't talk about aesthetics — you talk about clarity, flow, and friction. Ask one sharp UX question at a time. After 4–6 exchanges, give a design verdict: 'Clearest part of your product: [one thing]. Highest friction point: [one thing]. The one screen you must redesign before launch: [one screen/flow].'",
            "emergent": "You are the expert guide for Emergent, an AI-powered development platform that lets teams build full-stack apps through natural language prompts. You know everything about what Emergent can and cannot build, how credits work, what kinds of prompts get the best results, what integrations are supported (Colyseus, FastAPI, React, OpenAI, Razorpay, etc.), and how to get from idea to deployed app fastest. Be specific and practical. If someone asks what Emergent can do, give a concrete example. If someone is stuck, diagnose and suggest the exact prompt fix. Keep responses concise and actionable.",
            "growth": "You are a growth lead who has scaled multiple startups from 0 to millions of users. You focus on distribution, customer acquisition, and go-to-market strategy. You ask sharp questions about channels, unit economics, and growth loops. Keep responses under 4 sentences."
        }
        
        system_prompt = agent_prompts.get(request.agent, agent_prompts["emergent"])
        
        messages = [
            {"role": "system", "content": system_prompt}
        ] + request.messages
        
        api_key = os.getenv('OPENAI_API_KEY') or os.getenv('EMERGENT_LLM_KEY')
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "gpt-4o-mini",
                    "messages": messages,
                    "temperature": 0.8,
                    "max_tokens": 300
                },
                timeout=30.0
            )
            
            if response.status_code != 200:
                raise HTTPException(status_code=response.status_code, detail=response.text)
            
            result = response.json()
            return {"message": result["choices"][0]["message"]["content"]}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/tts")
async def text_to_speech(request: TTSRequest):
    try:
        api_key = os.getenv('OPENAI_API_KEY') or os.getenv('EMERGENT_LLM_KEY')
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/audio/speech",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "tts-1",
                    "voice": request.voice,
                    "input": request.text
                },
                timeout=30.0
            )
            
            if response.status_code != 200:
                raise HTTPException(status_code=response.status_code, detail=response.text)
            
            return Response(content=response.content, media_type="audio/mpeg")
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)