
import React, { useState } from 'react';

interface LeadFormProps {
  onGenerate: (data: string) => void;
  isLoading: boolean;
}

const LeadForm: React.FC<LeadFormProps> = ({ onGenerate, isLoading }) => {
  const [rawData, setRawData] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawData.trim()) return;
    onGenerate(rawData);
  };

  const handleExample = () => {
    setRawData(`Naam: Harmke Pluim-Otten
Leeftijd: 58 jaar
Werk: Gepensioneerd (onderwijs)
Telefoon: +31522281630
Woonplaats: Zwolle
Details: Heeft veel last van haar schouder en onderrug. Wil graag weer pijnvrij kunnen bewegen.`);
  };

  const handleClear = () => {
    setRawData('');
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="relative">
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/10 to-emerald-600/10 rounded-[2.5rem] blur opacity-25 group-focus-within:opacity-100 transition duration-1000"></div>
          <textarea
            id="lead-data"
            value={rawData}
            onChange={(e) => setRawData(e.target.value)}
            placeholder="Plak hier de lead gegevens (bijv: Jan Jansen, 0612345678, Zwolle...)"
            className="relative w-full h-64 p-8 bg-slate-50 border border-slate-200 rounded-[2.5rem] focus:ring-0 focus:border-blue-500 transition-all outline-none resize-none text-slate-900 placeholder:text-slate-300 font-medium text-lg shadow-inner"
          />
          {rawData && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute top-6 right-8 text-[10px] font-black text-slate-300 uppercase tracking-widest hover:text-red-500 transition-colors flex items-center space-x-2"
            >
              <i className="fa-solid fa-trash-can"></i>
              <span>Wissen</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          type="submit"
          disabled={isLoading || !rawData.trim()}
          className={`flex-grow py-6 px-10 rounded-[2rem] font-black text-white transition-all flex items-center justify-center space-x-4 shadow-xl uppercase tracking-widest ${
            isLoading || !rawData.trim()
              ? 'bg-slate-300 cursor-not-allowed shadow-none' 
              : 'bg-slate-900 hover:bg-black hover:-translate-y-1 active:scale-95'
          }`}
        >
          {isLoading ? (
            <><i className="fa-solid fa-circle-notch fa-spin"></i><span>Verwerken...</span></>
          ) : (
            <><i className="fa-solid fa-bolt-lightning text-amber-400"></i><span>Genereer Flow & Scripts</span></>
          )}
        </button>
        
        <button
          type="button"
          onClick={handleExample}
          className="py-6 px-10 rounded-[2rem] font-black text-slate-400 bg-white border border-slate-200 hover:bg-slate-50 transition-all text-[10px] uppercase tracking-widest active:scale-95"
        >
          Voorbeeld
        </button>
      </div>
    </form>
  );
};

export default LeadForm;
