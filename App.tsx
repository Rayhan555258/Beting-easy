
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Match, Bet, UserProfile, BetSelection, SportCategory, MarketType, OverUnderOdds, MatchEvent } from './types';
import { fetchLiveOdds } from './services/oddsService';
import { gemini } from './services/geminiService';
import { APP_VERSION } from './constants';
import Chatbot from './components/Chatbot';
import BettingModal from './components/BettingModal';
import AuthForm from './components/AuthForm';
import DownloadLanding from './components/DownloadLanding';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'HOME' | 'MY_BETS' | 'MORE'>('HOME');
  const [selectedSport, setSelectedSport] = useState<SportCategory>('FOOTBALL');
  const [gameCategory, setGameCategory] = useState<'LIVE' | 'TODAY' | 'TOMORROW'>('LIVE');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [matches, setMatches] = useState<Match[]>([]);
  const [selectedBet, setSelectedBet] = useState<{ match: Match; selection: BetSelection } | null>(null);
  const [pendingBet, setPendingBet] = useState<{ match: Match; selection: BetSelection } | null>(null);
  const [matchAnalysis, setMatchAnalysis] = useState<Record<string, any>>({});
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [expandedEventsId, setExpandedEventsId] = useState<string | null>(null);
  const [showLanding, setShowLanding] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<{version: string, url: string} | null>(null);
  const [dismissUpdate, setDismissUpdate] = useState(false);
  
  // Forms states
  const [showDepositForm, setShowDepositForm] = useState(false);
  const [showPromoForm, setShowPromoForm] = useState(false);
  const [txId, setTxId] = useState('');
  const [promoCode, setPromoCode] = useState('');

  // User State - Persistent Auth
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('goalbet_user_session');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.email) return { ...parsed, isLoggedIn: true };
      } catch (e) { console.error("Session error", e); }
    }
    return { name: '', email: '', phone: '', balance: 0, usdtBalance: 0, currency: 'BDT', isLoggedIn: false };
  });

  const [bets, setBets] = useState<Bet[]>(() => {
    if (user.email) {
      const saved = localStorage.getItem(`goalbet_bets_${user.email}`);
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  // Check for updates on mount
  useEffect(() => {
    const checkUpdate = async () => {
      try {
        const res = await fetch('./version.json');
        const data = await res.json();
        if (data.latestVersion !== APP_VERSION) {
          setUpdateInfo({ version: data.latestVersion, url: data.downloadUrl });
        }
      } catch (e) { console.log("Update check failed", e); }
    };
    checkUpdate();
  }, []);

  // Persist User Session
  useEffect(() => {
    if (user.isLoggedIn && user.email) {
      localStorage.setItem('goalbet_user_session', JSON.stringify(user));
      localStorage.setItem(`goalbet_bets_${user.email}`, JSON.stringify(bets));
    }
  }, [user, bets]);

  // Background Bet Resolution Logic
  useEffect(() => {
    if (!user.isLoggedIn || bets.length === 0) return;
    const interval = setInterval(() => {
      const pendingBets = bets.filter(b => b.status === 'PENDING');
      if (pendingBets.length === 0) return;
      const now = new Date().getTime();
      const betToResolve = pendingBets.find(b => (now - new Date(b.timestamp).getTime()) > 30000);
      if (betToResolve) {
        const isWon = Math.random() > 0.45;
        setBets(prev => prev.map(b => b.id === betToResolve.id ? { ...b, status: isWon ? 'WON' : 'LOST' } : b));
        if (isWon) setUser(prev => ({ ...prev, balance: prev.balance + (betToResolve.amount * betToResolve.odds) }));
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [bets, user.isLoggedIn]);

  const loadMatches = useCallback(async () => {
    setIsLoading(true);
    const data = await fetchLiveOdds(selectedSport);
    setMatches(data);
    setIsLoading(false);
  }, [selectedSport]);

  useEffect(() => {
    loadMatches();
    const interval = setInterval(loadMatches, 30000);
    return () => clearInterval(interval);
  }, [loadMatches]);

  const betStats = useMemo(() => {
    let totalPL = 0;
    bets.forEach(bet => {
      if (bet.status === 'WON') totalPL += (bet.amount * bet.odds) - bet.amount;
      else if (bet.status === 'LOST') totalPL -= bet.amount;
    });
    return { totalPL };
  }, [bets]);

  const handleOddsClick = (match: Match, selection: BetSelection) => {
    if (!user.isLoggedIn) { setActiveTab('MORE'); return; }
    setPendingBet({ match, selection });
  };

  const handlePlaceBet = (amount: number) => {
    if (!selectedBet) return;
    if (user.balance >= amount) {
      const newBet: Bet = {
        id: `GB-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        matchId: selectedBet.match.id,
        teams: `${selectedBet.match.teamA} vs ${selectedBet.match.teamB}`,
        selection: selectedBet.selection.label,
        odds: selectedBet.selection.odds,
        amount: amount,
        status: 'PENDING',
        timestamp: new Date(),
        market: selectedBet.selection.market
      };
      setUser(prev => ({ ...prev, balance: prev.balance - amount }));
      setBets(prev => [newBet, ...prev]);
      setSelectedBet(null);
    }
  };

  const handleAuthSuccess = (authenticatedUser: UserProfile) => {
    const sessionUser = { ...authenticatedUser, isLoggedIn: true };
    setUser(sessionUser);
    localStorage.setItem('goalbet_user_session', JSON.stringify(sessionUser));
    const savedBets = localStorage.getItem(`goalbet_bets_${authenticatedUser.email}`);
    setBets(savedBets ? JSON.parse(savedBets) : []);
  };

  const handleLogout = () => {
    localStorage.removeItem('goalbet_user_session');
    setUser({ name: '', email: '', phone: '', balance: 0, usdtBalance: 0, currency: 'BDT', isLoggedIn: false });
    setBets([]);
    setActiveTab('HOME');
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txId.trim()) return;
    alert('Deposit Transaction submitted for manual approval. TxID: ' + txId);
    setTxId('');
    setShowDepositForm(false);
  };

  const runAnalysis = async (match: Match) => {
    if (analyzingId) return;
    setAnalyzingId(match.id);
    const result = await gemini.analyzeMatch(match.teamA, match.teamB, match.league);
    if (result) setMatchAnalysis(prev => ({ ...prev, [match.id]: result }));
    setAnalyzingId(null);
  };

  const filteredMatches = useMemo(() => {
    return matches
      .filter(m => gameCategory === 'LIVE' ? m.status === 'LIVE' : true)
      .filter(m => {
        const query = searchQuery.toLowerCase();
        return m.teamA.toLowerCase().includes(query) || m.teamB.toLowerCase().includes(query);
      });
  }, [matches, gameCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 pb-24 font-sans">
      {/* UPDATE NOTIFICATION */}
      {updateInfo && !dismissUpdate && (
        <div className="bg-emerald-600 px-4 py-3 flex items-center justify-between text-white sticky top-0 z-[200] shadow-2xl animate-in slide-in-from-top duration-500">
           <div className="flex items-center gap-3">
              <i className="fas fa-cloud-arrow-down animate-bounce"></i>
              <p className="text-[10px] font-black uppercase tracking-widest">New Update v{updateInfo.version} is Available!</p>
           </div>
           <div className="flex items-center gap-2">
              <button onClick={() => setShowLanding(true)} className="bg-white text-emerald-600 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all">Update Now</button>
              <button onClick={() => setDismissUpdate(true)} className="p-1 opacity-50 hover:opacity-100"><i className="fas fa-times text-xs"></i></button>
           </div>
        </div>
      )}

      <header className="sticky top-0 h-16 bg-[#0f172a] border-b border-white/5 z-[100] flex items-center justify-between px-4 lg:px-8 shadow-lg">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('HOME')}>
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center"><i className="fas fa-bolt text-white text-sm"></i></div>
          <h1 className="text-lg font-black italic uppercase">1X<span className="text-emerald-500">GOAL</span></h1>
        </div>
        <div className="flex items-center gap-4">
           {user.isLoggedIn && (
             <div className="text-right hidden sm:block">
                <p className="text-[9px] text-slate-500 font-black uppercase">Balance</p>
                <p className="text-emerald-400 font-black text-xs">৳{user.balance.toLocaleString()}</p>
             </div>
           )}
           <button onClick={() => setActiveTab('MORE')} className="flex items-center gap-2 bg-slate-800/50 border border-white/10 px-3 py-1.5 rounded-full hover:bg-slate-800">
              <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 text-xs"><i className="fas fa-user"></i></div>
              <span className="text-[10px] font-black uppercase tracking-widest hidden xs:block">{user.isLoggedIn ? user.name.split(' ')[0] : 'Login'}</span>
           </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {activeTab === 'HOME' && (
          <div className="space-y-4">
            {/* Filter Tabs & Search */}
            <div className="flex gap-3 overflow-x-auto no-scrollbar py-2">
              {['FOOTBALL', 'CRICKET', 'BASKETBALL'].map(sport => (
                <button key={sport} onClick={() => setSelectedSport(sport as SportCategory)} className={`px-5 py-2.5 rounded-xl border text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${selectedSport === sport ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-900 border-white/5 text-slate-500'}`}>{sport}</button>
              ))}
            </div>
            
            <div className="relative">
              <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"></i>
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search matches..." className="w-full bg-[#111827] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-xs font-bold focus:border-emerald-500 outline-none text-white"/>
            </div>

            {/* Match List */}
            <div className="grid grid-cols-1 gap-6">
              {isLoading ? (
                <div className="h-40 bg-slate-900/50 animate-pulse rounded-[2rem]"></div>
              ) : (
                filteredMatches.map(match => (
                  <div key={match.id} className="bg-[#111827] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl relative group transition-all hover:border-white/10">
                    <div className="p-6 flex flex-col md:flex-row gap-6 md:items-center">
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-4">
                           <span className="text-[8px] font-black text-slate-400 uppercase bg-slate-950 px-3 py-1 rounded-full border border-white/5">{match.league}</span>
                           <span className={`text-[9px] font-black uppercase ${match.status === 'LIVE' ? 'text-emerald-500' : 'text-slate-500'}`}>
                             {match.status === 'LIVE' ? `Live ${match.timeElapsed}'` : match.startTime}
                           </span>
                        </div>
                        <div className="space-y-3">
                           <div className="flex justify-between items-center"><span className="text-base font-black text-white">{match.teamA}</span>{match.score && <span className="text-xl font-black text-emerald-400 italic">{match.score.a}</span>}</div>
                           <div className="flex justify-between items-center"><span className="text-base font-black text-white">{match.teamB}</span>{match.score && <span className="text-xl font-black text-emerald-400 italic">{match.score.b}</span>}</div>
                        </div>
                      </div>
                      <div className="flex-[1.2] grid grid-cols-3 gap-2">
                         {[{l:'1', v:match.odds.winA}, {l:'X', v:match.odds.draw}, {l:'2', v:match.odds.winB}].map((o, idx) => (
                           <button key={idx} onClick={() => handleOddsClick(match, {matchId: match.id, market: '1X2', label: o.l, odds: o.v})} className="bg-slate-950 border border-white/5 p-4 rounded-2xl hover:border-emerald-500 transition-all active:scale-95 text-center">
                              <p className="text-[8px] text-slate-600 font-black mb-1 uppercase">{o.l}</p>
                              <p className="text-sm font-black text-white italic">{o.v.toFixed(2)}</p>
                           </button>
                         ))}
                      </div>
                    </div>
                    
                    {/* Events & AI Analysis buttons footer */}
                    <div className="px-6 pb-6 flex gap-3">
                       <button onClick={() => setExpandedEventsId(expandedEventsId === match.id ? null : match.id)} className="flex-1 py-3 bg-slate-900 rounded-xl text-[9px] font-black uppercase text-slate-400 hover:text-white border border-white/5 transition-all"><i className="fas fa-list-ul mr-2"></i> Match Events</button>
                       <button onClick={() => runAnalysis(match)} className="flex-1 py-3 bg-indigo-600 rounded-xl text-[9px] font-black uppercase text-white shadow-lg active:scale-95 transition-all"><i className="fas fa-brain mr-2"></i> AI Prediction</button>
                    </div>

                    {expandedEventsId === match.id && match.events && (
                      <div className="bg-slate-950/50 p-6 border-t border-white/5 space-y-3">
                         {match.events.map(ev => (
                           <div key={ev.id} className="flex items-center gap-4 text-[10px] font-bold">
                              <span className="text-slate-600">{ev.minute}'</span>
                              <i className={`fas ${ev.type === 'GOAL' ? 'fa-futbol text-emerald-500' : 'fa-square text-yellow-400'}`}></i>
                              <span className="text-slate-200">{ev.player} ({ev.team === 'A' ? 'Home' : 'Away'})</span>
                           </div>
                         ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'MY_BETS' && (
          <div className="max-w-xl mx-auto space-y-4">
             <div className="bg-slate-900 p-6 rounded-[2rem] border border-white/5 text-center">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Total P/L</p>
                <p className={`text-3xl font-black italic ${betStats.totalPL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>৳{betStats.totalPL.toLocaleString()}</p>
             </div>
             {bets.length === 0 ? <p className="text-center py-20 text-slate-700 font-black uppercase">No Active Tickets</p> : bets.map(bet => (
               <div key={bet.id} className="bg-[#111827] border border-white/5 p-5 rounded-2xl flex justify-between items-center">
                  <div>
                    <h4 className="text-[11px] font-black text-white uppercase">{bet.teams}</h4>
                    <p className="text-[9px] font-black text-emerald-500 uppercase">{bet.selection} @{bet.odds.toFixed(2)}</p>
                    <span className={`text-[7px] font-black uppercase px-2 py-0.5 rounded ${bet.status === 'PENDING' ? 'bg-blue-500/20 text-blue-400' : bet.status === 'WON' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>{bet.status}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-white">৳{(bet.amount * bet.odds).toFixed(2)}</p>
                    <p className="text-[8px] text-slate-600 font-bold uppercase">{new Date(bet.timestamp).toLocaleTimeString()}</p>
                  </div>
               </div>
             ))}
          </div>
        )}

        {activeTab === 'MORE' && (
          <div className="max-w-xl mx-auto">
            {!user.isLoggedIn ? <AuthForm onAuthSuccess={handleAuthSuccess} /> : (
              <div className="space-y-6 pb-12">
                 <div className="bg-[#1c2b3a] rounded-[2.5rem] p-8 border border-white/5 shadow-2xl relative overflow-hidden">
                    <div className="flex items-center gap-5 relative z-10">
                       <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400"><i className="fas fa-user-circle text-4xl"></i></div>
                       <div><h3 className="text-xl font-black text-white">{user.name}</h3><p className="text-[9px] font-black text-slate-500 uppercase">Balance: ৳{user.balance.toLocaleString()}</p></div>
                    </div>
                    <div className="mt-8 flex gap-3">
                       <button onClick={() => setShowDepositForm(true)} className="flex-1 bg-emerald-600 py-3 rounded-xl text-[10px] font-black uppercase">Deposit</button>
                       <button onClick={() => alert('Withdrawals processing on Fridays.')} className="flex-1 bg-slate-800 py-3 rounded-xl text-[10px] font-black uppercase">Withdraw</button>
                    </div>
                 </div>

                 <div className="grid grid-cols-4 gap-3">
                    {[
                      { l: 'History', i: 'fa-receipt', a: () => setActiveTab('MY_BETS') },
                      { l: 'Get App', i: 'fa-download', a: () => setShowLanding(true) },
                      { l: 'Promo', i: 'fa-tags', a: () => setShowPromoForm(true) },
                      { l: 'Support', i: 'fa-headset', a: () => window.open('https://t.me/goalbet_support') }
                    ].map((item, i) => (
                      <button key={i} onClick={item.a} className="bg-slate-900 border border-white/5 p-4 rounded-2xl flex flex-col items-center gap-2 hover:bg-slate-800">
                         <i className={`fas ${item.i} text-emerald-500`}></i>
                         <span className="text-[8px] font-black uppercase text-slate-400">{item.l}</span>
                      </button>
                    ))}
                 </div>

                 <button onClick={handleLogout} className="w-full py-5 bg-red-950/20 text-red-400 border border-red-500/20 rounded-[2rem] font-black uppercase text-[10px] tracking-widest hover:bg-red-950/40">Secure Logout</button>
              </div>
            )}
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 h-20 bg-[#0f172a] border-t border-white/5 flex justify-around items-center z-[100]">
         {[{id:'HOME', i:'fa-house', l:'Sports'}, {id:'MY_BETS', i:'fa-ticket', l:'Tickets'}, {id:'MORE', i:'fa-bars', l:'More'}].map(tab => (
           <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex flex-col items-center gap-1.5 flex-1 ${activeTab === tab.id ? 'text-emerald-400' : 'text-slate-600'}`}>
              <i className={`fas ${tab.i} text-lg`}></i>
              <span className="text-[9px] font-black uppercase tracking-tighter">{tab.l}</span>
           </button>
         ))}
      </nav>

      {showLanding && <DownloadLanding onBack={() => setShowLanding(false)} />}
      <Chatbot />
      {selectedBet && <BettingModal match={selectedBet.match} selection={selectedBet.selection.label} oddsOverride={selectedBet.selection.odds} onClose={() => setSelectedBet(null)} onPlaceBet={handlePlaceBet} balance={user.balance} />}
    </div>
  );
};

export default App;
