
import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, MoreVertical, Phone, Video, Settings, Moon, Sun, Zap, PhoneIncoming, Image as ImageIcon, ChevronRight } from 'lucide-react';
import { Character, Theme } from '../../types';

interface ChatHeaderProps {
  character: Character;
  onBack: () => void;
  onEditProfile: () => void;
  onOpenSettings: () => void;
  onOpenWallpaper: () => void;
  theme: Theme;
  onThemeToggle: (t: Theme) => void;
  onStartCall: () => void;
  onSimulateIncomingCall: () => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ 
  character, 
  onBack, 
  onEditProfile, 
  onOpenSettings,
  onOpenWallpaper,
  theme, 
  onThemeToggle, 
  onStartCall, 
  onSimulateIncomingCall 
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
        setShowThemeMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const themeOptions = [
    { label: 'Light', value: 'light' as Theme, icon: <Sun className="w-4 h-4" /> },
    { label: 'Dark', value: 'dark' as Theme, icon: <Moon className="w-4 h-4" /> },
    { label: 'Darker (AMOLED)', value: 'darker' as Theme, icon: <Zap className="w-4 h-4 text-yellow-500" /> },
  ];

  const headerBg = theme === 'light' ? 'bg-[#008069]' : (theme === 'dark' ? 'bg-[#202c33]' : 'bg-[#111b21]');

  return (
    <div className={`theme-transition text-white px-2 flex items-center justify-between shadow-md z-40 relative h-16 ${headerBg}`}>
      <div className="flex items-center space-x-0.5 flex-1 min-w-0">
        <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full transition shrink-0">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div 
          onClick={onEditProfile}
          className="flex items-center space-x-2.5 cursor-pointer hover:bg-white/5 p-1 rounded-lg transition overflow-hidden"
        >
          <img
            src={character.avatar}
            alt={character.name}
            className="w-10 h-10 rounded-full object-cover border border-white/10 shrink-0 shadow-sm"
          />
          <div className="flex flex-col overflow-hidden">
            <span className="font-semibold text-[17px] leading-tight truncate tracking-tight">{character.name}</span>
            <span className={`text-[12px] opacity-90 ${theme === 'light' ? 'text-green-50' : 'text-gray-400'}`}>
              {character.status === 'Online' ? 'online' : character.status}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-3 pr-1 shrink-0">
        <button onClick={onStartCall} className="p-2.5 hover:bg-white/10 rounded-full transition active:scale-90">
          <Video className="w-6 h-6 fill-current" />
        </button>
        <button onClick={onStartCall} className="p-2.5 hover:bg-white/10 rounded-full transition active:scale-90">
          <Phone className="w-[20px] h-[20px] fill-current" />
        </button>
        
        <div className="relative" ref={menuRef}>
           <button onClick={() => setShowMenu(!showMenu)} className="p-2 hover:bg-white/10 rounded-full transition active:scale-90">
             <MoreVertical className="w-5 h-5" />
           </button>
           {showMenu && (
             <div className={`absolute right-0 top-12 w-60 rounded shadow-2xl py-2 z-50 animate-scale-in border border-gray-100/10 ${
               theme === 'light' ? 'bg-white' : (theme === 'dark' ? 'bg-[#233138]' : 'bg-[#111b21]')
             }`}>
                <button 
                  onClick={() => { onEditProfile(); setShowMenu(false); }}
                  className={`w-full text-left px-4 py-2.5 text-[15px] transition-colors ${
                    theme === 'light' ? 'text-gray-800 hover:bg-gray-100' : 'text-[#e9edef] hover:bg-[#182229]'
                  }`}
                >
                  View profile
                </button>
                
                <button 
                  onClick={() => { onSimulateIncomingCall(); setShowMenu(false); }}
                  className={`w-full text-left px-4 py-2.5 flex items-center space-x-3 text-[15px] transition-colors ${
                    theme === 'light' ? 'text-gray-800 hover:bg-gray-100' : 'text-[#e9edef] hover:bg-[#182229]'
                  }`}
                >
                  <PhoneIncoming className="w-4 h-4 text-[#00a884]" />
                  <span>Incoming Call Test</span>
                </button>

                <div className="relative">
                  <button 
                    onClick={() => setShowThemeMenu(!showThemeMenu)}
                    className={`w-full text-left px-4 py-2.5 flex items-center justify-between text-[15px] transition-colors ${
                      theme === 'light' ? 'text-gray-800 hover:bg-gray-100' : 'text-[#e9edef] hover:bg-[#182229]'
                    }`}
                  >
                    <span>Chat theme</span>
                    <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${showThemeMenu ? 'rotate-90' : ''}`} />
                  </button>
                  {showThemeMenu && (
                    <div className={`mt-1 py-1 border-t border-b ${theme === 'light' ? 'bg-gray-50 border-gray-100' : 'bg-black/20 border-white/5'}`}>
                      {themeOptions.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => {
                            onThemeToggle(opt.value);
                            setShowMenu(false);
                            setShowThemeMenu(false);
                          }}
                          className={`w-full text-left px-6 py-2 flex items-center space-x-3 text-[14px] ${
                            theme === opt.value 
                              ? 'text-[#00a884] font-semibold' 
                              : (theme === 'light' ? 'text-gray-600 hover:bg-gray-200' : 'text-gray-400 hover:bg-white/5')
                          }`}
                        >
                          {opt.icon}
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => { onOpenWallpaper(); setShowMenu(false); }}
                  className={`w-full text-left px-4 py-2.5 flex items-center space-x-3 text-[15px] transition-colors ${
                    theme === 'light' ? 'text-gray-800 hover:bg-gray-100' : 'text-[#e9edef] hover:bg-[#182229]'
                  }`}
                >
                  <ImageIcon className="w-4 h-4 opacity-70" />
                  <span>Wallpaper</span>
                </button>

                <div className="h-px bg-gray-200/20 my-1"></div>
                <button 
                  onClick={() => { onOpenSettings(); setShowMenu(false); }}
                  className={`w-full text-left px-4 py-2.5 text-[15px] flex items-center space-x-3 ${
                    theme === 'light' ? 'text-gray-800 hover:bg-gray-100' : 'text-[#e9edef] hover:bg-[#182229]'
                  }`}
                >
                  <Settings className="w-4 h-4 opacity-70" />
                  <span>Settings</span>
                </button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;
