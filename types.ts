export interface StoryData {
  title: string;
  fullText: string;
  sentences: string[];
  imagePrompts: string[]; // [Beginning, Middle, End]
  whQuestions: {
    who: string;
    whoAnswer: string;
    whoOptions: string[];
    what: string;
    whatAnswer: string;
    whatOptions: string[];
  };
}

export interface GeneratedImages {
  beginning: string | null;
  middle: string | null;
  end: string | null;
}

export enum AppState {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  LEVEL_1_ORIENTATION = 'LEVEL_1_ORIENTATION', // Picture Walk & Tracking
  LEVEL_2_SEQUENCING = 'LEVEL_2_SEQUENCING',   // B-M-E
  LEVEL_3_COMPREHENSION = 'LEVEL_3_COMPREHENSION', // WH Questions
  COMPLETE = 'COMPLETE'
}

export enum LevelStatus {
  LOCKED = 'locked',
  ACTIVE = 'active',
  COMPLETED = 'completed'
}