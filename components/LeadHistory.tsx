
import React from 'react';
import { LeadData } from '../types';

interface LeadHistoryProps {
  items: LeadData[];
  onDelete: (id: string) => void;
  onSelect: (lead: LeadData) => void;
}

const LeadHistory: React.FC<LeadHistoryProps> = ({ items, onDelete, onSelect }) => {
  if (items.length === 0) {
    return (
      <div className="text-center py-10 opacity-50">
        <i className="fa-solid fa-box-open text-3xl mb-2 text-slate-300"></i>
        <p className="text-[10px] font-black uppercase tracking-widest">Lege inbox</p>
      </div>
    );
  }

  const getStatusInfo = (status: LeadData['status']) => {
    switch (status) {
      case 'new': return { color: 'bg-blue-500', action: 'Bellen / WhatsApp' };
      case 'niet_opgenomen': return { color: 'bg-red-500', action: 'Stuur "niet opgenomen" bericht' };
      case 'foutief_telefoonnummer': return { color: 'bg-slate-800', action: 'Wachten op correcte nummer' };
      case 'later_terugbellen': return { color: 'bg-amber-400', action: 'Later terugbellen' };
      case 'twijfel': return { color: 'bg-orange-500', action: 'Opvolgen via WhatsApp' };
      case 'gepland': return { color: 'bg-purple-600', action: 'Voorbereiden op Pijncheck' };
      case 'klant': return { color: 'bg-emerald-600', action: 'Klant geworden!' };
      case 'geen_klant': return { color: 'bg-slate-400', action: 'Gearchiveerd' };
      case 'upsale': return { color: 'bg-pink-500', action: 'Upsale inplannen' };
      default: return { color: 'bg-slate-300', action: 'Onbekend' };
    }
  };

  return (
    <div className="space-y-4 overflow-y-auto max-h-[65vh] pr-2 custom-scrollbar">
      {items.map((item) => {
        const statusInfo = getStatusInfo(item.status);
        const isPijn = item.campaignType === 'no-more-pain';
        const isMeta = item.source === 'meta';
        
        return (
          <div 
            key={item.id}
            onClick={() => onSelect(item)}
            className="group p-5 bg-white border border-slate-100 rounded-3xl hover:border-blue-300 hover:shadow-xl transition-all cursor-pointer relative"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex flex-col truncate pr-6">
                <div className="flex items-center space-x-2 mb-1">
                  <span className={`w-2 h-2 rounded-full ${statusInfo.color} ${item.status === 'new' ? 'animate-pulse' : ''}`}></span>
                  <span className="font-black text-slate-900 text-[13px] truncate uppercase tracking-tighter">
                    {item.summary.name}
                  </span>
                </div>
                <div className="flex gap-2 items-center">
                  <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${isPijn ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    {isPijn ? 'NO MORE PAIN' : 'GET LEANER'}
                  </span>
                  {isMeta && (
                    <span className="text-[10px] text-[#1877F2]">
                      <i className="fa-brands fa-facebook-f"></i>
                    </span>
                  )}
                </div>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all"
              >
                <i className="fa-solid fa-trash-can text-xs"></i>
              </button>
            </div>
            
            <div className="bg-slate-50/50 rounded-2xl p-3 border border-slate-100/50 mb-3">
               <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Actie:</p>
               <p className={`text-[10px] font-bold ${item.status === 'geen_klant' || item.status === 'klant' ? 'text-slate-400' : 'text-blue-600 uppercase'}`}>
                 {statusInfo.action}
               </p>
            </div>
            
            <div className="flex items-center justify-between text-[8px] font-black text-slate-300 uppercase tracking-widest">
              <span>{new Date(item.timestamp).toLocaleDateString()}</span>
              <span>{isMeta ? 'Meta Ads' : 'Handmatig'}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default LeadHistory;
