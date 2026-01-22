
import React, { useState, useEffect } from 'react';
import { Match } from '../types';

interface BettingModalProps {
  match: Match;
  selection: string;
  oddsOverride?: number;
  onClose: () => void;
  onPlaceBet: (amount: number) => void;
  balance: number;
}

const BettingModal: React.FC<BettingModalProps> = ({ match, selection, oddsOverride, onClose, onPlaceBet, balance }) => {
  const [amount, setAmount] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [oddsFlash, setOddsFlash] = useState(false);
  
  const oddsValue = oddsOverride || 1.00;
  const estimatedReturn = amount ? (parseFloat(amount) * oddsValue).toFixed(2) : '0.00';

  // Trigger animation when odds change
  useEffect(() => {
    setOddsFlash(true);
    const timer = setTimeout(() => setOddsFlash(false), 1000);
    return () => clearTimeout(timer);
  }, [oddsValue]);

  useEffect(() => {
    if (!amount) {
      setError(null);
      return;
    }
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      setError('Invalid stake amount');
    } else if (val > balance) {
      setError(`Insufficient funds: Limit is ৳${balance.toLocaleString()}`);
    } else {
      setError(null);
    }
  }, [amount, balance]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const betAmount = parseFloat(amount);
    if (isNaN(betAmount) || betAmount <= 0 || betAmount > balance) return;

    setIsProcessing(true);
    // Simulate terminal processing delay
    await new Promise(resolve => setTimeout(resolve, 800));
    onPlaceBet(betAmount);
    setIsProcessing(false);
    onClose();
  };

  const isInvalid = !!error || !amount || parseFloat(amount) <= 0 || isProcessing;

  const quickStakes = [200, 500, 2000, 5000];

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/90 backdrop-blur-xl transition-all duration-300">
      <div 
        className="bg-[#0f172a] border-t sm:border border-white/10 w-full max-w-lg rounded-t-[3rem] sm:rounded-[3rem] shadow-[0_-20px_60px_rgba(0,0,0,0.8)] overflow-hidden animate-in slide-in-from-bottom-20 duration-500 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        {/* PREMIUM HEADER */}
        <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-500 px-10 py-6 flex justify-between items-center text-white relative">
           <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10 shadow-inner">
                 <i className="fas fa-receipt text-sm"></i>
              </div>
              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.3em]">Bet Slip Terminal</h3>
                <p className="text-[8px] font-black uppercase opacity-60 tracking-widest mt-0.5">Secure Transaction v4.2</p>
              </div>
           </div>
           <button 
            onClick={onClose} 
            className="w-10 h-10 rounded-full bg-black/10 flex items-center justify-center hover:bg-black/30 transition-all border border-white/5 active:scale-90"
           >
              <i className="fas fa-times text-xs"></i>
           </button>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-10">
          {/* SELECTION PREVIEW */}
          <div className="bg-slate-950 p-6 rounded-[2rem] border border-white/5 relative group overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
             <div className="flex justify-between items-center mb-5 relative z-10">
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/10">{match.league}</span>
                <div className="flex items-center gap-2">
                   <span className="text-[9px] text-slate-500 font-black uppercase">Rate</span>
                   <span className={`text-lg font-black italic tracking-tighter transition-all duration-500 ${oddsFlash ? 'text-emerald-400 scale-110 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'text-white scale-100'}`}>
                      @{oddsValue.toFixed(2)}
                   </span>
                </div>
             </div>
             <div className="relative z-10">
                <p className="text-[11px] font-bold text-slate-500 mb-1.5 uppercase tracking-wide">{match.teamA} <span className="text-slate-700 mx-1">vs</span> {match.teamB}</p>
                <p className="text-xl font-black text-white uppercase tracking-tight group-hover:text-emerald-400 transition-colors">{selection}</p>
             </div>
          </div>

          {/* STAKE INTERFACE */}
          <div className="space-y-6">
             <div className="flex justify-between items-end px-2">
                <div>
                  <label className="text-[11px] text-slate-500 font-black uppercase tracking-[0.2em] block mb-1">Set Your Stake</label>
                  <p className="text-[9px] text-slate-700 font-bold uppercase tracking-widest">Available Balance: ৳{balance.toLocaleString()}</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setAmount(balance.toString())}
                  className="text-[10px] font-black text-emerald-500 uppercase tracking-widest hover:text-emerald-400 transition-colors"
                >
                  USE ALL (MAX)
                </button>
             </div>
             
             <div className="relative group">
                <div className="absolute inset-0 bg-emerald-500/5 rounded-3xl blur-xl group-focus-within:bg-emerald-500/10 transition-all"></div>
                <div className="relative flex items-center bg-slate-950 border border-white/5 rounded-3xl p-2 group-focus-within:border-emerald-500/50 transition-all shadow-inner">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-600/5 flex items-center justify-center border border-white/5">
                    <span className="text-2xl font-black text-emerald-500">৳</span>
                  </div>
                  <input
                    type="number"
                    autoFocus
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="flex-1 bg-transparent px-6 py-4 focus:outline-none text-4xl font-black text-white placeholder:text-slate-800 transition-all tracking-tighter"
                    placeholder="0"
                  />
                </div>
             </div>

             <div className="grid grid-cols-4 gap-3">
                {quickStakes.map(val => (
                  <button 
                    key={val} 
                    type="button" 
                    onClick={() => setAmount(val.toString())} 
                    className={`border rounded-2xl py-4 text-[11px] font-black transition-all active:scale-95 ${
                      amount === val.toString() 
                      ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/20' 
                      : 'bg-slate-900 border-white/5 text-slate-500 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    +৳{val}
                  </button>
                ))}
             </div>
          </div>

          {/* RETURN CALCULATION */}
          <div className="bg-[#111827] p-8 rounded-[2.5rem] border border-white/5 flex justify-between items-center shadow-inner relative overflow-hidden group">
             <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500/20 group-hover:bg-emerald-500/40 transition-all"></div>
             <div>
                <div className="flex items-center gap-2 mb-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                   <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">Estimated Return</p>
                </div>
                <p className={`text-4xl font-black italic tracking-tighter tabular-nums drop-shadow-[0_0_15px_rgba(52,211,153,0.3)] transition-all duration-500 ${oddsFlash ? 'text-emerald-300 scale-105' : 'text-emerald-400 scale-100'}`}>
                   ৳{parseFloat(estimatedReturn).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
             </div>
             <div className="w-16 h-16 rounded-full bg-emerald-500/5 flex items-center justify-center border border-emerald-500/10">
                <i className="fas fa-arrow-trend-up text-2xl text-emerald-500/20"></i>
             </div>
          </div>

          {/* ERRORS & ACTION */}
          <div className="space-y-6">
            {error && (
              <div className="flex items-center justify-center gap-2 text-red-500 animate-in fade-in slide-in-from-top-2">
                <i className="fas fa-triangle-exclamation text-[10px]"></i>
                <p className="text-[10px] font-black uppercase tracking-widest">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isInvalid}
              className={`w-full py-7 rounded-[2.5rem] font-black uppercase tracking-[0.3em] text-[11px] transition-all flex items-center justify-center gap-4 relative overflow-hidden group shadow-2xl ${
                isInvalid 
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-50' 
                : 'bg-emerald-600 hover:bg-emerald-500 text-white active:scale-[0.98] active:brightness-90'
              }`}
            >
              {isProcessing && (
                <div className="absolute inset-0 bg-emerald-600 flex items-center justify-center">
                   <i className="fas fa-spinner fa-spin text-lg"></i>
                </div>
              )}
              {!isProcessing && (
                <>
                  <i className="fas fa-lock text-[10px] group-hover:scale-125 transition-transform"></i>
                  <span>Process Bet Ticket</span>
                </>
              )}
            </button>
            <p className="text-center text-[8px] text-slate-700 font-black uppercase tracking-widest">
              By confirming, you agree to our <span className="text-slate-600">Trading Terms & Conditions</span>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BettingModal;
