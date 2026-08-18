import React from 'react';
import { AppStep } from '../types';
import { User, Image, FileText, Video, UploadCloud } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: AppStep;
  setStep: (step: AppStep) => void;
  completedSteps: AppStep[];
}

const steps = [
  { id: AppStep.PERSONA, label: 'Persona', icon: User },
  { id: AppStep.AVATAR, label: 'Avatar', icon: Image },
  { id: AppStep.SCRIPT, label: 'Script', icon: FileText },
  { id: AppStep.VIDEO, label: 'Video', icon: Video },
  { id: AppStep.PUBLISH, label: 'Publish', icon: UploadCloud },
];

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, setStep, completedSteps }) => {
  return (
    <div className="w-full bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto flex items-center justify-between overflow-x-auto pb-2">
        {steps.map((step, index) => {
          const isActive = step.id === currentStep;
          const isCompleted = completedSteps.includes(step.id);
          const Icon = step.icon;

          return (
            <div key={step.id} className="flex flex-col items-center min-w-[80px]">
              <button
                onClick={() => isCompleted ? setStep(step.id) : null}
                disabled={!isCompleted && !isActive}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
                  ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-900' : 
                    isCompleted ? 'bg-emerald-600 text-white hover:bg-emerald-500' : 'bg-slate-800 text-slate-500'}
                `}
              >
                <Icon size={18} />
              </button>
              <span className={`text-xs mt-2 font-medium ${isActive ? 'text-blue-400' : isCompleted ? 'text-emerald-500' : 'text-slate-600'}`}>
                {step.label}
              </span>
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute w-12 h-0.5 bg-slate-800 left-1/2 ml-5 -z-10" style={{ transform: `translateX(${index * 100}%)` }}></div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StepIndicator;
