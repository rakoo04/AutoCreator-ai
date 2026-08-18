import React, { useState } from 'react';
import StepIndicator from './components/StepIndicator';
import PersonaGenerator from './components/PersonaGenerator';
import AvatarGenerator from './components/AvatarGenerator';
import ScriptGenerator from './components/ScriptGenerator';
import VideoGenerator from './components/VideoGenerator';
import { AppStep, Persona, Script } from './types';
import { Layout } from 'lucide-react';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.PERSONA);
  const [completedSteps, setCompletedSteps] = useState<AppStep[]>([]);
  
  // App State
  const [persona, setPersona] = useState<Persona | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [script, setScript] = useState<Script | null>(null);

  const completeStep = (step: AppStep, nextStep: AppStep) => {
    if (!completedSteps.includes(step)) {
      setCompletedSteps([...completedSteps, step]);
    }
    setCurrentStep(nextStep);
  };

  const resetApp = () => {
    setPersona(null);
    setAvatarUrl(null);
    setScript(null);
    setCompletedSteps([]);
    setCurrentStep(AppStep.PERSONA);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col">
      {/* Header */}
      <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center px-6 justify-between z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20">
            <Layout size={20} />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            AutoCreator.ai
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-xs px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-400">
            v1.0.0-beta
          </div>
        </div>
      </header>

      {/* Navigation */}
      <StepIndicator 
        currentStep={currentStep} 
        setStep={setCurrentStep}
        completedSteps={completedSteps} 
      />

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-y-auto overflow-x-hidden">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
        
        <div className="relative z-10 py-8">
          {currentStep === AppStep.PERSONA && (
            <PersonaGenerator 
              initialData={persona}
              onComplete={(data) => {
                setPersona(data);
                completeStep(AppStep.PERSONA, AppStep.AVATAR);
              }} 
            />
          )}

          {currentStep === AppStep.AVATAR && persona && (
            <AvatarGenerator 
              persona={persona}
              initialImage={avatarUrl}
              onComplete={(url) => {
                setAvatarUrl(url);
                completeStep(AppStep.AVATAR, AppStep.SCRIPT);
              }} 
            />
          )}

          {currentStep === AppStep.SCRIPT && persona && (
            <ScriptGenerator 
              persona={persona}
              initialScript={script}
              onComplete={(data) => {
                setScript(data);
                completeStep(AppStep.SCRIPT, AppStep.VIDEO);
              }}
            />
          )}

          {currentStep === AppStep.VIDEO && persona && avatarUrl && script && (
            <VideoGenerator 
              persona={persona}
              avatarUrl={avatarUrl}
              script={script}
              onRestart={resetApp}
            />
          )}
          
          {/* Fallback for direct navigation if data is missing */}
          {(currentStep !== AppStep.PERSONA && !persona) && (
             <div className="flex flex-col items-center justify-center h-[50vh] text-slate-500">
               <p>Please start from the beginning.</p>
               <button onClick={resetApp} className="mt-4 px-4 py-2 bg-slate-800 rounded hover:bg-slate-700 text-white">Go to Start</button>
             </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
