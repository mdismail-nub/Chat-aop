
import React from 'react';
import { X, Bell, BellOff, Volume2, VolumeX, Check, Key, ExternalLink } from 'lucide-react';
import { Theme, NotificationSettings } from '../../types';

interface SettingsModalProps {
  theme: Theme;
  settings: NotificationSettings;
  onClose: () => void;
  onUpdateSettings: (settings: NotificationSettings) => void;
  onKeyChange?: () => void;
}

const SOUND_OPTIONS = [
  { id: 'premium', label: 'Premium Bell', url: 'https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3' },
  { id: 'default', label: 'Classic Pop', url: 'https://www.soundjay.com/buttons/sounds/button-3.mp3' },
  { id: 'chime', label: 'Soft Chime', url: 'https://www.soundjay.com/buttons/sounds/button-09.mp3' },
  { id: 'bubble', label: 'Bubble Pop', url: 'https://www.soundjay.com/buttons/sounds/button-10.mp3' },
];

export default function SettingsModal({ theme, settings, onClose, onUpdateSettings, onKeyChange }: SettingsModalProps) {
  const toggleNotifications = () => {
    onUpdateSettings({ ...settings, enabled: !settings.enabled });
  };

  const toggleSound = () => {
    onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled });
  };

  const selectSound = (soundId: string) => {
    const sound = SOUND_OPTIONS.find(s => s.id === soundId);
    if (sound) {
      const audio = new Audio(sound.url);
      audio.play().catch(() => {});
    }
    onUpdateSettings({ ...settings, alertSound: soundId });
  };

  const handleChangeKey = async () => {
    try {
      // Access the globally injected aistudio object to allow user to pick their project/key
      if ((window as any).aistudio) {
        await (window as any).aistudio.openSelectKey();
        
        // Notify the parent (ChatWindow) to refresh the Gemini chat session with the new key
        if (onKeyChange) onKeyChange();
        
        onClose();
      } else {
        console.error("AI Studio key selector not available in this environment.");
      }
    } catch (err) {
      console.error("Failed to open key selector", err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[120] p-4 animate-fade-in">
      <div className={`rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-in theme-transition ${
        theme === 'light' ? 'bg-white' : (theme === 'dark' ? 'bg-[#233138]' : 'bg-[#111b21]')
      }`}>
        <div className={`p-4 flex justify-between items-center ${theme === 'light' ? 'bg-[#008069] text-white' : 'bg-[#202c33] text-[#e9edef]'}`}>
          <h3 className="font-semibold">Settings</h3>
          <button onClick={onClose} className="hover:bg-white/10 p-1 rounded-full transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          {/* API Key Section */}
          <section className="space-y-3 pb-4 border-b border-gray-100 dark:border-white/5">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">API & Quota</label>
            <div className={`p-3 rounded-xl border ${theme === 'light' ? 'bg-yellow-50 border-yellow-100' : 'bg-yellow-500/5 border-yellow-500/20'}`}>
              <p className={`text-xs mb-3 ${theme === 'light' ? 'text-yellow-800' : 'text-yellow-200/70'}`}>
                Reached your free limit? Click below to select a different Google Cloud project to use a fresh free key.
              </p>
              <button 
                onClick={handleChangeKey}
                className="w-full flex items-center justify-center space-x-2 bg-white dark:bg-[#2a3942] border border-gray-200 dark:border-white/10 py-2.5 rounded-lg text-sm font-semibold hover:shadow-md transition active:scale-95 text-[#00a884]"
              >
                <Key className="w-4 h-4" />
                <span>Switch API Key / Project</span>
              </button>
              <a 
                href="https://ai.google.dev/gemini-api/docs/billing" 
                target="_blank" 
                rel="noopener noreferrer"
                className="mt-3 flex items-center justify-center space-x-1 text-[10px] text-blue-500 hover:underline"
              >
                <span>Billing Documentation</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${theme === 'light' ? 'bg-green-100 text-[#00a884]' : 'bg-green-500/10 text-[#00a884]'}`}>
                  {settings.enabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className={`text-sm font-semibold ${theme === 'light' ? 'text-gray-800' : 'text-[#e9edef]'}`}>Notifications</h4>
                  <p className="text-xs text-gray-500">Enable message alerts</p>
                </div>
              </div>
              <button 
                onClick={toggleNotifications}
                className={`w-12 h-6 rounded-full transition-colors relative ${settings.enabled ? 'bg-[#00a884]' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.enabled ? 'right-1' : 'left-1'}`} />
              </button>
            </div>

            <div className={`flex items-center justify-between ${!settings.enabled && 'opacity-50 pointer-events-none'}`}>
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${theme === 'light' ? 'bg-blue-100 text-blue-500' : 'bg-blue-500/10 text-blue-400'}`}>
                  {settings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className={`text-sm font-semibold ${theme === 'light' ? 'text-gray-800' : 'text-[#e9edef]'}`}>Sound</h4>
                  <p className="text-xs text-gray-500">Play sound for new messages</p>
                </div>
              </div>
              <button 
                onClick={toggleSound}
                className={`w-12 h-6 rounded-full transition-colors relative ${settings.soundEnabled ? 'bg-[#00a884]' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.soundEnabled ? 'right-1' : 'left-1'}`} />
              </button>
            </div>
          </section>

          {settings.enabled && settings.soundEnabled && (
            <section className="space-y-3 animate-fade-in">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Alert Sound</label>
              <div className="space-y-1">
                {SOUND_OPTIONS.map((sound) => (
                  <button
                    key={sound.id}
                    onClick={() => selectSound(sound.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors ${
                      settings.alertSound === sound.id 
                        ? (theme === 'light' ? 'bg-green-50 text-[#00a884]' : 'bg-green-500/10 text-[#00a884]') 
                        : (theme === 'light' ? 'hover:bg-gray-50 text-gray-700' : 'hover:bg-white/5 text-[#8696a0]')
                    }`}
                  >
                    <span className="text-sm font-medium">{sound.label}</span>
                    {settings.alertSound === sound.id && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            </section>
          )}

          <button
            onClick={onClose}
            className="w-full bg-[#00a884] hover:bg-[#008f72] text-white font-semibold py-3 rounded-xl shadow-lg transition active:scale-95"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
