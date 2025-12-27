
import React, { useState, useEffect, useRef } from 'react';
import { PhoneOff, MicOff, Volume2, Video, MoreHorizontal, UserPlus, ArrowLeft } from 'lucide-react';
import { Character, Theme } from '../../types';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { SYSTEM_INSTRUCTION } from '../../constants';

interface CallingOverlayProps {
  character: Character;
  theme: Theme;
  onEndCall: (duration?: string) => void;
}

function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encodeBase64(bytes: Uint8Array) {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const CallingOverlay: React.FC<CallingOverlayProps> = ({ character, theme, onEndCall }) => {
  const [status, setStatus] = useState<'Ringing...' | 'Connecting...' | string>('Ringing...');
  const [seconds, setSeconds] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasError, setHasError] = useState<string | null>(null);
  
  const hasEndedRef = useRef(false);
  const sessionRef = useRef<any>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

  const handleEndCall = (duration?: string) => {
    if (hasEndedRef.current) return;
    hasEndedRef.current = true;
    onEndCall(duration);
  };

  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!active) {
            stream.getTracks().forEach(t => t.stop());
            return;
        }

        await new Promise(r => setTimeout(r, 1200));
        if (!active) return;
        
        setStatus('Connecting...');
        await startLiveSession(stream);
      } catch (err: any) {
        if (!active) return;
        setHasError('Microphone permission denied.');
        setStatus('Call Failed');
      }
    };

    init();

    return () => {
      active = false;
      cleanupSession();
    };
  }, []);

  const cleanupSession = () => {
    if (sessionRef.current) {
        try { sessionRef.current.close(); } catch(e) {}
    }
    if (scriptProcessorRef.current) scriptProcessorRef.current.disconnect();
    if (inputAudioContextRef.current) inputAudioContextRef.current.close();
    if (outputAudioContextRef.current) outputAudioContextRef.current.close();
    audioSourcesRef.current.forEach(s => s.stop());
    audioSourcesRef.current.clear();
  };

  const startLiveSession = async (stream: MediaStream) => {
    try {
      // Use process.env.API_KEY directly as required by the coding guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: SYSTEM_INSTRUCTION + "\n\nCRITICAL CALL PICKUP INSTRUCTION: You are on a phone call. Immediately upon pickup, say a short, sweet greeting in Banglish like 'Hea jan?', 'Bolo?', or 'Kemon aso?'. Be warm and curious.",
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setStatus('00:00');
            const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
            scriptProcessorRef.current = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current.onaudioprocess = (e) => {
              if (isMuted) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              sessionPromise.then(session => session.sendRealtimeInput({ media: { data: encodeBase64(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' } }));
            };
            source.connect(scriptProcessorRef.current);
            scriptProcessorRef.current.connect(inputAudioContextRef.current!.destination);
          },
          onmessage: async (m: LiveServerMessage) => {
            const data = m.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (data && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              if (ctx.state === 'suspended') await ctx.resume();
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decodeBase64(data), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.addEventListener('ended', () => audioSourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              audioSourcesRef.current.add(source);
            }
          },
          onerror: (e) => setHasError('Connection lost.'),
          onclose: () => handleEndCall(status),
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      setHasError('Failed to connect.');
      setStatus('Call Failed');
      setTimeout(() => handleEndCall(), 2000);
    }
  };

  useEffect(() => {
    let interval: number;
    if (isConnected) interval = window.setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(interval);
  }, [isConnected]);

  useEffect(() => {
    if (isConnected) {
      const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
      const secs = (seconds % 60).toString().padStart(2, '0');
      setStatus(`${mins}:${secs}`);
    }
  }, [seconds, isConnected]);

  return (
    <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-between p-6 theme-transition bg-[#0b141a]`}>
      <div className="w-full flex justify-between items-center z-10 px-2 mt-4">
        <button onClick={() => handleEndCall(isConnected ? status : undefined)} className="p-2 text-white/90">
           <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex flex-col items-center">
          <h2 className="text-white text-[19px] font-medium opacity-90">{character.name}</h2>
          <p className="text-white/60 text-[14px] font-light">{isConnected ? status : 'Connecting...'}</p>
        </div>
        <div className="w-10"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center w-full flex-1 justify-center">
        <div className={`w-48 h-48 md:w-56 md:h-56 rounded-full overflow-hidden border-[6px] border-white/10 shadow-2xl transition-all duration-700 ${
           isConnected ? 'scale-105 ring-4 ring-green-500/20' : 'animate-pulse'
        }`}>
          <img src={character.avatar} alt={character.name} className="w-full h-full object-cover" />
        </div>
        {hasError && <p className="mt-6 text-red-500 text-sm font-medium animate-bounce">{hasError}</p>}
      </div>

      <div className="w-full max-w-sm flex justify-around items-center mb-16 z-10 px-4">
        <button className="bg-white/5 p-4 rounded-full hover:bg-white/10 transition active:scale-90">
          <MoreHorizontal className="w-6 h-6 text-white" />
        </button>
        <button className="bg-white/5 p-4 rounded-full hover:bg-white/10 transition active:scale-90">
          <Video className="w-6 h-6 text-white fill-current" />
        </button>
        <button className="bg-white/5 p-4 rounded-full hover:bg-white/10 transition active:scale-90">
          <Volume2 className="w-6 h-6 text-white" />
        </button>
        <button onClick={() => setIsMuted(!isMuted)} className={`${isMuted ? 'bg-red-500' : 'bg-white/5'} p-4 rounded-full transition active:scale-90`}>
          <MicOff className="w-6 h-6 text-white" />
        </button>
        <button onClick={() => handleEndCall(isConnected ? status : undefined)} className="bg-red-500 p-4 rounded-full shadow-2xl hover:bg-red-600 transition active:scale-90 ring-4 ring-red-500/20">
          <PhoneOff className="w-6 h-6 text-white fill-current" />
        </button>
      </div>
      
      <div className="absolute inset-0 z-[5] bg-black/50 pointer-events-none"></div>
    </div>
  );
};

export default CallingOverlay;
