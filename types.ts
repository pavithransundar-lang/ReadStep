
export interface StoryData {
  title: string;
  fullText: string;
  sentences: string[];
  imagePrompts: string[]; // [Beginning, Middle, End]
  
  // Week 1 & Common
  whQuestions: {
    who: string;
    whoAnswer: string;
    whoOptions: string[];
    what: string;
    whatAnswer: string;
    whatOptions: string[];
    // Week 3 Additions
    where?: string;
    whereAnswer?: string;
    whereOptions?: string[];
    when?: string;
    whenAnswer?: string;
    whenOptions?: string[];
  };

  // Week 2 Data
  vocabulary: {
    word: string;
    definition: string;
    imagePrompt: string;
    exampleSentence: string;
  }[];

  // Week 2 & 3 Data
  sentenceStructure: {
    text: string;
    keywords: {
      action: string;
      who: string;
      detail: string;
      detailType: 'place' | 'time' | 'general';
    };
    type: 'main_idea' | 'detail'; // For Week 3
  }[];
}

export interface GeneratedImages {
  beginning: string | null;
  middle: string | null;
  end: string | null;
  vocab?: string[]; // Array of vocab image URLs
}

export enum AppState {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  
  // Week 1
  LEVEL_1_ORIENTATION = 'LEVEL_1_ORIENTATION',
  LEVEL_2_SEQUENCING = 'LEVEL_2_SEQUENCING',
  LEVEL_3_COMPREHENSION = 'LEVEL_3_COMPREHENSION',
  
  // Week 2
  WEEK_2_LEVEL_1 = 'WEEK_2_LEVEL_1', // Unknown Words
  WEEK_2_LEVEL_2 = 'WEEK_2_LEVEL_2', // Vocab Routine
  WEEK_2_LEVEL_3 = 'WEEK_2_LEVEL_3', // Keywords

  // Week 3
  WEEK_3_LEVEL_1 = 'WEEK_3_LEVEL_1', // Main Idea
  WEEK_3_LEVEL_2 = 'WEEK_3_LEVEL_2', // Details
  WEEK_3_LEVEL_3 = 'WEEK_3_LEVEL_3', // Advanced WH
  
  COMPLETE = 'COMPLETE'
}

export enum Week {
  ONE = 'Week 1: Sequencing',
  TWO = 'Week 2: Vocabulary',
  THREE = 'Week 3: Main Idea'
}
