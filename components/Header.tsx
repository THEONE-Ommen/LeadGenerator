
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
            <i className="fa-solid fa-bolt-lightning text-xl"></i>
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 leading-tight tracking-tighter uppercase">THE ONE</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Lead Generator</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4 md:space-x-6 text-sm font-medium text-slate-600">
          <span className="hidden md:inline-block bg-slate-900 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
            Expert Mode
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
