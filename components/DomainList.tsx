import React from 'react';
import { CheckCircle, ShoppingCart } from 'lucide-react';
import { DomainResult } from '../types';

interface DomainListProps {
  title: string;
  domains: DomainResult[];
  onBuy?: (domain: string) => void;
}

export const DomainList: React.FC<DomainListProps> = ({ title, domains, onBuy }) => {
  if (domains.length === 0) return null;

  return (
    <div className="w-full max-w-3xl mx-auto mt-8 animate-fade-in-up">
      <h3 className="text-lg font-semibold text-slate-700 mb-4 px-2">{title}</h3>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {domains.map((d, idx) => (
          <div 
            key={d.domain} 
            className={`flex items-center justify-between p-4 hover:bg-slate-50 transition-colors ${
              idx !== domains.length - 1 ? 'border-b border-slate-100' : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="bg-emerald-100 p-1.5 rounded-full">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="flex flex-col">
                <span className="text-slate-900 font-medium text-lg">{d.domain}</span>
                <span className="text-emerald-600 text-xs font-semibold tracking-wide uppercase">Available</span>
              </div>
            </div>
            <button 
              onClick={() => onBuy?.(d.domain)}
              className="text-slate-400 hover:text-sky-600 p-2 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};