
import React, { useState, useRef, useEffect } from 'react';
import { Send, Smile, Paperclip, Mic, X, Camera, Trash2 } from 'lucide-react';
import { Theme, Message } from '../../types';

interface MessageInputProps {
  onSendMessage: (text: string, image?: string, voice?: string, replyToId?: string) => void;
  theme: Theme;
  replyingTo: Message | null;
  onCancelReply: () => void;
}

const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage, theme, replyingTo, onCancelReply }) => {
  const [text, setText] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = window.setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setRecordingTime(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const handleSend = () => {
    if (text.trim() || previewImage) {
      onSendMessage(text.trim(), previewImage || undefined, undefined, replyingTo?.id);
      setText('');
      setPreviewImage(null);
      onCancelReply();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result) {
            onSendMessage('', undefined, reader.result as string, replyingTo?.id);
            onCancelReply();
          }
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Microphone access is required for voice messages.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
    }
  };

  const cancelRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.onstop = null; // Prevent the onstop handler from sending the message
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
      mediaRecorder.stream.getTracks().forEach((track) => track.stop());
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`flex flex-col border-t theme-transition relative ${
      theme === 'darker' ? 'bg-black border-white/5' : (theme === 'dark' ? 'bg-[#0b141a] border-[#202c33]' : 'bg-[#efeae2] border-gray-200')
    }`}>
      {/* Reply Preview Box */}
      {replyingTo && (
        <div className={`px-4 py-2 border-l-4 border-[#00a884] animate-scale-in flex items-center justify-between ${theme === 'light' ? 'bg-gray-100' : 'bg-[#182229]'}`}>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-[#00a884] uppercase">{replyingTo.sender === 'user' ? 'You' : 'Ishaa'}</div>
            <div className={`text-sm truncate opacity-70 ${theme === 'light' ? 'text-gray-600' : 'text-[#8696a0]'}`}>
              {replyingTo.text || (replyingTo.image ? 'Photo' : (replyingTo.voice ? 'Voice' : 'Message'))}
            </div>
          </div>
          <button onClick={onCancelReply} className="p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-full">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      )}

      {previewImage && !isRecording && (
        <div className={`p-3 flex items-center space-x-4 animate-scale-in ${theme === 'light' ? 'bg-gray-100' : 'bg-[#182229]'}`}>
          <div className="relative">
            <img src={previewImage} alt="Preview" className="w-16 h-16 rounded-lg object-cover border border-white/10 shadow-sm" />
            <button 
              onClick={() => setPreviewImage(null)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <div className={`text-xs font-medium ${theme === 'light' ? 'text-gray-500' : 'text-[#8696a0]'}`}>Ready to send...</div>
        </div>
      )}

      <div className={`p-2 flex items-center space-x-2 h-16`}>
        <div className={`flex-1 flex items-center rounded-full px-4 py-1 shadow-sm theme-transition h-12 ${
          theme === 'light' ? 'bg-white' : (theme === 'dark' ? 'bg-[#2a3942]' : 'bg-[#111b21]')
        }`}>
          {isRecording ? (
            <div className="flex items-center w-full space-x-4 px-1">
              <div className="flex items-center space-x-3 flex-1">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                <span className={`text-base font-medium tabular-nums ${theme === 'light' ? 'text-gray-700' : 'text-[#e9edef]'}`}>
                  {formatTime(recordingTime)}
                </span>
                <span className={`text-sm ml-4 ${theme === 'light' ? 'text-gray-400' : 'text-[#8696a0]'} hidden xs:block animate-pulse`}>
                  Slide to cancel...
                </span>
              </div>
              <button 
                onClick={cancelRecording} 
                className={`p-2 rounded-full transition-colors ${theme === 'light' ? 'text-gray-400 hover:text-red-500' : 'text-[#8696a0] hover:text-red-400'}`}
                title="Cancel recording"
              >
                <Trash2 className="w-6 h-6" />
              </button>
            </div>
          ) : (
            <>
              <Smile className={`w-6 h-6 cursor-pointer hover:scale-110 transition shrink-0 ${theme === 'light' ? 'text-gray-500' : 'text-[#8696a0]'}`} />
              
              <input
                type="text"
                placeholder="Message"
                className={`flex-1 mx-3 focus:outline-none text-[16px] bg-transparent ${theme === 'light' ? 'text-gray-800 placeholder-gray-500' : 'text-[#e9edef] placeholder-[#8696a0]'}`}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyPress={handleKeyPress}
              />

              <div className="flex items-center space-x-3 pr-1 shrink-0">
                <button onClick={() => fileInputRef.current?.click()} className="hover:scale-110 transition">
                  <Paperclip className={`w-5 h-5 rotate-45 ${theme === 'light' ? 'text-gray-500' : 'text-[#8696a0]'}`} />
                </button>
                <Camera 
                  className={`w-5 h-5 cursor-pointer hover:scale-110 transition ${theme === 'light' ? 'text-gray-500' : 'text-[#8696a0]'}`} 
                  onClick={() => fileInputRef.current?.click()}
                />
              </div>
            </>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileChange} 
          />
        </div>

        <button
          onClick={isRecording ? stopRecording : ((text.trim() || previewImage) ? handleSend : startRecording)}
          className={`bg-[#00a884] p-3 rounded-full text-white shadow-md active:scale-90 transition hover:bg-[#008f72] h-12 w-12 flex items-center justify-center shrink-0`}
        >
          {isRecording ? (
            <Send className="w-6 h-6 ml-0.5" />
          ) : (text.trim() || previewImage) ? (
            <Send className="w-5 h-5 ml-1" />
          ) : (
            <Mic className="w-6 h-6" />
          )}
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
