export interface Category {
  id: string;
  name: string;
}

export interface AnswerOption {
  id: string;
  text: string;
}

export interface Question {
  question?: string;
  resultTitle?: string;
  allowMultiple?: boolean;
  options: AnswerOption[];
}

// Older polls store the first question directly on the poll.
export interface Poll extends Question {
  id: string;
  title: string;
  multipleAnswerHint?: string;
  additionalQuestions?: Question[];
  description?: string;
  categoryId?: string;
  // Time in milliseconds since 1970.
  deadline?: number;
}

export interface Vote {
  id: string;
  pollId: string;
  optionId: string;
  additionalOptionIds?: string[];
  voterId: string;
}

export interface NewQuestion {
  question?: string;
  allowMultiple?: boolean;
  options: string[];
}

export interface NewPoll extends NewQuestion {
  title: string;
  additionalQuestions?: NewQuestion[];
  description?: string;
  categoryId?: string;
  deadline?: number;
}

export interface PollData {
  readonly categories: readonly Category[];
  readonly polls: readonly Poll[];
  readonly votes: readonly Vote[];
}
