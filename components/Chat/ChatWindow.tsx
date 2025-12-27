
import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import EditProfileModal from './EditProfileModal';
import SettingsModal from './SettingsModal';
import WallpaperModal from './WallpaperModal';
import CallingOverlay from './CallingOverlay';
import IncomingCallOverlay from './IncomingCallOverlay';
import { ISHAA_CHARACTER } from '../../constants';
import { Message, UserProfile, Character, Theme, NotificationSettings } from '../../types';
import { createChatSession, getBanglishResponse } from '../../services/geminiService';

interface ChatWindowProps {
  user: UserProfile;
  onLogout: () => void;
  userEmail: string;
  initialMessages?: Message[];
}

const parseDelayToSeconds = (delayStr: string): number => {
  const match = delayStr.match(/(\d+)([smh]?)/i);
  if (!match) return 60;
  const val = parseInt(match[1]);
  const unit = (match[2] || 'm').toLowerCase();
  
  if (unit === 's') return val;
  if (unit === 'h') return val * 3600;
  return val * 60;
};

const ChatWindow: React.FC<ChatWindowProps> = ({ user, onLogout, userEmail, initialMessages = [] }) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isTyping, setIsTyping] = useState(false);
  const [character, setCharacter] = useState<Character>(ISHAA_CHARACTER);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isWallpaperOpen, setIsWallpaperOpen] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [isIncomingCall, setIsIncomingCall] = useState(false);
  const [theme, setTheme] = useState<Theme>('light');
  const [wallpaper, setWallpaper] = useState<string>(user.wallpaper || 'transparent');
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    enabled: true,
    soundEnabled: true,
    alertSound: 'premium'
  });
  
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  
  // Track key swaps to refresh the Gemini client
  const [keyVersion, setKeyVersion] = useState(0);

  // Re-memoize chat session if user changes OR key version increments
  const chatSession = useMemo(() => {
    // We pass the current messages to ensure the new key session has full context
    return createChatSession(messages.length > 0 ? messages : initialMessages);
  }, [userEmail, keyVersion]);

  // Reliable persistence
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (userEmail) {
      localStorage.setItem(`ishaa_messages_${userEmail}`, JSON.stringify(messages));
    }
  }, [messages, userEmail]);

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  // Greeting logic
  useEffect(() => {
    if (initialMessages.length === 0 && messages.length === 0) {
      const greetings = [
        `Hey ${user.nickname}! Kemon acho?`,
        `Oi ${user.nickname}, ki obostha tomar?`,
        `Hello ${user.nickname}! Ajker din kemon gelo?`,
        `Ki korteso ${user.nickname}?`
      ];
      const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
      setTimeout(() => addAIMessage(randomGreeting), 1500);
    }
  }, [user.nickname, initialMessages.length]);

  const addAIMessage = (text?: string, type: 'text' | 'voice' = 'text', replyToId?: string) => {
    const aiMsg: Message = {
      id: 'ai_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      text: type === 'text' ? text : undefined,
      voice: type === 'voice' ? 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' : undefined,
      type: type,
      sender: 'ai',
      timestamp: new Date(),
      replyToId: replyToId
    };
    setMessages(prev => [...prev, aiMsg]);
    
    if (notificationSettings.enabled && notificationSettings.soundEnabled) {
      const soundUrls: Record<string, string> = {
        'default': 'https://www.soundjay.com/buttons/sounds/button-3.mp3',
        'chime': 'https://www.soundjay.com/buttons/sounds/button-09.mp3',
        'bubble': 'https://www.soundjay.com/buttons/sounds/button-10.mp3',
        'premium': 'https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3'
      };
      const audio = new Audio(soundUrls[notificationSettings.alertSound] || soundUrls.premium);
      audio.play().catch(() => {});
    }
  };

  const processResponse = (responseText: string, originalUserMsgId?: string) => {
    if (responseText.startsWith("ERROR_429:")) {
      addAIMessage(responseText.replace("ERROR_429: ", ""), 'text', originalUserMsgId);
      return;
    }

    const actionMatch = responseText.match(/\[ACTION:(.*?)\]/);
    if (actionMatch) {
      const parts = actionMatch[1].split('|').map(p => p.trim());
      const type = parts[0];
      const data: Record<string, string> = {};
      parts.slice(1).forEach(p => {
        const [key, val] = p.split('=');
        if (key && val) data[key.trim()] = val.trim().replace(/^"(.*)"$/, '$1');
      });

      if (data.message) addAIMessage(data.message, 'text', originalUserMsgId);
      
      if (type === 'CALL') setTimeout(() => setIsIncomingCall(true), 1500);
      else if (type === 'VOICE') {
        setIsTyping(true);
        setCharacter(prev => ({ ...prev, status: 'Typing...' }));
        setTimeout(() => {
          setIsTyping(false);
          setCharacter(prev => ({ ...prev, status: 'Online' }));
          addAIMessage(undefined, "voice", originalUserMsgId);
        }, 3000);
      } else if (type === 'DELAY_MESSAGE') {
        const delaySeconds = parseDelayToSeconds(data.delay || "1m");
        const followUp = data.followUp || "I'm back! 💛";
        setTimeout(() => {
          setIsTyping(true);
          setCharacter(prev => ({ ...prev, status: 'Typing...' }));
          setTimeout(() => {
            setIsTyping(false);
            setCharacter(prev => ({ ...prev, status: 'Online' }));
            addAIMessage(followUp, 'text', originalUserMsgId);
          }, 2500);
        }, delaySeconds * 1000);
      }
    } else {
      addAIMessage(responseText, 'text', originalUserMsgId);
    }
  };

  const handleSendMessage = useCallback(async (text: string, image?: string, voice?: string, replyToId?: string) => {
    const userMsgId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    const userMsg: Message = {
      id: userMsgId,
      text, image, voice,
      type: voice ? 'voice' : (image ? 'image' : 'text'),
      sender: 'user',
      timestamp: new Date(),
      replyToId: replyToId
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);
    setCharacter(prev => ({ ...prev, status: 'Typing...' }));

    let prompt = text || (voice ? "[User sent audio]" : (image ? "[User sent image]" : ""));
    
    if (replyToId) {
      const repliedMsg = messages.find(m => m.id === replyToId);
      if (repliedMsg) {
        prompt = `[IN REPLY TO ME]: "${repliedMsg.text || 'Media'}" -> ${prompt}`;
      }
    }

    try {
      const aiResponseText = await getBanglishResponse(chatSession, prompt);
      setIsTyping(false);
      setCharacter(prev => ({ ...prev, status: 'Online' }));
      processResponse(aiResponseText, userMsgId);
    } catch (err) {
      setIsTyping(false);
      setCharacter(prev => ({ ...prev, status: 'Online' }));
      addAIMessage("Net e problem korche... 😔", 'text', userMsgId);
    }
  }, [chatSession, messages]);

  const handleKeyChanged = () => {
    setKeyVersion(v => v + 1);
  };

  const handleAddReaction = (messageId: string, emoji: string) => {
    setMessages(prev => prev.map(m => {
      if (m.id === messageId) {
        const reactions = { ...(m.reactions || {}) };
        reactions[emoji] = (reactions[emoji] || 0) + 1;
        return { ...m, reactions };
      }
      return m;
    }));
  };

  const handleUpdateCharacter = (name: string, avatar: string) => {
    setCharacter(prev => ({ ...prev, name, avatar }));
  };

  const handleEndCall = (dur?: string, status: 'answered' | 'declined' | 'missed' = 'answered') => {
    setIsCalling(false);
    setMessages(prev => [...prev, {
      id: 'call_' + Date.now(),
      type: 'call',
      sender: 'user',
      timestamp: new Date(),
      callStatus: status,
      callDuration: dur && (dur !== 'Connecting...' && dur !== 'Ringing...') ? dur : undefined,
    }]);
  };

  return (
    <div className={`flex-1 flex flex-col h-full relative overflow-hidden theme-transition ${
      theme === 'darker' ? 'bg-black' : (theme === 'dark' ? 'bg-[#0b141a]' : 'bg-[#efeae2]')
    }`}>
      <ChatHeader 
        character={character} 
        onBack={onLogout} 
        onEditProfile={() => setIsEditingProfile(true)} 
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenWallpaper={() => setIsWallpaperOpen(true)}
        theme={theme}
        onThemeToggle={(t) => setTheme(t)}
        onStartCall={() => setIsCalling(true)}
        onSimulateIncomingCall={() => setIsIncomingCall(true)}
      />
      <MessageList 
        messages={messages} 
        isTyping={isTyping} 
        onReply={(m) => setReplyingTo(m)}
        onAddReaction={handleAddReaction}
        theme={theme}
        userAvatar={user.avatar}
        characterAvatar={character.avatar}
        wallpaper={wallpaper}
      />
      <MessageInput 
        onSendMessage={handleSendMessage} 
        theme={theme} 
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
      />

      {isEditingProfile && (
        <EditProfileModal 
          character={character}
          onClose={() => setIsEditingProfile(false)}
          onSave={handleUpdateCharacter}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal 
          theme={theme}
          settings={notificationSettings}
          onClose={() => setIsSettingsOpen(false)}
          onUpdateSettings={setNotificationSettings}
          onKeyChange={handleKeyChanged}
        />
      )}

      {isWallpaperOpen && (
        <WallpaperModal
          theme={theme}
          currentWallpaper={wallpaper}
          onClose={() => setIsWallpaperOpen(false)}
          onSelect={(wp) => { setWallpaper(wp); setIsWallpaperOpen(false); }}
        />
      )}

      {isIncomingCall && (
        <IncomingCallOverlay 
          character={character}
          theme={theme}
          onAccept={() => { setIsIncomingCall(false); setIsCalling(true); }}
          onDecline={() => setIsIncomingCall(false)}
        />
      )}

      {isCalling && (
        <CallingOverlay 
          character={character} 
          theme={theme} 
          onEndCall={(dur) => handleEndCall(dur, dur && (dur !== 'Connecting...' && dur !== 'Ringing...') ? 'answered' : 'declined')} 
        />
      )}
    </div>
  );
};

export default ChatWindow;
