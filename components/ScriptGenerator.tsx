import React, { useState } from 'react';
import { Persona, Script, ScriptScene } from '../types';
import { generateScript } from '../services/geminiService';
import { FileText, Clock, Video, Loader2, ArrowRight } from 'lucide-react';

interface Props {
  persona: Persona;
  onComplete: (script: Script) => void;
  initialScript: Script | null;
}

const ScriptGenerator: React.FC<Props> = ({ persona, onComplete, initialScript }) => {
  const [topic, setTopic] = useState('Top 3 mistakes beginners make');
  const [script, setScript] = useState<Script | null>(initialScript);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await generateScript(persona, topic);
      setScript(result);
    } catch (e: any) {
      setError(e.message || "Failed to generate script");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 h-[calc(100vh-140px)] flex flex-col md:flex-row gap-6">
      
      {/* Left Panel: Inputs */}
      <div className="w-full md:w-1/3 flex flex-col gap-4">
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
          <h2 className="text-xl font-bold text-white mb-4">Content Strategy</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-300 mb-2">Video Topic</label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none"
              placeholder="What is this video about?"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <FileText size={18} />}
            {script ? 'Regenerate Script' : 'Generate Script'}
          </button>
           {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
        </div>

        {script && (
           <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800 flex-1 flex flex-col justify-end">
             <div className="mb-6">
               <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Metadata</h3>
               <p className="text-white font-medium mb-1">{script.title}</p>
               <div className="flex flex-wrap gap-2">
                 {script.hashtags.map((tag, i) => (
                   <span key={i} className="text-xs text-blue-400">{tag}</span>
                 ))}
               </div>
             </div>
             <button
               onClick={() => script && onComplete(script)}
               className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-lg flex items-center justify-center gap-2 font-medium shadow-lg shadow-emerald-900/20"
             >
               Approve & Next <ArrowRight size={18} />
             </button>
           </div>
        )}
      </div>

      {/* Right Panel: Script Preview */}
      <div className="w-full md:w-2/3 bg-white rounded-xl overflow-hidden shadow-2xl flex flex-col">
        <div className="bg-slate-100 p-4 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-bold text-slate-700 flex items-center gap-2">
             <FileText size={18} className="text-slate-400"/> Script Preview
          </h3>
          {script && (
            <span className="text-xs font-mono bg-slate-200 px-2 py-1 rounded text-slate-600">
               ~{script.scenes.reduce((acc, s) => acc + s.duration, 0)}s Duration
            </span>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-4">
          {!script ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <FileText size={48} className="mb-4 opacity-20" />
              <p>Generate a script to view the breakdown</p>
            </div>
          ) : (
            <>
               <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg mb-6">
                 <span className="text-blue-500 text-xs font-bold uppercase tracking-wider block mb-1">Visual Hook (0-3s)</span>
                 <p className="text-blue-900 font-bold text-lg">"{script.hook}"</p>
               </div>
               
               {script.scenes.map((scene, idx) => (
                 <SceneCard key={idx} scene={scene} index={idx} />
               ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const SceneCard: React.FC<{ scene: ScriptScene, index: number }> = ({ scene, index }) => (
  <div className="flex gap-4 p-4 bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex flex-col items-center gap-1 min-w-[60px]">
      <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-bold border border-slate-200">
        {index + 1}
      </span>
      <div className="h-full w-0.5 bg-slate-100"></div>
    </div>
    
    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <div className="flex items-center gap-2 mb-2">
           <Video size={14} className="text-purple-500" />
           <span className="text-xs font-bold text-slate-400 uppercase">Visual</span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-2 rounded border border-slate-100">
          {scene.visual}
        </p>
        <div className="mt-2 flex gap-2">
           <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded border border-slate-200">{scene.camera}</span>
        </div>
      </div>
      
      <div>
        <div className="flex items-center gap-2 mb-2">
           <Clock size={14} className="text-blue-500" />
           <span className="text-xs font-bold text-slate-400 uppercase">Audio ({scene.duration}s)</span>
        </div>
        <p className="text-sm text-slate-800 font-medium font-serif leading-relaxed italic">
          "{scene.dialogue}"
        </p>
      </div>
    </div>
  </div>
);

export default ScriptGenerator;
