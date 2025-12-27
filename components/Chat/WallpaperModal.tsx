
import React, { useRef } from 'react';
import { X, Upload, Check, Image as ImageIcon } from 'lucide-react';
import { Theme } from '../../types';
import { WALLPAPERS } from '../../constants';

interface WallpaperModalProps {
  theme: Theme;
  currentWallpaper: string;
  onClose: () => void;
  onSelect: (wallpaper: string) => void;
}

const WallpaperModal: React.FC<WallpaperModalProps> = ({ theme, currentWallpaper, onClose, onSelect }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onSelect(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[130] p-4 animate-fade-in">
      <div className={`rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-in theme-transition ${
        theme === 'light' ? 'bg-white' : (theme === 'dark' ? 'bg-[#233138]' : 'bg-[#111b21]')
      }`}>
        <div className={`p-4 flex justify-between items-center ${theme === 'light' ? 'bg-[#075E54] text-white' : 'bg-[#202c33] text-[#e9edef]'}`}>
          <h3 className="font-semibold text-lg">Chat Wallpaper</h3>
          <button onClick={onClose} className="hover:bg-white/10 p-1 rounded-full transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className={`w-full flex items-center justify-center space-x-3 p-4 border-2 border-dashed rounded-xl transition hover:border-[#00a884] hover:bg-green-500/5 ${
              theme === 'light' ? 'border-gray-200 text-gray-700' : 'border-white/10 text-[#e9edef]'
            }`}
          >
            <Upload className="w-5 h-5 text-[#00a884]" />
            <span className="font-medium">Upload custom photo</span>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileChange} 
          />

          <div className="space-y-3">
            <label className={`text-xs font-bold uppercase tracking-widest ${theme === 'light' ? 'text-gray-500' : 'text-[#8696a0]'}`}>
              Solid Colors
            </label>
            <div className="grid grid-cols-4 gap-3">
              {WALLPAPERS.map((wp) => (
                <button
                  key={wp.id}
                  onClick={() => onSelect(wp.color)}
                  className={`relative aspect-square rounded-lg border-2 transition hover:scale-105 active:scale-95 ${
                    currentWallpaper === wp.color ? 'border-[#00a884]' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: wp.color === 'transparent' ? '#efeae2' : wp.color }}
                  title={wp.label}
                >
                  {currentWallpaper === wp.color && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/10 rounded-lg">
                      <Check className="w-6 h-6 text-white drop-shadow-md" />
                    </div>
                  )}
                  {wp.id === 'default' && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-40">
                      <ImageIcon className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-[#00a884] hover:bg-[#008f72] text-white font-semibold py-3 rounded-xl shadow-lg transition active:scale-95"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default WallpaperModal;
