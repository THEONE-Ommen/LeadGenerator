
import React, { useState } from 'react';
import { LeadData } from '../types';

const ScriptActionArea: React.FC<{
  title: string;
  icon: string;
  color: string;
  text: string;
  onCopy: (t: string) => void;
  onSend: (t: string) => void;
  isCopied: boolean;
  recipientName: string;
  actionLabel?: string;
  children?: React.ReactNode;
}> = ({ title, icon, color, text, onCopy, onSend, isCopied, recipientName, actionLabel, children }) => {
  const colorMap: Record<string, string> = { 
    blue: 'bg-blue-600', 
    emerald: 'bg-emerald-600', 
    red: 'bg-red-600', 
    purple: 'bg-purple-600',
    sky: 'bg-sky-500',
    slate: 'bg-slate-900'
  };
  
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="flex justify-between items-center pb-4 border-b border-slate-100">
        <h4 className="text-xl font-black text-slate-900 tracking-tighter uppercase italic flex items-center">
          <i className={`${icon.startsWith('fa-brands') ? '' : 'fa-solid'} ${icon} mr-3 text-blue-600`}></i>
          {title}
        </h4>
        <button onClick={() => onCopy(text)} className="text-[10px] font-black text-slate-400 uppercase hover:text-blue-600 transition-colors">
          {isCopied ? 'Gekopieerd!' : 'Kopieer tekst'}
        </button>
      </div>

      {children && (
        <div className="bg-slate-50 border border-slate-200 rounded-[2rem] p-8 mb-4 shadow-inner">
          {children}
        </div>
      )}

      <div className="bg-slate-50 border border-slate-100 rounded-[1.5rem] p-8 text-slate-800 font-medium italic text-sm shadow-inner leading-relaxed whitespace-pre-wrap">
        {text}
      </div>
      
      <button 
        onClick={() => onSend(text)} 
        className={`w-full py-5 ${colorMap[color] || 'bg-slate-900'} text-white rounded-2xl font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all flex items-center justify-center space-x-3 hover:brightness-110`}
      >
        <i className={`${icon.startsWith('fa-brands') ? '' : 'fa-solid'} ${icon}`}></i>
        <span>{actionLabel || `Stuur naar ${recipientName}`}</span>
      </button>
    </div>
  );
};

interface LeadDashboardProps {
  lead: LeadData;
  onUpdateStatus: (status: LeadData['status']) => void;
  onUpdateFields: (fields: Partial<LeadData['summary']>) => void;
}

const LeadDashboard: React.FC<LeadDashboardProps> = ({ lead, onUpdateStatus, onUpdateFields }) => {
  const isPijn = lead.campaignType === 'no-more-pain';
  const hasPhone = lead.summary.phone && lead.summary.phone !== 'Geen nummer';
  const hasEmail = lead.summary.email && lead.summary.email !== 'n.v.t.' && lead.summary.email.includes('@');

  const [activeTab, setActiveTab] = useState<'call' | 'whatsapp' | 'noanswer' | 'appointment' | 'email' | 'wrong_number'>(hasPhone ? 'call' : 'email');
  const [copied, setCopied] = useState(false);
  const [phoneCopied, setPhoneCopied] = useState(false);

  // States voor de afspraak-planner
  const [apptTime, setApptTime] = useState('10:00');
  const [apptLocation, setApptLocation] = useState(lead.summary.suggestedLocation || 'Ommen');
  const [apptTrainer, setApptTrainer] = useState('Jan');

  const trainers = ['Jan', 'Elmar', 'Wesley', 'Brandon', 'Lucia', 'Koen', 'Adelina', 'Lisanne', 'Tom'];
  const workOptions = ['Ondernemer', 'Professional', 'Pensionado', 'Werkloos'];
  
  // Tijdstippen genereren (07:00 - 21:00, elke 15 min)
  const timeOptions = [];
  for (let h = 7; h <= 21; h++) {
    for (let m = 0; m < 60; m += 15) {
      const time = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
      timeOptions.push(time);
    }
  }

  const copyPhone = () => {
    if (!hasPhone) return;
    navigator.clipboard.writeText(lead.summary.phone);
    setPhoneCopied(true);
    setTimeout(() => setPhoneCopied(false), 2000);
  };

  const sendWhatsApp = (text: string, newStatus?: LeadData['status']) => {
    const url = `https://wa.me/${lead.summary.phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    if (newStatus) onUpdateStatus(newStatus);
  };

  const sendEmail = (text: string, newStatus?: LeadData['status'], customSubject?: string) => {
    const subject = encodeURIComponent(customSubject || `Betreft: Aanvraag THE ONE - ${isPijn ? 'Pijnvrij Traject' : 'Get Leaner Programma'}`);
    const body = encodeURIComponent(text);
    const url = `mailto:${lead.summary.email}?subject=${subject}&body=${body}`;
    window.location.href = url;
    if (newStatus) onUpdateStatus(newStatus);
  };

  // Helper om voornaam te pakken
  const firstName = lead.summary.name.split(' ')[0].split(':')[0].trim();

  const generateConfirmationMsg = () => {
    const type = isPijn ? 'gratis Pijncheck' : 'vrijblijvende Intake';
    const address = apptLocation === 'Ommen' ? 'Nieuwelandstraat 8a' : 'Dokter van Lookeren Campagneweg 2a';
    const clothingInstruction = isPijn ? '\n\nZorg dat je voor de check makkelijk zittende sportkleding aantrekt.' : '';
    
    return `Hoi ${firstName}, je afspraak voor de ${type} bij THE ONE staat genoteerd op om ${apptTime} uur met ${apptTrainer} op onze locatie in ${apptLocation} (${address})!${clothingInstruction}\n\nTot dan!`;
  };

  const generateWrongNumberEmail = () => {
    return `Beste ${firstName},\n\nWe ontvingen je aanvraag voor het ${isPijn ? 'Pijnvrij' : 'Get Leaner'} traject bij THE ONE. Helaas lijkt het opgegeven telefoonnummer niet te kloppen.\n\nZou je ons je juiste nummer kunnen sturen? Dan nemen we even contact met je op om een afspraak in te plannen.\n\nMet sportieve groet,\nTeam THE ONE`;
  };

  const generateInitialEmail = () => {
    return `Beste ${firstName},\n\nBedankt voor je interesse in THE ONE! Ik zag je aanvraag voor ons ${isPijn ? 'Pijnvrij' : 'Get Leaner'} traject.\n\nIk probeerde je telefonisch te bereiken om even kort af te stemmen, maar dat lukte nog niet. Wanneer schikt het jou om even 2 minuten te bellen?\n\nMet vriendelijke groet,\nTeam THE ONE`;
  };

  const tabs = hasPhone ? [
    { id: 'call', icon: 'fa-phone-volume', label: 'Bel Script' },
    { id: 'wrong_number', icon: 'fa-triangle-exclamation', label: 'Foutief Nr' },
    { id: 'whatsapp', icon: 'fa-whatsapp', label: 'WhatsApp' },
    { id: 'noanswer', icon: 'fa-phone-slash', label: 'Gemist' },
    { id: 'appointment', icon: 'fa-calendar-check', label: isPijn ? 'Pijncheck' : 'Intake' },
  ] : [
    { id: 'email', icon: 'fa-envelope', label: 'E-mail Concept' },
    { id: 'appointment', icon: 'fa-calendar-check', label: 'Bevestiging Mail' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* CRM HEADER */}
      <div className="bg-[#020617] rounded-[2.5rem] p-10 text-white shadow-2xl relative border-t-4 border-blue-600 overflow-hidden">
        <div className="absolute top-8 right-10">
           <div className="bg-white/5 border border-white/10 backdrop-blur-md px-6 py-3 rounded-2xl flex flex-col items-center">
              <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest mb-1">Conversie</span>
              <span className="text-2xl font-black italic tracking-tighter text-blue-400">{lead.summary.leadScore || 85}%</span>
           </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-8 relative z-10">
          <div className="space-y-4 w-full">
            <div className="flex items-center space-x-3">
              <span className="text-[9px] font-black bg-blue-600 px-4 py-1.5 rounded-full uppercase tracking-widest">
                {isPijn ? 'NO MORE PAIN' : 'GET LEANER'}
              </span>
              <span className="text-[9px] font-black bg-white/10 px-4 py-1.5 rounded-full uppercase tracking-widest">
                LOCATIE: {lead.summary.suggestedLocation}
              </span>
            </div>
            <h3 className="text-6xl md:text-7xl font-black tracking-tighter italic uppercase leading-none truncate max-w-[80%]">{lead.summary.name}</h3>
            <p className="text-blue-400 text-sm font-black uppercase tracking-widest italic flex items-center">
              <i className="fa-solid fa-brain mr-2"></i>
              AI Inzicht: {lead.summary.aiInsights}
            </p>
          </div>
        </div>
      </div>

      {/* INFO CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border-2 border-slate-200 p-6 rounded-[2.2rem] shadow-sm flex flex-col space-y-3">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Leeftijd</p>
          <input 
            value={lead.summary.age || ''}
            onChange={(e) => onUpdateFields({ age: e.target.value })}
            className="w-full bg-slate-50 border-none px-4 py-2 text-xl font-black text-slate-900 outline-none uppercase tracking-tighter rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all"
          />
        </div>

        <div className="bg-white border-2 border-slate-200 p-6 rounded-[2.2rem] shadow-sm flex flex-col space-y-3">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Woonplaats</p>
          <p className="text-lg font-black text-slate-900 uppercase tracking-tighter px-4 py-2 bg-slate-50 rounded-xl truncate">{lead.summary.location}</p>
        </div>

        <div className="bg-slate-50 border border-slate-200 p-6 rounded-[2.2rem] shadow-sm flex flex-col space-y-3 relative overflow-hidden">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Telefoon</p>
          <div className="flex items-center justify-between bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm">
            <p className="text-lg font-black text-slate-900 uppercase tracking-tighter truncate">{lead.summary.phone}</p>
            {hasPhone && (
              <button 
                onClick={copyPhone}
                className={`ml-2 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${phoneCopied ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400 hover:text-blue-600'}`}
              >
                <i className={`fa-solid ${phoneCopied ? 'fa-check' : 'fa-copy'} text-xs`}></i>
              </button>
            )}
          </div>
        </div>

        <div className="bg-white border-2 border-slate-200 p-6 rounded-[2.2rem] shadow-sm flex flex-col space-y-3">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Werk</p>
          <select 
            value={lead.summary.work || ''}
            onChange={(e) => onUpdateFields({ work: e.target.value })}
            className="w-full bg-slate-50 border-none px-4 py-2 text-base font-black text-slate-900 outline-none uppercase tracking-tighter rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all h-[44px]"
          >
            <option value="">Selecteer werk...</option>
            {workOptions.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white border-2 border-slate-200 p-8 rounded-[2.5rem] shadow-sm">
         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Inzending Details</p>
         <p className="text-xl font-medium text-slate-800 italic leading-relaxed">
            "{lead.summary.miniSummary || 'Geen details beschikbaar'}"
         </p>
      </div>

      {/* MAIN DASHBOARD TABS */}
      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-200 overflow-hidden flex flex-col lg:flex-row min-h-[600px]">
        <aside className="w-full lg:w-72 bg-slate-50 border-r border-slate-100 p-8 space-y-2">
          {tabs.map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id as any)} className={`w-full flex items-center space-x-4 px-6 py-4 rounded-2xl text-[11px] font-black uppercase transition-all ${activeTab === item.id ? 'bg-white text-slate-950 shadow-xl border border-slate-100' : 'text-slate-400 hover:bg-slate-100'}`}>
              <i className={`fa-solid ${item.id === 'whatsapp' ? 'fa-brands fa-whatsapp' : item.icon} text-lg ${activeTab === item.id ? 'text-blue-600' : ''}`}></i>
              <span>{item.label}</span>
            </button>
          ))}
        </aside>
        
        <div className="flex-1 p-10 md:p-14">
          {activeTab === 'call' && hasPhone && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <h4 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Bel Script Strategy</h4>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Focus op empathie en direct inplannen.</p>
              {['opening', 'exploration', 'empathy', 'cta'].map((key) => (
                <div key={key} className="space-y-2">
                  <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{key}</p>
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 italic font-medium text-slate-900 shadow-inner">"{(lead.callScriptStructured as any)[key]}"</div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'wrong_number' && (
            <div className="animate-in fade-in duration-500">
              <ScriptActionArea 
                title="Foutief Telefoonnummer" 
                icon="fa-triangle-exclamation" 
                color="slate" 
                text={generateWrongNumberEmail()} 
                onCopy={(t) => {navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 2000)}} 
                onSend={(t) => hasEmail ? sendEmail(t, 'foutief_telefoonnummer', 'Onjuist telefoonnummer bij aanvraag THE ONE') : alert('Geen email beschikbaar')} 
                isCopied={copied} 
                recipientName={lead.summary.name}
                actionLabel="Markeer & Stuur Email"
              />
            </div>
          )}
          
          {activeTab === 'noanswer' && hasPhone && (
            <div className="animate-in fade-in duration-500">
              <ScriptActionArea 
                title="Niet Opgenomen" 
                icon="fa-phone-slash" 
                color="red" 
                text={lead.noAnswerWhatsApp} 
                onCopy={(t) => {navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 2000)}} 
                onSend={(t) => sendWhatsApp(t, 'niet_opgenomen')} 
                isCopied={copied} 
                recipientName={lead.summary.name} 
                actionLabel="Markeer & Stuur WhatsApp"
              />
            </div>
          )}

          {activeTab === 'whatsapp' && hasPhone && (
            <div className="animate-in fade-in duration-500">
              <ScriptActionArea 
                title="WhatsApp Direct" 
                icon="fa-brands fa-whatsapp" 
                color="emerald" 
                text={lead.whatsAppMessage} 
                onCopy={(t) => {navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 2000)}} 
                onSend={(t) => sendWhatsApp(t)} 
                isCopied={copied} 
                recipientName={lead.summary.name} 
                actionLabel="Open WhatsApp Chat"
              />
            </div>
          )}

          {activeTab === 'email' && (
            <div className="animate-in fade-in duration-500">
              <ScriptActionArea 
                title="E-mail Concept" 
                icon="fa-envelope" 
                color="blue" 
                text={generateInitialEmail()} 
                onCopy={(t) => {navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 2000)}} 
                onSend={(t) => sendEmail(t, 'new', 'Je aanvraag bij THE ONE Performance & Rehab')} 
                isCopied={copied} 
                recipientName={lead.summary.name}
                actionLabel="Verstuur E-mail"
              />
            </div>
          )}

          {activeTab === 'appointment' && (
            <div className="animate-in fade-in duration-500">
              <ScriptActionArea 
                title={isPijn ? "Bevestiging Pijncheck" : "Bevestiging Intake"}
                icon="fa-calendar-check" 
                color="purple" 
                text={generateConfirmationMsg()} 
                onCopy={(t) => {navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 2000)}} 
                onSend={(t) => hasPhone ? sendWhatsApp(t, 'gepland') : sendEmail(t, 'gepland')} 
                isCopied={copied} 
                recipientName={lead.summary.name}
                actionLabel={hasPhone ? "Bevestig via WhatsApp" : "Bevestig via Email"}
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex flex-col space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Tijdstip</label>
                    <select 
                      value={apptTime} 
                      onChange={(e) => setApptTime(e.target.value)} 
                      className="w-full bg-white border-2 border-slate-200 rounded-2xl py-4 px-5 text-base font-medium text-slate-900 focus:border-blue-500 outline-none transition-all shadow-sm h-[64px]" 
                    >
                      {timeOptions.map(time => (
                        <option key={time} value={time}>{time}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Locatie</label>
                    <select 
                      value={apptLocation} 
                      onChange={(e) => setApptLocation(e.target.value as any)} 
                      className="w-full bg-white border-2 border-slate-200 rounded-2xl py-4 px-5 text-base font-medium text-slate-900 focus:border-blue-500 outline-none transition-all shadow-sm h-[64px]"
                    >
                      <option value="Ommen">Ommen</option>
                      <option value="Zwolle">Zwolle</option>
                    </select>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Trainer</label>
                    <select 
                      value={apptTrainer} 
                      onChange={(e) => setApptTrainer(e.target.value)} 
                      className="w-full bg-white border-2 border-slate-200 rounded-2xl py-4 px-5 text-base font-medium text-slate-900 focus:border-blue-500 outline-none transition-all shadow-sm h-[64px]"
                    >
                      {trainers.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </ScriptActionArea>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeadDashboard;
