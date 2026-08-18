export const MODELS = {
  TEXT: 'gemini-3-flash-preview',
  IMAGE: 'gemini-2.5-flash-image', // Fast, good for avatars
  AUDIO: 'gemini-2.5-flash-preview-tts',
  VIDEO: 'veo-3.1-fast-generate-preview' // For quick video generation
};

export const DEFAULT_PERSONA_PROMPT = `
You are an expert social media brand strategist.
Create a highly engaging influencer persona for the following niche and audience.
Return ONLY valid JSON with the following structure:
{
  "name": "Name of the persona",
  "tagline": "A catchy 1-sentence bio",
  "backstory": "A brief, relatable origin story (max 50 words)",
  "tone": "3 adjectives describing their voice (e.g., Sassy, Informative, Calm)",
  "visualPrompt": "A highly detailed visual description of the person for an AI image generator. Include age, gender, clothing style, ethnicity, and distinctive features. Do not include background."
}
`;

export const DEFAULT_SCRIPT_PROMPT = `
Create a viral short-form video script (Reels/TikTok) based on the following persona and topic.
The script must start with a hook in the first 3 seconds.
Return ONLY valid JSON with this structure:
{
  "title": "Video Title",
  "hook": "The text overlay for the first 3 seconds",
  "hashtags": ["#tag1", "#tag2"],
  "scenes": [
    {
      "id": 1,
      "duration": 3,
      "visual": "Description of the visual action for the AI video generator",
      "dialogue": "Spoken words for this segment",
      "camera": "Camera angle (e.g., Close-up, Wide shot)"
    }
  ]
}
`;
