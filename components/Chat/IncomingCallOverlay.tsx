
import React from 'react';
import { Phone, MessageSquare, ArrowUp } from 'lucide-react';
import { Character, Theme } from '../../types';

interface IncomingCallOverlayProps {
  character: Character;
  theme: Theme;
  onAccept: () => void;
  onDecline: () => void;
}

export default function IncomingCallOverlay({ 
  character, 
  theme, 
  onAccept, 
  onDecline 
}: IncomingCallOverlayProps) {
  return (
    <div className={`fixed inset-0 z-[110] flex flex-col items-center justify-between p-6 theme-transition whatsapp-bg bg-[#0b141a]`}>
      <div className="flex flex-col items-center mt-12 z-10">
        <h2 className="text-white text-3xl font-normal mb-2 text-center">
          {character.name}
        </h2>
        <p className="text-white/60 text-base font-light mb-1">
          WhatsApp Voice Call
        </p>
      </div>

      <div className="relative flex items-center justify-center z-10 flex-1">
        <div className="w-48 h-48 rounded-full overflow-hidden border border-white/10 shadow-2xl relative">
          <img src={character.avatar} alt={character.name} className="w-full h-full object-cover" />
        </div>
      </div>

      <div className="w-full max-w-xs flex flex-col items-center space-y-12 mb-10 z-10">
        <div className="flex flex-col items-center space-y-1 group cursor-pointer animate-bounce-subtle">
           <ArrowUp className="w-5 h-5 text-white/50" />
           <ArrowUp className="w-5 h-5 text-white/70 -mt-3" />
           <span className="text-white text-sm font-light mt-2">Swipe up to accept</span>
        </div>

        <div className="w-full flex justify-between items-center px-4">
          <div className="flex flex-col items-center space-y-2">
            <button onClick={onDecline} className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg active:scale-90 transition transform duration-200">
              <Phone className="w-8 h-8 rotate-[135deg]" />
            </button>
            <span className="text-white/80 text-[13px]">Decline</span>
          </div>

          <div className="flex flex-col items-center space-y-2">
            <button className="w-14 h-14 bg-white/10 rounded-xl flex items-center justify-center text-white/80 hover:bg-white/20 transition">
              <MessageSquare className="w-6 h-6" />
            </button>
            <span className="text-white/80 text-[13px]">Message</span>
          </div>

          <div className="flex flex-col items-center space-y-2">
            <button onClick={onAccept} className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg active:scale-90 transition animate-pulse">
              <Phone className="w-8 h-8" />
            </button>
            <span className="text-white/80 text-[13px]">Accept</span>
          </div>
        </div>
      </div>
      
      <div className="absolute inset-0 z-[5] bg-black/70 pointer-events-none"></div>
    </div>
  );
}
