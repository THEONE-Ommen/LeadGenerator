
import React, { useState, useEffect, useRef } from 'react';
import { MetaCredentials } from '../types';

interface MetaSyncProps {
  onLeadsFetched: (rawLeads: any[]) => void;
  isLoading: boolean;
  isActive: boolean;
  onToggleActive: (active: boolean) => void;
  isDisabled: boolean;
}

const API_VERSION = 'v22.0';
const SYNC_INTERVAL_MS = 5 * 60 * 1000;

const MetaSync: React.FC<MetaSyncProps> = ({ onLeadsFetched, isLoading, isActive, onToggleActive, isDisabled }) => {
  const [creds, setCreds] = useState<MetaCredentials>(() => {
    const saved = localStorage.getItem('meta_creds');
    if (saved) return JSON.parse(saved);
    return { accessToken: '', adAccountId: '', appId: '', pageId: '' };
  });
  
  const [showSettings, setShowSettings] = useState(!creds.accessToken || !creds.pageId);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(() => localStorage.getItem('meta_last_sync'));
  
  const [nextSyncIn, setNextSyncIn] = useState(SYNC_INTERVAL_MS / 1000);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    localStorage.setItem('meta_creds', JSON.stringify(creds));
  }, [creds]);

  useEffect(() => {
    if (isActive && !isDisabled) {
      timerRef.current = window.setInterval(() => {
        setNextSyncIn(prev => {
          if (prev <= 1) {
            runManualSync();
            return SYNC_INTERVAL_MS / 1000;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setNextSyncIn(SYNC_INTERVAL_MS / 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, isDisabled]);

  const runManualSync = async () => {
    if (!creds.accessToken || !creds.pageId) {
      setSyncStatus("Configuratie incompleet.");
      return;
    }

    setIsSyncing(true);
    setSyncStatus("Pagina token ophalen...");
    try {
      const pageTokenUrl = `https://graph.facebook.com/${API_VERSION}/${creds.pageId}?fields=access_token&access_token=${creds.accessToken}`;
      const pageTokenRes = await fetch(pageTokenUrl);
      const pageTokenJson = await pageTokenRes.json();
      if (pageTokenJson.error) throw new Error(pageTokenJson.error.message);
      
      const activePageToken = pageTokenJson.access_token || creds.accessToken;
      setSyncStatus("Formulieren scannen...");
      const formsUrl = `https://graph.facebook.com/${API_VERSION}/${creds.pageId}/leadgen_forms?fields=name,status&access_token=${activePageToken}`;
      const formsRes = await fetch(formsUrl);
      const formsJson = await formsRes.json();
      
      const allLeads: any[] = [];
      const activeForms = (formsJson.data || []).filter((f: any) => f.status === 'ACTIVE');

      for (const form of activeForms) {
        setSyncStatus(`Leads ophalen uit ${form.name}...`);
        const leadsUrl = `https://graph.facebook.com/${API_VERSION}/${form.id}/leads?fields=field_data,created_time&limit=100&access_token=${activePageToken}`;
        const leadsRes = await fetch(leadsUrl);
        const leadsJson = await leadsRes.json();

        if (leadsJson.data) {
          leadsJson.data.forEach((lead: any) => {
            // Bouw een volledige raw string op van ALLE velden in het formulier
            let rawDataString = "";
            lead.field_data.forEach((f: any) => {
              const label = f.name.replace(/_/g, ' ');
              const value = f.values?.[0] || 'niet ingevuld';
              rawDataString += `${label}: ${value}\n`;
            });

            const formName = (form.name || '').toLowerCase();
            const campaignTag = formName.includes('pijn') || formName.includes('pain') ? 'NO MORE PAIN' : 'GET LEANER';
            
            allLeads.push({
              id: lead.id,
              raw: `${rawDataString}Campaign: ${campaignTag}\nMeta ID: ${lead.id}\nForm Name: ${form.name}`
            });
          });
        }
      }

      if (allLeads.length > 0) {
        onLeadsFetched(allLeads);
        setSyncStatus(`${allLeads.length} leads gevonden.`);
      } else {
        setSyncStatus("Geen nieuwe leads gevonden.");
      }
      const now = new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
      setLastSyncTime(now);
      localStorage.setItem('meta_last_sync', now);
    } catch (err: any) {
      console.error("Meta Sync Error:", err);
      setSyncStatus(`Fout: ${err.message.substring(0, 40)}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const formatCountdown = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`bg-[#020617] rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden border-b-8 border-[#1877F2] transition-all ${isDisabled ? 'opacity-50 grayscale pointer-events-none' : ''}`}>
      {isDisabled && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-10 text-center">
          <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-300">
            <i className="fa-solid fa-lock text-blue-500 mb-3 text-2xl"></i>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">Gedeactiveerd</p>
            <p className="text-xs font-bold text-slate-500 mt-2 text-balance">Zet "Live CAPI Push" uit om Auto-Sync te gebruiken.</p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-10 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-start gap-10">
          <div className="max-w-xl space-y-4">
            <div className="flex items-center space-x-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-[#1877F2] ${isSyncing ? 'animate-spin' : ''}`}>
                <i className="fa-brands fa-facebook-f text-2xl"></i>
              </div>
              <div>
                <h3 className="text-3xl font-black uppercase italic tracking-tighter">Meta Lead Pull</h3>
                <div className="flex items-center space-x-2">
                   <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`}></div>
                   <span className="text-[10px] font-black uppercase text-slate-400">{isActive ? 'Auto-Sync Actief' : 'Handmatige Mode'}</span>
                </div>
              </div>
            </div>
            <p className="text-slate-400 text-sm font-bold italic">{syncStatus || 'Haal automatisch nieuwe leads op uit Meta.'}</p>
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <button onClick={runManualSync} disabled={isSyncing || isDisabled} className={`px-10 py-5 rounded-2xl font-black uppercase transition-all flex items-center justify-center space-x-4 shadow-xl active:scale-95 ${isSyncing ? 'bg-slate-700' : 'bg-[#1877F2] hover:bg-blue-700 text-white'}`}>
                <i className={`fa-solid ${isSyncing ? 'fa-circle-notch fa-spin' : 'fa-rotate'} text-xl`}></i>
                <span className="tracking-widest text-xs">{isSyncing ? 'Syncen...' : 'Nu Scannen'}</span>
              </button>
              <div onClick={() => !isDisabled && onToggleActive(!isActive)} className={`flex items-center space-x-3 px-6 py-5 rounded-2xl border-2 transition-all cursor-pointer ${isActive ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-white/10 bg-white/5'}`}>
                <div className={`w-10 h-5 rounded-full relative transition-all ${isActive ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                  <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isActive ? 'left-6' : 'left-1'}`}></div>
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest">Auto-Sync</span>
              </div>
              <button onClick={() => setShowSettings(!showSettings)} className="p-5 rounded-2xl font-black uppercase border border-white/10 hover:bg-white/5">
                <i className={`fa-solid ${showSettings ? 'fa-xmark' : 'fa-gear'} text-xl text-blue-400`}></i>
              </button>
            </div>
          </div>
          <div className="flex-1 w-full lg:max-w-xs bg-white/5 border border-white/10 rounded-[2rem] p-8 shadow-inner flex flex-col justify-center text-center">
             <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{isActive ? 'Volgende scan' : 'Laatste Sync'}</p>
             <p className="text-4xl font-black italic tracking-tighter">{isActive ? formatCountdown(nextSyncIn) : (lastSyncTime || '--:--')}</p>
          </div>
        </div>
        {showSettings && (
          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 space-y-8 animate-in slide-in-from-top-4 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Permanent Access Token</label>
                <input type="password" value={creds.accessToken} onChange={(e) => setCreds(prev => ({ ...prev, accessToken: e.target.value }))} className="w-full bg-slate-800 border border-white/10 rounded-2xl py-5 px-6 text-sm focus:border-blue-500 outline-none" placeholder="EAAP..." />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Pagina ID</label>
                <input type="text" value={creds.pageId} onChange={(e) => setCreds(prev => ({ ...prev, pageId: e.target.value }))} className="w-full bg-slate-800 border border-white/10 rounded-2xl py-5 px-6 text-sm focus:border-blue-500 outline-none" placeholder="123456789..." />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MetaSync;
