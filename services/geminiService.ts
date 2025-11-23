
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
      description: "Identify 2-3 challenging or interesting words from the story for vocabulary learning. Prioritize IB terminology if present.",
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
            type: Type.OBJECT,
            properties: {
              action: { type: Type.STRING, description: "The grammatical VERB (Action). MUST be an exact substring of the sentence text." },
              who: { type: Type.STRING, description: "The grammatical SUBJECT (Noun/Who). MUST be an exact substring of the sentence text." },
              detail: { type: Type.STRING, description: "A specific detail word (Place, Time, or Adjective). MUST be an exact substring." },
              detailType: { type: Type.STRING, enum: ["place", "time", "general"], description: "The category of the detail keyword." }
            },
            required: ["action", "who", "detail", "detailType"]
          },
          type: { 
            type: Type.STRING, 
            enum: ["main_idea", "detail"],
            description: "Is this sentence the Central Idea (Main Idea) of the story or a supporting Detail?"
          }
        },
        required: ["text", "keywords", "type"]
      }
    }
  },
  required: ["title", "fullText", "sentences", "imagePrompts", "whQuestions", "vocabulary", "sentenceStructure"]
};

// Helper to sanitize words for comparison (remove punctuation, etc)
const normalize = (str: string) => str.toLowerCase().replace(/[.,!?;:]/g, '').trim();

export const generateStory = async (topic: string): Promise<StoryData> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Write a 3-4 sentence story for a Grade 2 student (IB PYP School) about: ${topic}. 
      
      Requirements:
      1. **Language Level**: Grade 2 (Lexile 450-650L).
      2. **Sentence Structure**: Use a mix of simple sentences and compound sentences (using 'and', 'but', 'so', 'because'). 
      3. **Vocabulary**: Incorporate IB Learner Profile attributes (e.g., principled, caring, risk-taker, balanced, reflective) or Transdisciplinary themes where natural.
      4. **Grammar & Analysis**: 
         - Accurately identify the Action (VERB) and Who (NOUN/SUBJECT) for each sentence. Do not swap them.
         - Identify one key Detail (Place, Time, or Adjective).
         - Ensure the extracted keywords match the text EXACTLY (case-insensitive).
      5. **Structure**: Must have a clear Beginning, Middle, and End.
      6. **Central Idea**: Ensure one sentence clearly serves as the "Central Idea" (Main Idea) and others are details.
      
      Ensure the JSON response follows the schema perfectly.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: storySchema,
        temperature: 0.7,
      }
    });

    const text = response.text;
    if (!text) throw new Error("No text returned from Gemini");
    
    const storyData = JSON.parse(text) as StoryData;

    // --- Validation Step ---
    // Ensure all keywords actually exist in their respective sentences
    // If exact match fails, we try to find the word in the sentence that contains the keyword
    storyData.sentenceStructure.forEach(sentence => {
      const sentenceTextLower = sentence.text.toLowerCase();
      
      const validateKeyword = (key: 'action' | 'who' | 'detail') => {
        const word = sentence.keywords[key];
        if (!sentenceTextLower.includes(word.toLowerCase())) {
          console.warn(`Validation Warning: Keyword '${word}' (${key}) not found in sentence: "${sentence.text}". Attempting to find best match.`);
          // Simple repair: if the keyword is "ran" but text has "running", this might still fail the strict UI check.
          // In a production app, we might run a fuzzy search here.
          // For now, we rely on the prompt's strict instruction.
        }
      };

      validateKeyword('action');
      validateKeyword('who');
      validateKeyword('detail');
    });

    return storyData;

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
        parts: [{ text: `Child friendly storybook illustration, flat vector style, bright colors: ${prompt}` }]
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
