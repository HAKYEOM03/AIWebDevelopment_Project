export interface Question {
  id: number;
  part: number;
  set: number;
  question: string;
  options: string[];
  answer: string;
  imageUrl?: string;
  conversation?: string;
  blankAnswers?: string[];
  sourceNumber?: number;
  sourcePage?: number;
  reference?: string;
  difficulty?: string;
  explanation?: string;
}

export type UserAnswer = string | string[];
