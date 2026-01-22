
import React, { useState } from 'react';
import { UserProfile } from '../types';

interface AuthFormProps {
  onAuthSuccess: (user: UserProfile) => void;
}

const AuthForm: React.FC<AuthFormProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const usersJson = localStorage.getItem('goalbet_registered_users');
    const registeredUsers: UserProfile[] = usersJson ? JSON.parse(usersJson) : [];

    if (isLogin) {
      const foundUser = registeredUsers.find(u => u.email === email && u.password === password);
      if (foundUser) {
        onAuthSuccess({ ...foundUser, isLoggedIn: true });
      } else {
        setError('Invalid email or password.');
      }
    } else {
      if (registeredUsers.some(u => u.email === email)) {
        setError('Email already registered.');
        return;
      }
      const newUser: UserProfile = {
        name,
        email,
        password,
        phone: '01XXXXXXXXX',
        balance: 1000, // Starting bonus
        usdtBalance: 0,
        currency: 'BDT',
        isLoggedIn: true
      };
      const updatedUsers = [...registeredUsers, newUser];
      localStorage.setItem('goalbet_registered_users', JSON.stringify(updatedUsers));
      onAuthSuccess(newUser);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-[#111827] border border-white/5 rounded-[2.5rem] p-8 shadow-2xl animate-in fade-in zoom-in-95">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">
          {isLogin ? 'Login to ' : 'Register for '} <span className="text-emerald-500">1XGOAL</span>
        </h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-2">
          {isLogin ? 'Access your betting terminal' : 'Create your pro account today'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-500 font-black uppercase px-2">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-white/5 p-4 rounded-xl text-xs font-bold focus:border-emerald-500 outline-none text-white"
              placeholder="John Doe"
            />
          </div>
        )}
        <div className="space-y-1.5">
          <label className="text-[10px] text-slate-500 font-black uppercase px-2">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-slate-950 border border-white/5 p-4 rounded-xl text-xs font-bold focus:border-emerald-500 outline-none text-white"
            placeholder="user@example.com"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] text-slate-500 font-black uppercase px-2">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-slate-950 border border-white/5 p-4 rounded-xl text-xs font-bold focus:border-emerald-500 outline-none text-white"
            placeholder="••••••••"
          />
        </div>

        {error && <p className="text-red-500 text-[9px] font-black uppercase text-center px-2">{error}</p>}

        <button
          type="submit"
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-black uppercase text-xs tracking-widest shadow-xl transition-all text-white mt-4"
        >
          {isLogin ? 'Enter Terminal' : 'Join Now'}
        </button>
      </form>

      <div className="mt-8 text-center">
        <button
          onClick={() => setIsLogin(!isLogin)}
          className="text-[10px] text-slate-500 hover:text-emerald-400 font-black uppercase tracking-widest transition-colors"
        >
          {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
        </button>
      </div>
    </div>
  );
};

export default AuthForm;
