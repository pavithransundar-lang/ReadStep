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
      description: "The story split into exactly 3-4 clear sequential sentences."
    },
    imagePrompts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 distinct image prompts describing the Beginning, Middle, and End scenes visually. Keep them simple and colorful for children."
    },
    whQuestions: {
      type: Type.OBJECT,
      properties: {
        who: { type: Type.STRING, description: "A 'Who' question." },
        whoAnswer: { type: Type.STRING },
        whoOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
        what: { type: Type.STRING, description: "A 'What' question." },
        whatAnswer: { type: Type.STRING },
        whatOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
        where: { type: Type.STRING, description: "A 'Where' question." },
        whereAnswer: { type: Type.STRING },
        whereOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
        when: { type: Type.STRING, description: "A 'When' question." },
        whenAnswer: { type: Type.STRING },
        whenOptions: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["who", "whoAnswer", "whoOptions", "what", "whatAnswer", "whatOptions", "where", "whereAnswer", "whereOptions", "when", "whenAnswer", "whenOptions"]
    },
    vocabulary: {
      type: Type.ARRAY,
      description: "Identify 2-3 challenging or interesting words from the story for vocabulary learning.",
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          definition: { type: Type.STRING, description: "A very simple child-friendly definition." },
          imagePrompt: { type: Type.STRING, description: "A simple visual prompt for this single word." },
          exampleSentence: { type: Type.STRING, description: "A simple sentence using the word." }
        },
        required: ["word", "definition", "imagePrompt", "exampleSentence"]
      }
    },
    sentenceStructure: {
      type: Type.ARRAY,
      description: "Analysis of each sentence in the story.",
      items: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          keywords: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING }, 
            description: "Exactly 3 keywords: 1 Action (Verb), 1 Who/What (Noun), 1 Important Detail." 
          },
          type: { 
            type: Type.STRING, 
            enum: ["main_idea", "detail"],
            description: "Is this sentence the Main Idea of the story or a Detail?"
          }
        },
        required: ["text", "keywords", "type"]
      }
    }
  },
  required: ["title", "fullText", "sentences", "imagePrompts", "whQuestions", "vocabulary", "sentenceStructure"]
};

export const generateStory = async (topic: string): Promise<StoryData> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Write a simple, engaging 3-4 sentence story for a young child about: ${topic}. 
      It must have a clear Beginning, Middle, and End.
      Language level: Early Reader (K-1).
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
    return `https://picsum.photos/seed/${encodeURIComponent(prompt)}/400/400`;
  }
};
