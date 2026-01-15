
import React, { useState } from 'react';

interface CapiManagerProps {
  isActive: boolean;
  onToggleActive: (active: boolean) => void;
  isDisabled: boolean;
}

const EXTERNAL_URL = "https://graph.facebook.com/v24.0/897031402989902/events";

const CapiManager: React.FC<CapiManagerProps> = ({ isActive, onToggleActive, isDisabled }) => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className={`bg-white rounded-[3rem] p-10 shadow-sm border border-slate-200 relative overflow-hidden transition-all ${isDisabled ? 'opacity-50 grayscale pointer-events-none' : ''}`}>
      {isDisabled && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-50 flex items-center justify-center p-10 text-center">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-300">
            <i className="fa-solid fa-lock text-slate-400 mb-3 text-2xl"></i>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Gedeactiveerd</p>
            <p className="text-xs font-bold text-slate-400 mt-2">Zet "Auto-Sync Pull" uit om Live CAPI te gebruiken.</p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center space-x-6">
            <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-lg transition-all ${isActive ? 'bg-blue-600 text-white animate-pulse' : 'bg-slate-100 text-slate-400'}`}>
              <i className="fa-solid fa-cloud-arrow-up text-3xl"></i>
            </div>
            <div>
              <h3 className="text-3xl font-black uppercase italic tracking-tighter text-slate-900">Live CAPI Push</h3>
              <div className="flex items-center space-x-2 mt-1">
                <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
                <span className="text-[10px] font-black uppercase text-slate-400">
                  {isActive ? 'LIVE (CAPI ACTIEF)' : 'OFFLINE (CAPI UITGESCHAKELD)'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button 
              onClick={() => !isDisabled && onToggleActive(!isActive)}
              className={`px-12 py-5 rounded-2xl font-black uppercase transition-all shadow-xl active:scale-95 tracking-widest text-xs ${isActive ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-slate-900 text-white hover:bg-black'}`}
            >
              {isActive ? 'LIVE MODUS UITSCHAKELEN' : 'LIVE MODUS AANZETTEN'}
            </button>
            <button onClick={() => setShowDetails(!showDetails)} className="p-5 rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all">
              <i className={`fa-solid ${showDetails ? 'fa-eye-slash' : 'fa-eye'} text-slate-400`}></i>
            </button>
          </div>
        </div>

        <p className="text-slate-500 font-medium italic text-sm leading-relaxed max-w-2xl">
          Deze laag verstuurt automatisch "Lead", "Schedule" en "Purchase" events naar de externe Meta endpoint voor real-time tracking en optimalisatie van je advertenties.
        </p>

        {showDetails && (
          <div className="bg-slate-50 border border-slate-200 rounded-[2rem] p-8 space-y-6 animate-in slide-in-from-top-4 duration-500">
            <div className="space-y-2">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Doel Endpoint</label>
              <div className="bg-white border border-slate-200 px-5 py-3 rounded-xl text-[10px] font-mono text-slate-500 overflow-x-auto">
                {EXTERNAL_URL}
              </div>
            </div>
            <div className="flex items-center space-x-3 text-[10px] font-black text-emerald-600 uppercase tracking-widest">
              <i className="fa-solid fa-shield-halved"></i>
              <span>Alle user-data wordt automatisch SHA-256 gehashed voor privacy</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CapiManager;
