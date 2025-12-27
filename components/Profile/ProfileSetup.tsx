
import React, { useState, useRef } from 'react';
import { Camera, Check, Upload } from 'lucide-react';
import { AVATARS } from '../../constants';
import { UserProfile } from '../../types';

interface ProfileSetupProps {
  onComplete: (profile: UserProfile) => void;
}

const ProfileSetup: React.FC<ProfileSetupProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !nickname) return;
    onComplete({ name, nickname, avatar: selectedAvatar });
  };

  return (
    <div className="flex-1 flex flex-col p-8 space-y-8 bg-white overflow-y-auto custom-scrollbar">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-gray-800">Profile Setup</h2>
        <p className="text-gray-500">Apnar profile ekti chobi din</p>
      </div>

      <div className="flex flex-col items-center space-y-4">
        <div 
          className="relative group cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <img
            src={selectedAvatar}
            alt="Selected Avatar"
            className="w-32 h-32 rounded-full border-4 border-green-500 object-cover shadow-lg"
          />
          <div className="absolute bottom-0 right-0 bg-green-500 p-2 rounded-full text-white shadow-md hover:scale-110 transition">
            <Camera className="w-5 h-5" />
          </div>
          <div className="absolute inset-0 bg-black/20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
             <Upload className="text-white w-8 h-8" />
          </div>
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange} 
        />

        <div className="flex flex-wrap justify-center gap-3 mt-4">
          {AVATARS.map((url) => (
            <button
              key={url}
              onClick={() => setSelectedAvatar(url)}
              className={`relative rounded-full overflow-hidden w-12 h-12 border-2 transition ${
                selectedAvatar === url ? 'border-green-500 scale-110' : 'border-transparent'
              }`}
            >
              <img src={url} alt="Avatar option" className="w-full h-full object-cover" />
              {selectedAvatar === url && (
                <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                  <Check className="w-6 h-6 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 ml-1">Full Name</label>
          <input
            type="text"
            required
            placeholder="E.g. Tanvir Ahmed"
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 ml-1">Nickname (Ishaa will use this!)</label>
          <input
            type="text"
            required
            placeholder="E.g. Tanu"
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={!name || !nickname}
          className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white font-semibold py-3 rounded-lg shadow-lg active:scale-95 transition"
        >
          Done
        </button>
      </form>
    </div>
  );
};

export default ProfileSetup;
