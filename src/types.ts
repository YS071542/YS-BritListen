export interface Scenario {
  title: string;
  transcript: string;
  question: {
    text: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface SessionState {
  status: 'idle' | 'loading' | 'listening' | 'questioning' | 'finished';
  scenario: Scenario | null;
  audioUrl: string | null;
  userAnswer: number | null;
  showTranscript: boolean;
}
