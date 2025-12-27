
import React, { useState, useEffect } from 'react';
import Login from './components/Auth/Login';
import ProfileSetup from './components/Profile/ProfileSetup';
import ChatWindow from './components/Chat/ChatWindow';
import { View, UserProfile, Message } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<View>('LOGIN');
  const [email, setEmail] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [persistedMessages, setPersistedMessages] = useState<Message[]>([]);

  const handleLoginSuccess = (loginEmail?: string) => {
    const activeEmail = loginEmail || 'guest';
    setEmail(activeEmail);
    
    // Check for existing profile - using ishaa_ prefix now
    const savedProfile = localStorage.getItem(`ishaa_profile_${activeEmail}`);
    if (savedProfile) {
      const parsedProfile = JSON.parse(savedProfile);
      setUser(parsedProfile);
      
      // Load messages
      const savedMessages = localStorage.getItem(`ishaa_messages_${activeEmail}`);
      if (savedMessages) {
        const parsedMessages = JSON.parse(savedMessages).map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        setPersistedMessages(parsedMessages);
      }
      
      setView('CHAT');
    } else {
      setView('PROFILE');
    }
  };

  const handleProfileComplete = (profile: UserProfile) => {
    setUser(profile);
    const activeEmail = email || 'guest';
    localStorage.setItem(`ishaa_profile_${activeEmail}`, JSON.stringify(profile));
    setView('CHAT');
  };

  const handleLogout = () => {
    setUser(null);
    setEmail(null);
    setPersistedMessages([]);
    setView('LOGIN');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 overflow-hidden">
      <div className="w-full max-w-md h-screen md:h-[90vh] md:max-h-[800px] bg-white md:rounded-xl md:shadow-2xl overflow-hidden flex flex-col">
        {view === 'LOGIN' && <Login onLogin={handleLoginSuccess} />}
        {view === 'PROFILE' && <ProfileSetup onComplete={handleProfileComplete} />}
        {view === 'CHAT' && user && (
          <ChatWindow 
            user={user} 
            onLogout={handleLogout} 
            userEmail={email || 'guest'}
            initialMessages={persistedMessages}
          />
        )}
      </div>
    </div>
  );
};

export default App;
