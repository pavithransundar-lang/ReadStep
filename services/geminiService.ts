import { GoogleGenAI, Type, Schema } from "@google/genai";
import { StoryData } from '../types';

const apiKey = process.env.API_KEY || '';

// Initialize client
const ai = new GoogleGenAI({ apiKey });

const storySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A short, fun title for the story." },
    fullText: { type: Type.STRING, description: "The complete 3-4 sentence story." },
    sentences: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "The story split into exactly 3 clear sequential sentences (Beginning, Middle, End)."
    },
    imagePrompts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 distinct image prompts describing the Beginning, Middle, and End scenes visually. Keep them simple and colorful for children."
    },
    whQuestions: {
      type: Type.OBJECT,
      properties: {
        who: { type: Type.STRING, description: "A 'Who' question about the main character." },
        whoAnswer: { type: Type.STRING, description: "The correct answer to the Who question." },
        whoOptions: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "3 possible answers including the correct one." 
        },
        what: { type: Type.STRING, description: "A 'What' question about the main event." },
        whatAnswer: { type: Type.STRING, description: "The correct answer to the What question." },
        whatOptions: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "3 possible answers including the correct one." 
        }
      },
      required: ["who", "whoAnswer", "whoOptions", "what", "whatAnswer", "whatOptions"]
    }
  },
  required: ["title", "fullText", "sentences", "imagePrompts", "whQuestions"]
};

export const generateStory = async (topic: string): Promise<StoryData> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Write a simple, engaging 3-sentence story for a young child about: ${topic}. 
      It must have a clear Beginning, Middle, and End structure.
      The language should be simple (Level 1/2 readers).
      Ensure the JSON response follows the schema perfectly.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: storySchema,
        temperature: 0.7,
      }
    });

    const text = response.text;
    if (!text) throw new Error("No text returned from Gemini");
    return JSON.parse(text) as StoryData;
  } catch (error) {
    console.error("Story generation failed:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
  try {
    // Using gemini-2.5-flash-image for generation as per instructions for general tasks
    // The prompt "A robot holding a red skateboard" example uses gemini-3-pro-image-preview
    // I will use gemini-2.5-flash-image first as requested "by default"
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Image generation failed:", error);
    // Fallback placeholder if generation fails (or if API key doesn't support image gen)
    return `https://picsum.photos/seed/${encodeURIComponent(prompt)}/400/400`;
  }
};