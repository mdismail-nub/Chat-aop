
import React, { useState } from 'react';
import { Mail, Lock, LogIn, UserCircle } from 'lucide-react';

interface LoginProps {
  onLogin: (email?: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email.trim().toLowerCase());
  };

  return (
    <div className="flex-1 flex flex-col p-8 justify-center items-center space-y-8 bg-white">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-green-600">Ishaa</h1>
        <p className="text-gray-500">Kotha bolar jonno login korun</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-4">
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="email"
            placeholder="Email Address"
            className="w-full pl-11 pr-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="password"
            placeholder="Password"
            className="w-full pl-11 pr-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={!email || !password}
          className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white font-semibold py-3 rounded-lg flex items-center justify-center space-x-2 transition shadow-lg active:scale-95"
        >
          <LogIn className="w-5 h-5" />
          <span>Login</span>
        </button>
      </form>

      <div className="w-full flex items-center space-x-2">
        <div className="flex-1 h-px bg-gray-200"></div>
        <span className="text-gray-400 text-sm">OR</span>
        <div className="flex-1 h-px bg-gray-200"></div>
      </div>

      <button
        onClick={() => onLogin()}
        className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 rounded-lg flex items-center justify-center space-x-2 transition active:scale-95"
      >
        <UserCircle className="w-5 h-5" />
        <span>Continue as Guest</span>
      </button>

      <p className="text-xs text-center text-gray-400">
        By continuing, you agree to our Terms of Service and Privacy Policy.
      </p>
    </div>
  );
};

export default Login;
