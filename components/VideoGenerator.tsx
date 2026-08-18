import React, { useState, useEffect, useRef } from 'react';
import { Persona, Script, GenerationConfig } from '../types';
import { generateAudio, pcmToWav, generateVideo } from '../services/geminiService';
import { Video, Mic, Film, CheckCircle, Loader2, Volume2, AlertCircle } from 'lucide-react';

interface Props {
  persona: Persona;
  avatarUrl: string;
  script: Script;
  onRestart: () => void;
}

const VideoGenerator: React.FC<Props> = ({ persona, avatarUrl, script, onRestart }) => {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'generating_audio' | 'generating_video' | 'completed'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [needsApiKey, setNeedsApiKey] = useState(false);
  
  // Combine all dialogue for TTS
  const fullDialogue = script.scenes.map(s => s.dialogue).join(' ');

  const handleGenerate = async () => {
    setError(null);
    try {
      // 1. Generate Audio
      if (!audioUrl) {
        setStatus('generating_audio');
        const pcmBase64 = await generateAudio(fullDialogue);
        const wavUrl = pcmToWav(pcmBase64);
        setAudioUrl(wavUrl);
      }

      // 2. Check API Key for Veo
      const win = window as any;
      if (win.aistudio?.hasSelectedApiKey) {
        const hasKey = await win.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          setNeedsApiKey(true);
          return;
        }
      }

      // 3. Generate Video
      setStatus('generating_video');
      const visualPrompt = `Character talking, ${persona.visualPrompt}, ${script.scenes[0].visual}, photorealistic, vertical video 9:16`;
      const vid = await generateVideo(visualPrompt, avatarUrl);
      setVideoUrl(vid);
      
      setStatus('completed');
    } catch (e: any) {
      setError(e.message || "Production failed");
      setStatus('idle');
    }
  };

  const handleKeySelection = async () => {
    try {
      const win = window as any;
      if (win.aistudio) {
        await win.aistudio.openSelectKey();
        setNeedsApiKey(false);
        // Retry generation automatically? No, let user click again to be safe.
      }
    } catch (e) {
      console.error("Key selection failed", e);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 flex flex-col md:flex-row gap-8">
      {/* Left: Controls & Status */}
      <div className="w-full md:w-1/3 space-y-6">
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-2xl font-bold text-white mb-2">Final Production</h2>
          <p className="text-slate-400 mb-6">Synthesize voice and video to create the final asset.</p>

          <div className="space-y-4">
             <StatusItem 
                icon={Mic} 
                label="Voiceover Synthesis" 
                status={status === 'generating_audio' ? 'loading' : audioUrl ? 'done' : 'pending'} 
             />
             <StatusItem 
                icon={Film} 
                label="Video Rendering (Veo)" 
                status={status === 'generating_video' ? 'loading' : videoUrl ? 'done' : 'pending'} 
             />
          </div>

          {error && (
            <div className="mt-6 bg-red-900/30 border border-red-800 p-4 rounded-lg text-red-200 text-sm">
              <div className="flex items-center gap-2 font-bold mb-1"><AlertCircle size={16}/> Error</div>
              {error}
            </div>
          )}

          {needsApiKey ? (
             <div className="mt-6 bg-amber-900/20 border border-amber-800 p-4 rounded-lg">
               <p className="text-amber-200 text-sm mb-3">High-quality video generation requires a paid API key from Google AI Studio.</p>
               <button 
                onClick={handleKeySelection}
                className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 rounded-lg transition"
               >
                 Select API Key
               </button>
               <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-xs text-amber-400 mt-2 block underline text-center">Read Billing Docs</a>
             </div>
          ) : (
             <button
              onClick={handleGenerate}
              disabled={status !== 'idle' && status !== 'completed'}
              className={`mt-8 w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-lg shadow-xl transition-all
                ${status === 'completed' 
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white' 
                  : status !== 'idle' 
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white'}
              `}
            >
              {status === 'idle' && <><Video size={24} /> Start Production</>}
              {status === 'generating_audio' && <><Loader2 className="animate-spin" /> Synthesizing Audio...</>}
              {status === 'generating_video' && <><Loader2 className="animate-spin" /> Rendering Video...</>}
              {status === 'completed' && <><CheckCircle /> Re-Generate</>}
            </button>
          )}
        </div>

        {status === 'completed' && (
           <button onClick={onRestart} className="w-full py-3 text-slate-400 hover:text-white transition">
             Start New Project
           </button>
        )}
      </div>

      {/* Right: Preview */}
      <div className="w-full md:w-2/3 bg-black rounded-2xl overflow-hidden border-2 border-slate-800 shadow-2xl relative aspect-[9/16] md:aspect-video flex items-center justify-center">
        {videoUrl ? (
          <video 
            src={videoUrl} 
            controls 
            autoPlay 
            loop 
            className="h-full max-h-[80vh] w-auto"
          />
        ) : audioUrl && status === 'generating_video' ? (
           <div className="text-center relative z-10 p-8">
              <div className="w-24 h-24 mx-auto bg-slate-800 rounded-full flex items-center justify-center mb-6 animate-pulse">
                <Film size={40} className="text-indigo-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Generating Video with Veo...</h3>
              <p className="text-slate-400">This may take up to a minute. Please wait.</p>
           </div>
        ) : (
          <div className="text-center text-slate-600">
             <Video size={64} className="mx-auto mb-4 opacity-30" />
             <p>Preview will appear here</p>
          </div>
        )}
        
        {/* Audio Player Preview (Hidden if video is ready, but useful for debugging) */}
        {audioUrl && !videoUrl && (
          <div className="absolute bottom-6 left-6 right-6 bg-slate-900/90 backdrop-blur p-4 rounded-lg flex items-center gap-4 border border-slate-700">
             <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white">
               <Volume2 size={20} />
             </div>
             <div className="flex-1">
               <p className="text-xs text-slate-400 uppercase font-bold mb-1">Audio Preview</p>
               <audio src={audioUrl} controls className="w-full h-8" />
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

const StatusItem: React.FC<{ icon: any, label: string, status: 'pending' | 'loading' | 'done' }> = ({ icon: Icon, label, status }) => (
  <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-700/50">
    <div className="flex items-center gap-3">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${status === 'done' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
        <Icon size={16} />
      </div>
      <span className={`text-sm font-medium ${status === 'pending' ? 'text-slate-500' : 'text-slate-200'}`}>{label}</span>
    </div>
    {status === 'loading' && <Loader2 size={16} className="animate-spin text-blue-400" />}
    {status === 'done' && <CheckCircle size={16} className="text-emerald-400" />}
  </div>
);

export default VideoGenerator;