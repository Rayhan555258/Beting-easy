
import React from 'react';

interface DownloadLandingProps {
  onBack: () => void;
}

const DownloadLanding: React.FC<DownloadLandingProps> = ({ onBack }) => {
  const downloadLink = "https://yourdomain.com/goalbet.apk"; 

  return (
    <div className="fixed inset-0 z-[300] bg-[#080c14] overflow-y-auto no-scrollbar animate-in fade-in duration-500">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-emerald-600/20 to-transparent pointer-events-none"></div>
      
      <div className="max-w-xl mx-auto px-6 py-12 relative">
        <div className="flex justify-between items-center mb-10">
          <button onClick={onBack} className="w-10 h-10 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
            <i className="fas fa-arrow-left"></i>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Official Release</span>
          </div>
        </div>

        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-emerald-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-500/40 border-4 border-white/10">
            <i className="fas fa-bolt text-4xl text-white"></i>
          </div>
          <h1 className="text-4xl font-black italic uppercase tracking-tighter text-white mb-2">1X<span className="text-emerald-500">GOAL</span> BDT</h1>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">High Performance Mobile App</p>
        </div>

        {/* Download Section */}
        <div className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-8 backdrop-blur-xl mb-8">
          <div className="text-center mb-8">
            <p className="text-xs text-slate-300 font-medium mb-6 leading-relaxed">
              ব্রাউজারে ল্যাগ ছাড়াই দ্রুত বাজি ধরতে এবং লাইভ আপডেট পেতে আমাদের অফিসিয়াল অ্যান্ড্রয়েড অ্যাপটি ডাউনলোড করুন।
            </p>
            <a 
              href={downloadLink}
              className="w-full flex items-center justify-center gap-4 bg-emerald-600 text-white py-5 rounded-[2rem] font-black uppercase text-sm tracking-widest hover:bg-emerald-500 shadow-2xl shadow-emerald-600/30 transition-all active:scale-95"
            >
               <i className="fab fa-android text-xl"></i>
               Download APK Now
            </a>
            <p className="text-[9px] font-bold text-slate-600 uppercase mt-4 tracking-widest">Size: 4.2 MB • Version 1.0.3</p>
          </div>

          <div className="h-px bg-white/5 w-full mb-8"></div>

          {/* Installation Instructions */}
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white mb-6 flex items-center gap-2">
            <i className="fas fa-list-check text-emerald-500"></i>
            How to Install (কিভাবে ইন্সটল করবেন)
          </h3>
          <div className="space-y-6">
            {[
              { step: '01', text: "প্রথমে 'Download APK' বাটনে ক্লিক করে ফাইলটি ডাউনলোড করুন।" },
              { step: '02', text: "ডাউনলোড শেষে ফাইলটি ওপেন করুন। যদি 'Unknown Sources' পারমিশন চায়, তবে সেটি Allow করে দিন।" },
              { step: '03', text: "এখন 'Install' বাটনে ক্লিক করে কিছুক্ষণ অপেক্ষা করুন।" },
              { step: '04', text: "ইন্সটল হয়ে গেলে অ্যাপটি ওপেন করে আপনার ইমেইল দিয়ে লগইন করুন।" }
            ].map((item, i) => (
              <div key={i} className="flex gap-4 items-start">
                <span className="text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-lg">{item.step}</span>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Support Card */}
        <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-[2.5rem] p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white">
              <i className="fas fa-headset text-sm"></i>
            </div>
            <div>
              <p className="text-[10px] font-black text-white uppercase">Need Help?</p>
              <p className="text-[8px] font-bold text-indigo-400 uppercase">Contact Support 24/7</p>
            </div>
          </div>
          <button className="bg-indigo-600 text-white text-[9px] font-black uppercase px-4 py-2 rounded-xl">Chat Now</button>
        </div>
      </div>
    </div>
  );
};

export default DownloadLanding;
