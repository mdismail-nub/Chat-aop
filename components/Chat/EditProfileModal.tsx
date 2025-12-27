
import React, { useState, useRef } from 'react';
import { X, Check, Upload, Image as ImageIcon } from 'lucide-react';
import { Character } from '../../types';

interface EditProfileModalProps {
  character: Character;
  onClose: () => void;
  onSave: (name: string, avatar: string) => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ character, onClose, onSave }) => {
  const [name, setName] = useState(character.name);
  const [avatar, setAvatar] = useState(character.avatar);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(name, avatar);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-in">
        <div className="bg-[#075E54] text-white p-4 flex justify-between items-center">
          <h3 className="font-semibold">Edit Companion Profile</h3>
          <button onClick={onClose} className="hover:bg-white/10 p-1 rounded-full transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="flex flex-col items-center space-y-3">
            <div 
              className="relative group cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <img 
                src={avatar} 
                alt="AI Avatar Preview" 
                className="w-24 h-24 rounded-full object-cover border-4 border-gray-100 shadow-md"
              />
              <div className="absolute inset-0 bg-black/30 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition">
                <Upload className="text-white w-6 h-6" />
                <span className="text-[10px] text-white font-medium">Upload</span>
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange} 
            />
            <p className="text-xs text-gray-500">Tap to change profile picture</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase ml-1">Companion Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition"
                placeholder="Name"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500 uppercase ml-1">Or Avatar URL</label>
              <input
                type="text"
                value={avatar.startsWith('data:') ? '' : avatar}
                onChange={(e) => setAvatar(e.target.value)}
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition text-sm"
                placeholder="https://..."
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#00a884] hover:bg-[#008f72] text-white font-semibold py-3 rounded-xl shadow-lg transition active:scale-95 flex items-center justify-center space-x-2"
          >
            <Check className="w-5 h-5" />
            <span>Save Changes</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
