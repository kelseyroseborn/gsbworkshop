export type QuestionType = 'behavioral' | 'case' | 'situational';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type AnswerMode = 'text' | 'mcq';

export interface GeneratedQuestion {
  question: string;
  context?: string;
  choices: string[];
  correctIndex: number;
  questionType: QuestionType;
}

export interface FeedbackResult {
  strengths: string[];
  improvements: string[];
  starAnalysis?: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  overallScore: number;
  suggestedAnswer: string;
}

export interface SetupConfig {
  type: QuestionType;
  difficulty: Difficulty;
  jobDescription: string;
}
