
import React, { useEffect, useRef, useState } from 'react';
import { Message, Theme } from '../../types';
import { PhoneMissed, PhoneOff, Phone, Mic, Play, Pause, Reply, Smile } from 'lucide-react';

const formatTime = (date: Date) => {
  const d = new Date(date);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }).toLowerCase();
};

const REACTION_EMOJIS = ['❤️', '😂', '😮', '😢', '🙏', '👍'];

interface MessageListProps {
  messages: Message[];
  isTyping: boolean;
  onAddReaction: (messageId: string, emoji: string) => void;
  onReply: (message: Message) => void;
  theme: Theme;
  userAvatar: string;
  characterAvatar: string;
  wallpaper?: string;
}

const AudioPlayer: React.FC<{ src: string, theme: Theme, avatar: string, isUser: boolean }> = ({ src, theme, avatar, isUser }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.pause();
    else audioRef.current.play();
    setIsPlaying(!isPlaying);
  };

  return (
    <div className={`flex items-center space-x-3 p-1 rounded-lg`}>
      <audio ref={audioRef} src={src} onEnded={() => setIsPlaying(false)} className="hidden" />
      <button 
        onClick={togglePlay}
        className="w-11 h-11 flex items-center justify-center rounded-full bg-transparent text-[#00a884] transition active:scale-95 shrink-0"
      >
        {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 ml-1 fill-current" />}
      </button>
      
      <div className="flex-1 flex flex-col justify-center space-y-1.5 pr-1">
        <div className="h-1 bg-gray-300 dark:bg-white/10 rounded-full relative w-full overflow-hidden">
          <div className="absolute top-0 left-0 h-full bg-[#00a884] rounded-full w-[35%]" />
        </div>
        <div className="flex justify-between items-center px-0.5">
           <span className="text-[10px] opacity-60 font-medium tabular-nums">0:15</span>
           <div className="flex items-center space-x-1">
             <Mic className="w-3.5 h-3.5 text-[#00a884]" />
             <span className="text-[10px] font-bold text-[#00a884] uppercase tracking-tighter">Voice</span>
           </div>
        </div>
      </div>

      <div className="relative mr-1 shrink-0">
        <img src={avatar} className="w-10 h-10 rounded-full object-cover border border-black/5" />
        <Mic className={`absolute -bottom-1 -right-1 w-4.5 h-4.5 p-0.5 text-[#00a884] bg-white dark:bg-[#202c33] rounded-full shadow-sm`} />
      </div>
    </div>
  );
};

const MessageItem: React.FC<{
  msg: Message;
  allMessages: Message[];
  theme: Theme;
  userAvatar: string;
  characterAvatar: string;
  onReply: (m: Message) => void;
  onAddReaction: (id: string, e: string) => void;
}> = ({ msg, allMessages, theme, userAvatar, characterAvatar, onReply, onAddReaction }) => {
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchOffset, setTouchOffset] = useState(0);
  const [showReactions, setShowReactions] = useState(false);
  const isUser = msg.sender === 'user';

  const handleTouchStart = (e: React.TouchEvent) => setTouchStart(e.touches[0].clientX);
  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - touchStart;
    // Allow swipe right for reply (like WhatsApp mobile)
    if (diff > 0 && diff < 80) setTouchOffset(diff);
  };
  const handleTouchEnd = () => {
    if (touchOffset > 50) onReply(msg);
    setTouchOffset(0);
    setTouchStart(null);
  };

  const replyMsg = msg.replyToId ? allMessages.find(m => m.id === msg.replyToId) : null;

  return (
    <div 
      className={`flex w-full relative z-10 transition-transform duration-200 ${isUser ? 'justify-end sender-user' : 'justify-start sender-ai'}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ transform: `translateX(${touchOffset}px)` }}
    >
      {/* Swipe Reply Icon Indicator */}
      {touchOffset > 10 && (
        <div className="absolute left-[-40px] top-1/2 -translate-y-1/2 opacity-50">
          <Reply className="w-5 h-5 text-gray-400" />
        </div>
      )}

      {msg.type === 'call' ? (
        <div className={`flex flex-col w-[280px] rounded-xl premium-shadow relative p-4 message-bubble-in bubble-tail transition-all ${theme === 'light' ? 'bg-[#005c4b]' : 'bg-[#1d282f]'} text-[#e9edef] ${isUser ? 'rounded-tr-none' : 'rounded-tl-none'}`}>
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-full flex items-center justify-center shrink-0 ${msg.callStatus === 'missed' ? 'bg-red-500/10' : 'bg-white/10'}`}>
              {msg.callStatus === 'missed' ? <PhoneMissed className="w-6 h-6 text-[#ef5350]" /> : <Phone className="w-6 h-6 text-white fill-current" />}
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="font-semibold text-[16px] leading-tight tracking-tight">{msg.callStatus === 'missed' ? 'Missed voice call' : 'Voice call'}</span>
              <span className={`text-[14px] leading-tight mt-0.5 font-normal ${msg.callStatus === 'missed' ? 'text-[#ef5350]' : 'opacity-80'}`}>
                {msg.callStatus === 'missed' ? 'No answer' : (msg.callDuration || 'Ended')}
              </span>
            </div>
            <div className="self-end pb-0.5">
              <span className="text-[10px] opacity-60 font-medium tabular-nums uppercase">{formatTime(msg.timestamp)}</span>
            </div>
          </div>
        </div>
      ) : (
        <div 
          className="group relative max-w-[85%]"
          onContextMenu={(e) => { e.preventDefault(); setShowReactions(true); }}
        >
          {/* Reaction Bar */}
          {showReactions && (
            <div className={`absolute -top-10 ${isUser ? 'right-0' : 'left-0'} flex items-center bg-white dark:bg-[#233138] rounded-full px-2 py-1 shadow-2xl z-50 animate-scale-in border border-gray-100/10`}>
              {REACTION_EMOJIS.map(e => (
                <button 
                  key={e} 
                  onClick={() => { onAddReaction(msg.id, e); setShowReactions(false); }}
                  className="hover:scale-125 transition px-1 text-xl"
                >
                  {e}
                </button>
              ))}
            </div>
          )}

          {/* Desktop Hover Reply/React Buttons */}
          <div className={`absolute top-0 ${isUser ? '-left-12' : '-right-12'} opacity-0 group-hover:opacity-100 transition flex flex-col space-y-1`}>
            <button onClick={() => onReply(msg)} className="p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-full text-gray-400"><Reply className="w-4 h-4" /></button>
            <button onClick={() => setShowReactions(!showReactions)} className="p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-full text-gray-400"><Smile className="w-4 h-4" /></button>
          </div>

          <div className={`rounded-xl premium-shadow relative message-bubble-in bubble-tail theme-transition ${
            isUser
              ? (theme === 'light' ? 'bg-[#dcf8c6] text-[#111b21]' : 'bg-[#005c4b] text-[#e9edef]') + ' rounded-tr-none'
              : (theme === 'light' ? 'bg-white text-[#111b21]' : (theme === 'dark' ? 'bg-[#202c33]' : 'bg-[#111b21]') + ' text-[#e9edef]') + ' rounded-tl-none'
          } ${msg.image || msg.voice ? 'p-1.5' : 'px-3 py-1.5'}`}>
            
            {/* Reply Preview inside bubble */}
            {replyMsg && (
              <div className={`mb-1 p-2 rounded-lg border-l-4 text-xs overflow-hidden max-h-20 ${theme === 'light' ? 'bg-black/5 border-[#00a884]' : 'bg-black/20 border-[#00a884]'}`}>
                <div className="font-bold text-[#00a884] truncate">{replyMsg.sender === 'user' ? 'You' : 'Ishaa'}</div>
                <div className="opacity-70 line-clamp-2 italic">{replyMsg.text || (replyMsg.image ? '📷 Photo' : (replyMsg.voice ? '🎤 Voice' : 'Call'))}</div>
              </div>
            )}

            {msg.image && <img src={msg.image} className="rounded-lg max-w-full h-auto mb-1 max-h-[350px] object-cover shadow-sm" />}
            {msg.voice && <AudioPlayer src={msg.voice} theme={theme} avatar={isUser ? userAvatar : characterAvatar} isUser={isUser} />}
            
            <div className="flex flex-wrap items-end gap-x-2">
              {msg.text && <p className="text-[15.5px] leading-[1.45] whitespace-pre-wrap py-0.5 tracking-tight font-normal">{msg.text}</p>}
              <div className="flex-1 flex items-center justify-end space-x-1.5 pb-0.5 min-w-[55px] ml-auto">
                <span className="text-[10px] opacity-60 font-medium tabular-nums">{formatTime(msg.timestamp)}</span>
                {isUser && <span className={`${theme === 'light' ? 'text-[#34b7f1]' : 'text-[#53bdeb]'} text-[11px] font-bold`}>✓✓</span>}
              </div>
            </div>

            {/* Render reactions on bubble */}
            {msg.reactions && Object.keys(msg.reactions).length > 0 && (
              <div className={`absolute -bottom-3 ${isUser ? 'right-2' : 'left-2'} flex items-center space-x-0.5 bg-white dark:bg-[#111b21] rounded-full px-1.5 py-0.5 shadow-sm border border-gray-100/10`}>
                {Object.entries(msg.reactions).map(([emoji, count]) => (
                  <span key={emoji} className="text-[12px]">{emoji}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const MessageList: React.FC<MessageListProps> = ({ messages, isTyping, onReply, onAddReaction, theme, userAvatar, characterAvatar, wallpaper }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const containerStyle: React.CSSProperties = wallpaper && wallpaper !== 'transparent' ? {
    backgroundColor: wallpaper.startsWith('#') ? wallpaper : 'transparent',
    backgroundImage: (wallpaper.startsWith('data:') || wallpaper.startsWith('http')) ? `url("${wallpaper}")` : 'none',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  } : {};

  return (
    <div 
      ref={scrollRef} 
      className={`flex-1 overflow-y-auto whatsapp-bg px-4 py-3 space-y-4 custom-scrollbar theme-transition ${theme === 'darker' ? 'bg-black' : (theme === 'dark' ? 'bg-[#0b141a]' : 'bg-[#efeae2]')}`}
      style={containerStyle}
    >
      <div className="flex justify-center mb-6 z-10 relative">
        <span className={`text-[11px] px-3 py-1.5 rounded-lg premium-shadow uppercase tracking-wider font-bold backdrop-blur-md border border-white/5 ${theme === 'light' ? 'bg-white/80 text-gray-500 shadow-sm' : 'bg-[#182229]/90 text-[#8696a0]'}`}>Today</span>
      </div>

      {messages.map((msg) => (
        <MessageItem 
          key={msg.id} 
          msg={msg} 
          allMessages={messages} 
          theme={theme} 
          userAvatar={userAvatar} 
          characterAvatar={characterAvatar} 
          onReply={onReply}
          onAddReaction={onAddReaction}
        />
      ))}

      {isTyping && (
        <div className="flex justify-start z-10 relative">
          <div className={`px-4 py-2.5 rounded-2xl premium-shadow flex items-center space-x-3 ${theme === 'light' ? 'bg-white' : 'bg-[#202c33]'}`}>
            <div className="flex space-x-1"><div className="w-1.5 h-1.5 rounded-full bg-[#00a884] animate-dot-1" /><div className="w-1.5 h-1.5 rounded-full bg-[#00a884] animate-dot-2" /><div className="w-1.5 h-1.5 rounded-full bg-[#00a884] animate-dot-3" /></div>
            <span className="text-[11px] text-[#00a884] font-bold uppercase tracking-widest">Typing</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageList;
