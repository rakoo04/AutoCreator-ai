import { GoogleGenAI, Type, Modality } from "@google/genai";
import { MODELS } from '../constants';
import { Persona, Script } from '../types';

// Helper to get client - handles both env key and aistudio key selection
const getClient = async (requirePaidKey: boolean = false) => {
  let apiKey = process.env.API_KEY;

  if (requirePaidKey) {
    const win = window as any;
    if (win.aistudio && win.aistudio.hasSelectedApiKey) {
      const hasKey = await win.aistudio.hasSelectedApiKey();
      if (!hasKey) {
         // This should be handled by the UI before calling service, but as a fallback:
         throw new Error("Paid API Key required for this feature.");
      }
    }
  }
  
  // Note: If using window.aistudio, the client internals handle the key injection if configured correctly in that environment,
  // but for standard usage we use the env key.
  // In the context of the provided instruction, we instantiate with process.env.API_KEY usually.
  // However, for Veo, we re-instantiate.
  
  return new GoogleGenAI({ apiKey: apiKey });
};

export const generatePersona = async (niche: string, audience: string): Promise<Persona> => {
  const ai = await getClient();
  
  const prompt = `
    Create a detailed social media influencer persona.
    Niche: ${niche}
    Target Audience: ${audience}
    
    Return a JSON object with:
    - name (string)
    - tagline (string)
    - backstory (string)
    - tone (string)
    - visualPrompt (string: detailed physical description for image generation)
  `;

  const response = await ai.models.generateContent({
    model: MODELS.TEXT,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          tagline: { type: Type.STRING },
          backstory: { type: Type.STRING },
          tone: { type: Type.STRING },
          visualPrompt: { type: Type.STRING },
        },
        required: ["name", "tagline", "backstory", "tone", "visualPrompt"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as Persona;
};

export const generateAvatar = async (visualPrompt: string): Promise<string> => {
  const ai = await getClient();
  // Using gemini-2.5-flash-image which returns base64 in inlineData
  const prompt = `Professional studio portrait, ${visualPrompt}, neutral background, 8k resolution, photorealistic, cinematic lighting.`;
  
  const response = await ai.models.generateContent({
    model: MODELS.IMAGE,
    contents: prompt,
  });

  const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
  if (!part || !part.inlineData || !part.inlineData.data) {
    throw new Error("Failed to generate image");
  }

  return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
};

export const generateScript = async (persona: Persona, topic: string): Promise<Script> => {
  const ai = await getClient();
  
  const prompt = `
    Write a 30-second vertical video script (Reels/TikTok).
    Persona Name: ${persona.name}
    Persona Tone: ${persona.tone}
    Topic: ${topic}
    
    Structure the script with exactly 4-6 scenes.
    Return JSON.
  `;

  const response = await ai.models.generateContent({
    model: MODELS.TEXT,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          hook: { type: Type.STRING },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
          scenes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                duration: { type: Type.NUMBER },
                visual: { type: Type.STRING },
                dialogue: { type: Type.STRING },
                camera: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No script generated");
  return JSON.parse(text) as Script;
};

export const generateAudio = async (text: string, voiceName: string = 'Kore'): Promise<string> => {
  const ai = await getClient();
  
  const response = await ai.models.generateContent({
    model: MODELS.AUDIO,
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio generated");

  // Convert to blob URL for playback
  const binaryString = window.atob(base64Audio);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: 'audio/pcm;rate=24000' }); // Raw PCM is tricky for direct <audio>, usually needs wav header or decoding context. 
  // For simplicity in this demo, we will return the base64 to be decoded by AudioContext in component, 
  // OR we can wrap it in a WAV container. 
  // Let's stick to returning base64 and decoding in the component which is safer for the Live API/TTS examples provided.
  return base64Audio;
};

// Simple WAV header generator to make PCM playable in <audio> elements
export const pcmToWav = (pcmData: string): string => {
  const binaryString = window.atob(pcmData);
  const len = binaryString.length;
  const buffer = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    buffer[i] = binaryString.charCodeAt(i);
  }

  const numOfChan = 1;
  const sampleRate = 24000;
  const bitDepth = 16;
  
  const bufferLength = buffer.length;
  const header = new ArrayBuffer(44);
  const view = new DataView(header);

  // RIFF identifier
  writeString(view, 0, 'RIFF');
  // RIFF chunk length
  view.setUint32(4, 36 + bufferLength, true);
  // RIFF type
  writeString(view, 8, 'WAVE');
  // format chunk identifier
  writeString(view, 12, 'fmt ');
  // format chunk length
  view.setUint32(16, 16, true);
  // sample format (raw)
  view.setUint16(20, 1, true);
  // channel count
  view.setUint16(22, numOfChan, true);
  // sample rate
  view.setUint32(24, sampleRate, true);
  // byte rate (sample rate * block align)
  view.setUint32(28, sampleRate * numOfChan * (bitDepth / 8), true);
  // block align (channel count * bytes per sample)
  view.setUint16(32, numOfChan * (bitDepth / 8), true);
  // bits per sample
  view.setUint16(34, bitDepth, true);
  // data chunk identifier
  writeString(view, 36, 'data');
  // data chunk length
  view.setUint32(40, bufferLength, true);

  const blob = new Blob([header, buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
};

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

export const generateVideo = async (prompt: string, imageBase64: string): Promise<string> => {
  // We need to re-instantiate client here to ensure we capture the selected key if applicable
  const ai = await getClient(true);
  
  // Clean base64 header if present
  const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

  let operation = await ai.models.generateVideos({
    model: MODELS.VIDEO,
    prompt: prompt,
    image: {
      imageBytes: cleanBase64,
      mimeType: 'image/png' // Assuming PNG from avatar gen
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '9:16'
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({operation: operation});
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) throw new Error("Video generation failed");

  // Fetch the actual video bytes using the key
  const apiKey = process.env.API_KEY;
  const res = await fetch(`${videoUri}&key=${apiKey}`);
  const blob = await res.blob();
  return URL.createObjectURL(blob);
};
