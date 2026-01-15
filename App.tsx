
import React, { useState, useEffect } from 'react';
import { localProcessLead } from './services/geminiService';
import { syncToExternalCRM } from './services/crmService';
import { LeadData, GeneratorState, LeadSummary } from './types';
import Header from './components/Header';
import LeadForm from './components/LeadForm';
import LeadDashboard from './components/LeadDashboard';
import MetaSync from './components/MetaSync';
import CRMBoard from './components/CRMBoard';
import CapiManager from './components/CapiManager';

const STORAGE_KEY = 'the_one_crm_v2';

const App: React.FC = () => {
  const [state, setState] = useState<GeneratorState>({
    isLoading: false,
    error: null,
    currentLead: null,
    history: [],
    view: 'dashboard'
  });
  
  const [progress, setProgress] = useState<{current: number, total: number} | null>(null);
  
  // FAIL-SAFE STATES
  const [autoSyncActive, setAutoSyncActive] = useState(() => localStorage.getItem('meta_auto_sync') === 'true');
  const [liveCapiActive, setLiveCapiActive] = useState(() => localStorage.getItem('capi_live_active') === 'true');

  // Laden uit storage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setState(prev => ({ ...prev, history: JSON.parse(saved) }));
      } catch (e) {}
    }
  }, []);

  // Opslaan naar storage
  useEffect(() => {
    if (state.history.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.history));
    }
  }, [state.history]);

  // Sync statussen naar localStorage voor persistentie tussen sessies
  useEffect(() => {
    localStorage.setItem('meta_auto_sync', autoSyncActive.toString());
  }, [autoSyncActive]);

  useEffect(() => {
    localStorage.setItem('capi_live_active', liveCapiActive.toString());
  }, [liveCapiActive]);

  const handleGenerate = async (rawData: string, source: 'manual' | 'meta' = 'manual') => {
    if (!rawData.trim()) return null;
    
    const signature = rawData.includes('ID:') 
      ? rawData.split('ID:')[1].split('\n')[0].trim() 
      : rawData.substring(0, 50);

    if (state.history.some(l => l.rawData.includes(signature))) {
      return null;
    }

    const result = localProcessLead(rawData);
    
    const newLead = { 
      ...result, 
      id: crypto.randomUUID(), 
      rawData, 
      timestamp: Date.now(), 
      status: 'new', 
      source,
      externalSyncStatus: 'pending'
    } as LeadData;
    
    setState(prev => ({
      ...prev,
      currentLead: source === 'manual' ? newLead : prev.currentLead,
      history: [newLead, ...prev.history],
      error: null
    }));

    // SILENT SYNC TRIGGER (Alleen als Live CAPI actief is)
    if (liveCapiActive) {
      syncToExternalCRM(newLead).then(success => {
        updateSyncStatus(newLead.id, success ? 'synced' : 'failed');
      });
    }

    return newLead;
  };

  const updateSyncStatus = (id: string, status: LeadData['externalSyncStatus']) => {
    setState(prev => ({
      ...prev,
      history: prev.history.map(l => l.id === id ? { ...l, externalSyncStatus: status } : l),
      currentLead: prev.currentLead?.id === id ? { ...prev.currentLead, externalSyncStatus: status } : prev.currentLead
    }));
  };

  const handleMetaLeads = async (metaLeads: any[]) => {
    if (metaLeads.length === 0) return;
    
    const newMetaLeads = metaLeads.filter(ml => {
      const sig = ml.id;
      return !state.history.some(h => h.rawData.includes(sig));
    });

    if (newMetaLeads.length === 0) return;

    setState(prev => ({ ...prev, isLoading: true }));
    setProgress({ current: 0, total: newMetaLeads.length });
    
    for (let i = 0; i < newMetaLeads.length; i++) {
      await handleGenerate(newMetaLeads[i].raw, 'meta');
      if (i % 5 === 0 || i === newMetaLeads.length - 1) {
        setProgress({ current: i + 1, total: newMetaLeads.length });
      }
      if (i % 15 === 0) await new Promise(r => setTimeout(r, 20));
    }
    
    setState(prev => ({ ...prev, isLoading: false }));
    setProgress(null);
  };

  const updateLeadStatus = (id: string, status: LeadData['status']) => {
    const leadToUpdate = state.history.find(l => l.id === id);
    
    setState(prev => ({
      ...prev,
      history: prev.history.map(l => l.id === id ? { ...l, status } : l),
      currentLead: prev.currentLead?.id === id ? { ...prev.currentLead, status } : prev.currentLead
    }));

    if (liveCapiActive && leadToUpdate && (status === 'gepland' || status === 'klant')) {
      const updatedLead = { ...leadToUpdate, status };
      syncToExternalCRM(updatedLead).then(success => {
        updateSyncStatus(id, success ? 'synced' : 'failed');
      });
    }
  };

  const updateLeadFields = (id: string, fields: Partial<LeadSummary>) => {
    setState(prev => ({
      ...prev,
      history: prev.history.map(l => l.id === id ? { ...l, summary: { ...l.summary, ...fields } } : l),
      currentLead: prev.currentLead?.id === id ? { ...prev.currentLead, summary: { ...prev.currentLead.summary, ...fields } } : prev.currentLead
    }));
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f8fafc]">
      <Header />
      
      <main className="flex-grow container mx-auto px-6 py-10 max-w-7xl">
        <div className="flex items-center justify-between mb-10 overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm shrink-0">
            <button onClick={() => setState(p => ({...p, view: 'dashboard'}))} className={`px-8 py-3 rounded-xl text-[11px] font-black uppercase transition-all ${state.view === 'dashboard' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>
              <i className="fa-solid fa-gauge-high mr-2"></i>Dashboard
            </button>
            <button onClick={() => setState(p => ({...p, view: 'sales_pipeline'}))} className={`px-8 py-3 rounded-xl text-[11px] font-black uppercase transition-all ${state.view === 'sales_pipeline' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>
              <i className="fa-solid fa-layer-group mr-2"></i>Sales Pipeline
            </button>
            <button onClick={() => setState(p => ({...p, view: 'crm'}))} className={`px-8 py-3 rounded-xl text-[11px] font-black uppercase transition-all ${state.view === 'crm' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>
              <i className="fa-solid fa-address-book mr-2"></i>CRM
            </button>
            <button onClick={() => setState(p => ({...p, view: 'settings'}))} className={`px-8 py-3 rounded-xl text-[11px] font-black uppercase transition-all ${state.view === 'settings' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>
              <i className="fa-solid fa-sliders mr-2"></i>Instellingen
            </button>
          </div>
          
          <div className="flex items-center space-x-4">
             {progress && (
               <div className="bg-blue-600 text-white px-6 py-2 rounded-xl text-[10px] font-black animate-pulse uppercase flex items-center shadow-lg">
                 <i className="fa-solid fa-cloud-arrow-down mr-2"></i>
                 Verwerken: {progress.current}/{progress.total}
               </div>
             )}
          </div>
        </div>

        {state.view === 'dashboard' && (
          <div className="grid grid-cols-1 gap-10">
            <section className="bg-white rounded-[3rem] shadow-sm border border-slate-200 p-10">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-black text-slate-900 italic uppercase tracking-tighter">Directe Invoer</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Plak lead gegevens om de flow te starten</p>
                </div>
              </div>
              <LeadForm onGenerate={(data) => {
                setState(p => ({...p, isLoading: true}));
                handleGenerate(data, 'manual').then(() => {
                  setState(p => ({...p, isLoading: false}));
                });
              }} isLoading={state.isLoading} />
            </section>

            {state.currentLead && (
              <LeadDashboard 
                lead={state.currentLead} 
                onUpdateStatus={(s) => updateLeadStatus(state.currentLead!.id, s)} 
                onUpdateFields={(f) => updateLeadFields(state.currentLead!.id, f)}
              />
            )}
          </div>
        )}

        {state.view === 'sales_pipeline' && (
          <section className="bg-white rounded-[3rem] shadow-sm border border-slate-200 p-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center justify-between mb-10">
                <div>
                  <h2 className="text-4xl font-black text-slate-900 italic uppercase tracking-tighter">Sales Pipeline</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Beheer de status van al je leads</p>
                </div>
             </div>
             <CRMBoard 
                leads={state.history} 
                onSelect={(l) => setState(p => ({...p, currentLead: l, view: 'dashboard'}))}
                onUpdateStatus={updateLeadStatus}
             />
          </section>
        )}

        {state.view === 'crm' && (
          <section className="bg-white rounded-[3rem] shadow-sm border border-slate-200 p-10">
             <div className="flex items-center justify-between mb-10">
                <div>
                  <h2 className="text-4xl font-black text-slate-900 italic uppercase tracking-tighter">CRM Database</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Overzicht van al je contacten</p>
                </div>
             </div>
             <div className="overflow-hidden border border-slate-100 rounded-[2rem]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-8 py-6 text-[11px] font-black uppercase text-slate-500 tracking-widest">Naam</th>
                      <th className="px-8 py-6 text-[11px] font-black uppercase text-slate-500 tracking-widest">E-mailadres</th>
                      <th className="px-8 py-6 text-[11px] font-black uppercase text-slate-500 tracking-widest text-right">Actie</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.history.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-8 py-6 italic font-black text-slate-900 uppercase tracking-tighter text-lg">{lead.summary.name}</td>
                        <td className="px-8 py-6 text-slate-500">{lead.summary.email || 'Geen email'}</td>
                        <td className="px-8 py-6 text-right">
                          <button onClick={() => setState(p => ({...p, currentLead: lead, view: 'dashboard'}))} className="px-6 py-2 bg-slate-100 text-slate-900 rounded-xl text-[10px] font-black uppercase hover:bg-slate-900 hover:text-white transition-all">Bekijk Lead</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             </div>
          </section>
        )}

        {state.view === 'settings' && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <MetaSync 
               onLeadsFetched={handleMetaLeads} 
               isLoading={state.isLoading} 
               isActive={autoSyncActive}
               onToggleActive={(active) => setAutoSyncActive(active)}
               isDisabled={liveCapiActive}
             />

             <CapiManager 
               isActive={liveCapiActive}
               onToggleActive={(active) => setLiveCapiActive(active)}
               isDisabled={autoSyncActive}
             />

             <div className="bg-white p-10 rounded-[3rem] border border-slate-200">
                <h3 className="text-xl font-black uppercase italic mb-6">Systeem Beheer</h3>
                <button onClick={() => { if(confirm('Alle data wissen?')) { setState(p => ({...p, history: [], currentLead: null})); localStorage.clear(); window.location.reload(); }}} className="px-6 py-3 border border-red-200 text-red-500 rounded-xl text-[10px] font-black uppercase hover:bg-red-50 transition-all">Volledige Database Resetten</button>
             </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
