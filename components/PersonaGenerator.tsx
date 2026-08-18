import React, { useState } from 'react';
import { Persona } from '../types';
import { generatePersona } from '../services/geminiService';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';

interface Props {
  onComplete: (persona: Persona) => void;
  initialData: Persona | null;
}

const PersonaGenerator: React.FC<Props> = ({ onComplete, initialData }) => {
  const [niche, setNiche] = useState(initialData?.niche || 'Tech Reviews');
  const [audience, setAudience] = useState(initialData?.audience || 'Gen Z interested in AI');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await generatePersona(niche, audience);
      // Inject the inputs back into the object for persistence
      onComplete({ ...result, niche, audience });
    } catch (e: any) {
      setError(e.message || "Failed to generate persona");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-2">Define Your Creator</h2>
        <p className="text-slate-400">Our AI will craft a unique personality and backstory for your brand.</p>
      </div>

      <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 shadow-xl backdrop-blur-sm">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Content Niche</label>
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition"
              placeholder="e.g. Sustainable Fashion, Crypto News, Vegan Cooking"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Target Audience</label>
            <input
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition"
              placeholder="e.g. Busy moms, College students, Enterprise CTOs"
            />
          </div>

          {error && (
            <div className="bg-red-900/20 text-red-400 p-4 rounded-lg text-sm border border-red-900/50">
              {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" /> Designing Persona...
              </>
            ) : (
              <>
                <Sparkles size={20} /> Generate Persona
              </>
            )}
          </button>
        </div>
      </div>

      {initialData && (
        <div className="mt-8 bg-slate-800 rounded-2xl p-6 border border-slate-700 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h3 className="text-xl font-bold text-emerald-400 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-400 rounded-full"></span>
            Persona Created
          </h3>
          <div className="space-y-4 text-slate-300">
            <div>
              <span className="text-slate-500 text-xs uppercase tracking-wider font-bold block mb-1">Name</span>
              <p className="text-white text-lg font-medium">{initialData.name}</p>
            </div>
            <div>
              <span className="text-slate-500 text-xs uppercase tracking-wider font-bold block mb-1">Tagline</span>
              <p className="italic text-slate-300">"{initialData.tagline}"</p>
            </div>
            <div>
              <span className="text-slate-500 text-xs uppercase tracking-wider font-bold block mb-1">Tone</span>
              <div className="flex gap-2 mt-1">
                {initialData.tone.split(',').map((t, i) => (
                  <span key={i} className="px-2 py-1 bg-slate-700 rounded text-xs text-slate-200">{t.trim()}</span>
                ))}
              </div>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
              <span className="text-slate-500 text-xs uppercase tracking-wider font-bold block mb-1">Backstory</span>
              <p className="text-sm leading-relaxed">{initialData.backstory}</p>
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              onClick={() => onComplete(initialData)} // Propagate to next step
              className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg flex items-center gap-2 transition"
            >
              Continue to Avatar <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonaGenerator;
