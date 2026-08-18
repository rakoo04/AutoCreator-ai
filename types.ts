export enum AppStep {
  PERSONA = 'PERSONA',
  AVATAR = 'AVATAR',
  SCRIPT = 'SCRIPT',
  VIDEO = 'VIDEO',
  PUBLISH = 'PUBLISH'
}

export interface Persona {
  name: string;
  tagline: string;
  backstory: string;
  tone: string;
  visualPrompt: string;
  audience: string;
  niche: string;
}

export interface ScriptScene {
  id: number;
  duration: number;
  visual: string;
  dialogue: string;
  camera: string;
}

export interface Script {
  title: string;
  hook: string;
  scenes: ScriptScene[];
  hashtags: string[];
}

export interface ProjectState {
  step: AppStep;
  persona: Persona | null;
  avatarImage: string | null; // Base64
  script: Script | null;
  audioUrl: string | null;
  videoUrl: string | null;
  isGenerating: boolean;
  error: string | null;
}

export interface GenerationConfig {
  apiKey: string;
}
