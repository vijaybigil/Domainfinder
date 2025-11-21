import React, { useState } from 'react';
import { Search, Globe, Zap, Shield, Loader2, AlertCircle } from 'lucide-react';
import { FeatureCard } from './components/FeatureCard';
import { DomainList } from './components/DomainList';
import { NotificationModal } from './components/NotificationModal';
import { checkDomainAvailability, generateAlternatives, generateBrandSuggestions } from './services/domainService';
import { DomainResult } from './types';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  
  // State for domain checks
  const [exactMatch, setExactMatch] = useState<DomainResult | null>(null);
  const [alternatives, setAlternatives] = useState<DomainResult[]>([]);
  
  // State for keyword suggestions
  const [brandSuggestions, setBrandSuggestions] = useState<DomainResult[]>([]);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDomain, setModalDomain] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    setSearched(true);
    setExactMatch(null);
    setAlternatives([]);
    setBrandSuggestions([]);

    try {
      const isDomain = input.includes('.');

      if (isDomain) {
        // 1. Check exact match
        const isAvailable = await checkDomainAvailability(input);
        setExactMatch({ domain: input, available: isAvailable });

        // 2. If unavailable, generate alternatives
        if (!isAvailable) {
          const alts = await generateAlternatives(input);
          setAlternatives(alts);
        }
      } else {
        // Keyword search -> Generate brand suggestions (Python + Gemini logic)
        const suggestions = await generateBrandSuggestions(input);
        setBrandSuggestions(suggestions);
      }
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setLoading(false);
    }
  };

  const openNotification = (domain: string) => {
    setModalDomain(domain);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Notification Modal */}
      <NotificationModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        domain={modalDomain} 
      />

      <main className="flex-grow flex flex-col items-center pt-20 pb-12 px-4 sm:px-6 lg:px-8">
        
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-12">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-4">
            Discover Available Domains <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-600">
              In Seconds
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Check domain availability, get creative suggestions, and secure your perfect web address today.
          </p>
        </div>

        {/* Search Input */}
        <div className="w-full max-w-2xl relative z-10 mb-16">
          <form onSubmit={handleSearch} className="relative flex items-center shadow-xl shadow-sky-100/50 rounded-full bg-white p-2 border border-slate-200 focus-within:border-sky-300 focus-within:ring-4 focus-within:ring-sky-100 transition-all duration-300">
            <Search className="absolute left-6 text-slate-400 w-6 h-6" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter domain or brand name (e.g., mysite.com or mybrand)"
              className="w-full bg-transparent pl-14 pr-4 py-3 text-lg text-slate-700 placeholder-slate-400 outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-sky-300 hover:bg-sky-400 text-white font-semibold px-8 py-3 rounded-full transition-all duration-200 shadow-md hover:shadow-lg whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
              style={{ backgroundColor: '#8fd3f4', backgroundImage: 'linear-gradient(160deg, #8fd3f4 0%, #84c0ec 100%)' }}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Check Availability'}
            </button>
          </form>
        </div>

        {/* Results Section */}
        {searched && !loading && (
          <div className="w-full max-w-4xl space-y-8 mb-20">
            
            {/* Exact Match Result */}
            {exactMatch && (
              <div className={`p-6 rounded-xl border-2 text-center transition-all ${
                exactMatch.available 
                  ? 'bg-emerald-50 border-emerald-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                <h2 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
                  {exactMatch.domain}
                  {exactMatch.available ? (
                    <span className="text-emerald-600 flex items-center gap-1 text-sm bg-emerald-100 px-3 py-1 rounded-full">
                      Available
                    </span>
                  ) : (
                     <span className="text-red-600 flex items-center gap-1 text-sm bg-red-100 px-3 py-1 rounded-full">
                      Taken
                    </span>
                  )}
                </h2>
                
                {!exactMatch.available && (
                   <div className="mt-4">
                     <p className="text-red-700 mb-4">This domain is currently unavailable.</p>
                     <button 
                       onClick={() => openNotification(exactMatch.domain)}
                       className="inline-flex items-center gap-2 text-sm font-medium text-red-700 hover:text-red-800 bg-red-100 hover:bg-red-200 px-4 py-2 rounded-lg transition-colors"
                     >
                       <AlertCircle className="w-4 h-4" />
                       Get notified when available
                     </button>
                   </div>
                )}
                {exactMatch.available && (
                  <p className="text-emerald-700">Great choice! It's ready for you.</p>
                )}
              </div>
            )}

            {/* Alternatives List (if exact match failed) */}
            <DomainList 
              title="We found these alternatives for you" 
              domains={alternatives} 
            />

            {/* Brand Suggestions (if keyword search) */}
            <DomainList 
              title="Recommended available domains" 
              domains={brandSuggestions} 
            />
            
            {/* Empty State */}
            {!exactMatch && alternatives.length === 0 && brandSuggestions.length === 0 && (
              <div className="text-center text-slate-500 py-10">
                <p>No available domains found for your search. Try a different keyword!</p>
              </div>
            )}
          </div>
        )}

        {/* Feature Cards (Hidden when results are shown to keep UI clean, or keep them if desired. Keeping them per screenshot usually implies landing page state) */}
        {!searched && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto w-full px-2">
            <FeatureCard 
              icon={<Globe className="w-8 h-8" />}
              title="Instant Availability"
              description="Check domain availability in real-time across multiple TLDs."
            />
            <FeatureCard 
              icon={<Zap className="w-8 h-8" />}
              title="Smart Suggestions"
              description="Get creative alternatives when your ideal domain is taken."
            />
            <FeatureCard 
              icon={<Shield className="w-8 h-8" />}
              title="Get Notified"
              description="Receive alerts when unavailable domains become available."
            />
          </div>
        )}
      </main>

      <footer className="py-6 text-center text-slate-400 text-sm">
        <p>Built with Gemini API & React</p>
      </footer>
    </div>
  );
};

export default App;