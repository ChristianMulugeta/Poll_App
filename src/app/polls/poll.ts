export interface Category {
  id: string;
  name: string;
}

export interface AnswerOption {
  id: string;
  text: string;
}

export interface Poll {
  id: string;
  title: string;
  options: AnswerOption[];
  description?: string;
  categoryId?: string;
  // Zeitstempel in Millisekunden, wie ihn Date.getTime() liefert.
  deadline?: number;
}

export interface Vote {
  id: string;
  pollId: string;
  optionId: string;
  voterId: string;
}

export interface NewPoll {
  title: string;
  options: string[];
  description?: string;
  categoryId?: string;
  deadline?: number;
}

export interface PollData {
  readonly categories: readonly Category[];
  readonly polls: readonly Poll[];
  readonly votes: readonly Vote[];
}
