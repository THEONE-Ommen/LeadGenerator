
import React, { useState } from 'react';

interface ScriptPreviewProps {
  script: string;
}

const ScriptPreview: React.FC<ScriptPreviewProps> = ({ script }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(script)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-4">
      <div className="relative group">
        <div className="absolute inset-0 bg-emerald-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl -m-2"></div>
        <div className="relative p-5 bg-emerald-50/50 border border-emerald-100 rounded-xl text-slate-800 leading-relaxed whitespace-pre-wrap font-medium min-h-[120px]">
          {script}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={copyToClipboard}
          className="flex items-center justify-center space-x-2 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold hover:bg-slate-50 transition-all active:scale-95 shadow-sm"
        >
          {copied ? (
            <>
              <i className="fa-solid fa-check text-emerald-500"></i>
              <span className="text-emerald-500">Gekopieerd!</span>
            </>
          ) : (
            <>
              <i className="fa-solid fa-copy"></i>
              <span>Kopiëren</span>
            </>
          )}
        </button>

        <button
          onClick={openWhatsApp}
          className="flex items-center justify-center space-x-2 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all active:scale-95 shadow-md"
        >
          <i className="fa-brands fa-whatsapp"></i>
          <span>Open WhatsApp</span>
        </button>
      </div>
      
      <p className="text-[10px] text-slate-400 text-center uppercase tracking-widest font-bold pt-2">
        Tip: Controleer altijd de tekst voordat je het verstuurt
      </p>
    </div>
  );
};

export default ScriptPreview;
