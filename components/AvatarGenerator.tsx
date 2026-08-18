import React, { useState } from 'react';
import { Persona } from '../types';
import { generateAvatar } from '../services/geminiService';
import { Image as ImageIcon, Loader2, CheckCircle } from 'lucide-react';

interface Props {
  persona: Persona;
  onComplete: (imageUrl: string) => void;
  initialImage: string | null;
}

const AvatarGenerator: React.FC<Props> = ({ persona, onComplete, initialImage }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [image, setImage] = useState<string | null>(initialImage);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const url = await generateAvatar(persona.visualPrompt);
      setImage(url);
    } catch (e: any) {
      setError(e.message || "Failed to generate avatar");
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirm = () => {
    if (image) onComplete(image);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 grid md:grid-cols-2 gap-8 items-start">
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Visualize {persona.name}</h2>
          <p className="text-slate-400">Generate a consistent AI avatar based on the persona's visual profile.</p>
        </div>

        <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
          <h3 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wider">Visual Profile</h3>
          <p className="text-slate-300 text-sm leading-relaxed mb-6 bg-slate-900 p-4 rounded-lg border border-slate-800">
            {persona.visualPrompt}
          </p>
          
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" /> Rendering...
              </>
            ) : (
              <>
                <ImageIcon size={20} /> Generate New Variation
              </>
            )}
          </button>
           {error && (
            <p className="text-red-400 text-sm mt-3 text-center">{error}</p>
          )}
        </div>
      </div>

      <div className="relative group">
        <div className="aspect-[9/16] w-full bg-black rounded-2xl overflow-hidden border-2 border-slate-800 shadow-2xl relative">
          {image ? (
            <img 
              src={image} 
              alt="Generated Avatar" 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 bg-slate-900">
              <ImageIcon size={48} className="mb-4 opacity-50" />
              <p>No avatar generated yet</p>
            </div>
          )}
          
          {isLoading && (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center backdrop-blur-sm z-10">
              <Loader2 className="animate-spin text-indigo-400 mb-2" size={40} />
              <span className="text-indigo-200 font-medium">Synthesizing image...</span>
            </div>
          )}
        </div>

        {image && !isLoading && (
          <div className="mt-6 flex justify-end">
             <button
              onClick={handleConfirm}
              className="w-full md:w-auto px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center justify-center gap-2 font-medium shadow-lg shadow-emerald-900/20 transition-all"
            >
              <CheckCircle size={20} /> Confirm Avatar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AvatarGenerator;
