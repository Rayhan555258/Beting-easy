
import React, { useState, useRef, useEffect } from 'react';
import { gemini } from '../services/geminiService';
import { Message } from '../types';

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'আসসালামু আলাইকুম! আমি গোলবেট AI টিচার। ফুটবল বা বেটিং স্ট্র্যাটেজি নিয়ে যেকোনো কিছু জানতে আমাকে প্রশ্ন করুন।' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const responseText = await gemini.chat(input, messages);
    const modelMsg: Message = { role: 'model', text: responseText || "দুঃখিত, আমি বুঝতে পারিনি।" };
    
    setMessages(prev => [...prev, modelMsg]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-32 right-6 z-50">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white w-16 h-16 rounded-[1.8rem] shadow-[0_15px_40px_rgba(16,185,129,0.4)] flex items-center justify-center transition-all scale-100 hover:scale-110 active:scale-95 border border-emerald-400/20"
        >
          <div className="relative">
             <i className="fas fa-robot text-2xl"></i>
             <span className="absolute -top-3 -right-3 w-4 h-4 bg-red-500 border-2 border-slate-950 rounded-full animate-pulse"></span>
          </div>
        </button>
      )}

      {isOpen && (
        <div className="bg-slate-900 border border-slate-700 w-[320px] sm:w-[380px] h-[580px] rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-8">
          {/* Header */}
          <div className="bg-emerald-700 p-7 flex justify-between items-center text-white shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shadow-inner border border-white/10">
                <i className="fas fa-graduation-cap text-xl"></i>
              </div>
              <div>
                <p className="font-black text-[10px] uppercase tracking-[0.2em] leading-none mb-1">AI Strategy Tutor</p>
                <p className="text-[9px] opacity-70 font-bold uppercase tracking-widest">Expert Online</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="w-10 h-10 rounded-full bg-black/10 flex items-center justify-center hover:bg-black/20 transition-all border border-white/5">
              <i className="fas fa-times text-sm"></i>
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-5 no-scrollbar bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-slate-900 to-slate-950">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-5 rounded-[2rem] text-xs font-medium leading-relaxed shadow-lg ${
                  msg.role === 'user' 
                    ? 'bg-emerald-600 text-white rounded-tr-none' 
                    : 'bg-slate-800/80 text-slate-200 rounded-tl-none border border-slate-700'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-800/80 p-5 rounded-[2rem] rounded-tl-none border border-slate-700">
                  <div className="flex gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-5 border-t border-slate-800 bg-slate-900 flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about strategy tips..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-xs font-medium focus:outline-none focus:border-emerald-500/50 text-white placeholder:text-slate-700 transition-all"
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-[0_8px_20px_rgba(16,185,129,0.3)] transition-all active:scale-95"
            >
              <i className="fas fa-paper-plane text-sm"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
