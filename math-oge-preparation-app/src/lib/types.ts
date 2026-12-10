export type AnswerType = "number" | "text" | "choice";

export interface PublicTaskDTO {
  templateId: string;
  seed: number;
  spec: number;
  topicId: string;
  topicTitle: string;
  block: "practice" | "algebra" | "geometry";
  part: 1 | 2;
  difficulty: number;
  title: string;
  prompt: string;
  note?: string;
  figure?: string;
  answerType: AnswerType;
  answerFormat: string;
  options?: string[];
}

export interface StepDTO {
  title: string;
  body: string;
}

export interface CheckResultDTO {
  isCorrect: boolean;
  correctAnswer: string;
  answerFormat: string;
  steps: StepDTO[];
  theory: string;
  commonMistake?: string;
  topicTitle: string;
  title: string;
  spec: number;
  userAnswer: string;
  similar: PublicTaskDTO[];
}

export interface StepLineDTO {
  no: number;
  text: string;
  status: "ok" | "error" | "note";
  message?: string;
  value?: string;
}

export interface StepCheckResultDTO extends CheckResultDTO {
  lines: StepLineDTO[];
  firstErrorLine: number | null;
  finalValue: string | null;
}

export interface TopicDTO {
  id: string;
  title: string;
  specRange: string;
  block: "practice" | "algebra" | "geometry";
}

export interface StatsDTO {
  totalAttempts: number;
  totalCorrect: number;
  accuracy: number;
  streak: number;
  topics: {
    topicId: string;
    title: string;
    specRange: string;
    total: number;
    correct: number;
    accuracy: number;
  }[];
  needsWork: {
    topicId: string;
    title: string;
    specRange: string;
    total: number;
    correct: number;
    accuracy: number;
  }[];
  unresolved: { templateId: string; title: string; topicId: string; spec: number; count: number }[];
  recentExams: { id: number; primaryScore: number; maxScore: number; grade: number; totalItems: number; createdAt: string | null }[];
}
