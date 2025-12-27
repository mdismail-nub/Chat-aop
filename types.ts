
export type View = 'LOGIN' | 'PROFILE' | 'CHAT';
export type Theme = 'light' | 'dark' | 'darker';
export type MessageType = 'text' | 'image' | 'call' | 'voice';

export interface UserProfile {
  name: string;
  nickname: string;
  avatar: string;
  wallpaper?: string;
}

export interface NotificationSettings {
  enabled: boolean;
  soundEnabled: boolean;
  alertSound: string;
}

export interface Message {
  id: string;
  type?: MessageType;
  text?: string;
  image?: string;
  voice?: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  reactions?: Record<string, number>; // emoji -> count
  replyToId?: string;
  callStatus?: 'missed' | 'answered' | 'declined';
  callDuration?: string;
}

export interface Character {
  id: string;
  name: string;
  role: string;
  avatar: string;
  status: 'Online' | 'Offline' | 'Typing...';
}
