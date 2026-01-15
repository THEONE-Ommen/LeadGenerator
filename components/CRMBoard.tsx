
import React from 'react';
import { LeadData } from '../types';

interface CRMBoardProps {
  leads: LeadData[];
  onSelect: (lead: LeadData) => void;
  onUpdateStatus: (id: string, status: LeadData['status']) => void;
}

const CRMBoard: React.FC<CRMBoardProps> = ({ leads, onSelect, onUpdateStatus }) => {
  const columns: { id: LeadData['status']; label: string; color: string }[] = [
    { id: 'new', label: 'Nieuwe lead', color: 'bg-blue-600' },
    { id: 'niet_opgenomen', label: 'Niet opgenomen', color: 'bg-red-500' },
    { id: 'foutief_telefoonnummer', label: 'Foutief nummer', color: 'bg-slate-800' },
    { id: 'later_terugbellen', label: 'Later terugbellen', color: 'bg-amber-400' },
    { id: 'twijfel', label: 'Twijfel (Whatsapp)', color: 'bg-orange-500' },
    { id: 'gepland', label: 'Pijncheck / Intake', color: 'bg-purple-600' },
    { id: 'klant', label: 'Klant geworden', color: 'bg-emerald-600' },
    { id: 'geen_klant', label: 'Geen klant', color: 'bg-slate-400' },
    { id: 'upsale', label: 'Upsale', color: 'bg-pink-500' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
      {columns.map((col) => {
        const colLeads = leads.filter((l) => l.status === col.id);
        return (
          <div key={col.id} className="flex flex-col space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-500 flex items-center">
                <span className={`w-3 h-3 rounded-full ${col.color} mr-3 shadow-sm`}></span>
                {col.label}
                <span className="ml-2 text-slate-300 font-bold">({colLeads.length})</span>
              </h3>
            </div>
            
            <div className="bg-slate-100/40 rounded-[2.5rem] p-5 flex-1 border border-slate-200/50 space-y-4 min-h-[200px]">
              {colLeads.map((lead) => {
                const isPijn = lead.campaignType === 'no-more-pain';
                const isSynced = lead.externalSyncStatus === 'synced';
                const syncFailed = lead.externalSyncStatus === 'failed';

                return (
                  <div 
                    key={lead.id} 
                    onClick={() => onSelect(lead)}
                    className="bg-white p-6 rounded-[1.8rem] shadow-sm border border-slate-200 hover:shadow-xl hover:border-blue-400 transition-all cursor-pointer group relative"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-[13px] font-black text-slate-900 uppercase truncate pr-4">{lead.summary.name}</h4>
                      <div className="flex items-center space-x-2">
                        {isSynced && <i className="fa-solid fa-cloud-check text-blue-500 text-[10px]" title="Gesynct met Meta CAPI"></i>}
                        {syncFailed && <i className="fa-solid fa-cloud-exclamation text-red-400 text-[10px]" title="Sync mislukt"></i>}
                        <span className="text-[9px] font-black px-2 py-1 rounded-lg bg-slate-50 text-slate-500 border border-slate-100">
                          {lead.summary.leadScore || 85}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-3">
                      {col.id === 'gepland' && (
                        <div className={`text-[8px] font-black uppercase px-2 py-1 rounded-full ${isPijn ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                          {isPijn ? 'Pijncheck' : 'Intake'}
                        </div>
                      )}
                      <div className="text-[8px] font-black uppercase px-2 py-1 rounded-full bg-slate-50 text-slate-400">
                        {lead.summary.location}
                      </div>
                    </div>
                    
                    <p className="text-[11px] text-slate-500 font-medium line-clamp-2 italic mb-4 leading-relaxed">
                      "{lead.summary.miniSummary || 'Nieuwe lead via THE ONE'}"
                    </p>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                      <span className="text-[8px] font-black text-slate-300 uppercase italic">
                        {new Date(lead.timestamp).toLocaleDateString()}
                      </span>
                      
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest px-2">
                        {lead.summary.phone}
                      </span>

                      <div className="flex items-center space-x-2">
                        {lead.source === 'meta' ? (
                          <div className="flex items-center space-x-1">
                            <i className="fa-brands fa-facebook-f text-[10px] text-[#1877F2]"></i>
                            <span className="text-[8px] font-black text-[#1877F2] uppercase">Meta</span>
                          </div>
                        ) : (
                          <span className="text-[8px] font-black text-slate-300 uppercase">Handmatig</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {colLeads.length === 0 && (
                 <div className="h-24 border-2 border-dashed border-slate-200 rounded-[1.8rem] flex items-center justify-center">
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Geen leads in deze fase</span>
                 </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CRMBoard;
