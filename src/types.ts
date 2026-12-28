export type SkillCategory = 'reading' | 'kanji' | 'vocab' | 'grammar' | 'listening' | 'review';

export interface ProfileData {
  learnerName: string;
  currentLevel: string;
  targetLevel: string;
  startDate: string;
  examDate: string;
  targetScore: string;
  weekdayMinutes: number;
  weekendMinutes: number;
  strengths: string[];
  weaknesses: string[];
  readingBottlenecks: string[];
  googleSheet: {
    spreadsheetId: string;
    driveFolderId: string;
    url: string;
    lastSyncedAt: string;
  };
}

export interface RoadmapPhase {
  id: string;
  code: string;
  title: string;
  weeksRange: string;
  dateRange: string;
  focus: string;
  summary: string;
  color: 'indigo' | 'vermilion' | 'matcha' | 'amber';
  weeklyTargets: {
    reading: string;
    kanji: string;
    vocab: string;
    grammar: string;
    listening: string;
  };
}

export interface RoadmapWeek {
  week: number;
  phaseId: string;
  startDate: string;
  endDate: string;
  theme: string;
  readingFocus: string;
  kanjiTarget: string;
  vocabTarget: string;
  grammarTarget: string;
  status: 'done' | 'current' | 'upcoming';
  notes: string;
}

export interface RoadmapData {
  currentPhaseId: string;
  currentWeek: number;
  phases: RoadmapPhase[];
  weeks: RoadmapWeek[];
}

export interface DailyTask {
  id: string;
  title: string;
  category: SkillCategory;
  minutes: number;
  description: string;
  targetTab?: 'dashboard' | 'reading' | 'study' | 'mistakes' | 'roadmap';
  targetId?: string;
  completed: boolean;
  completedAt?: string;
}

export interface DailyPlanData {
  date: string;
  weekNumber: number;
  phaseTitle: string;
  dayType: 'weekday' | 'weekend';
  totalTargetMinutes: number;
  aiHeadline: string;
  aiCoachNote: string;
  focusTags: string[];
  tasks: DailyTask[];
}

export interface RubyToken {
  t: string;
  r?: string;
}

export type StructureRole = 'subject' | 'predicate' | 'modifier' | 'connector' | 'object' | 'other';

export interface BreakdownChunk {
  text: string;
  role: StructureRole;
  note?: string;
}

export interface ReadingSentence {
  tokens: RubyToken[];
  vi: string;
  breakdown: BreakdownChunk[];
}

export interface ReadingParagraph {
  id: string;
  sentences: ReadingSentence[];
}

export interface GlossaryItem {
  word: string;
  reading: string;
  meaning: string;
  pos: string;
}

export interface ReadingQuestion {
  id: string;
  questionJp: string;
  questionVi: string;
  options: Array<{ jp: string; vi: string }>;
  correctIndex: number;
  explanationVi: string;
  trapNote?: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  titleVi: string;
  level: 'sentence' | 'short' | 'medium' | 'long' | 'info';
  week: number;
  estimatedMinutes: number;
  topic: string;
  readingStrategy: string;
  paragraphs: ReadingParagraph[];
  glossary: GlossaryItem[];
  questions: ReadingQuestion[];
}

export interface ReadingContentData {
  passages: ReadingPassage[];
}

export interface KanjiItem {
  id: string;
  char: string;
  hanViet: string;
  meaningVi: string;
  onyomi: string;
  kunyomi: string;
  compounds: Array<{ word: string; reading: string; meaning: string }>;
  readingTip: string;
  week: number;
}

export interface VocabItem {
  id: string;
  word: string;
  reading: string;
  meaningVi: string;
  pos: string;
  tag: 'connector' | 'reading-core' | 'verb' | 'adj' | 'noun' | 'adverb';
  exampleJp: string;
  exampleVi: string;
  week: number;
}

export interface GrammarItem {
  id: string;
  pattern: string;
  meaningVi: string;
  formation: string;
  readingRole: string;
  nuanceVi: string;
  examples: Array<{ jp: string; vi: string }>;
  week: number;
}

export interface StudyContentData {
  kanji: KanjiItem[];
  vocab: VocabItem[];
  grammar: GrammarItem[];
}

export interface SrsRecord {
  level: number; // 0 = new, 1 = hard, 2 = learning, 3 = good, 4 = mastered
  nextReview: string;
  reviews: number;
  weak: boolean;
  lastReviewed?: string;
}

export interface ReadingResult {
  completed: boolean;
  bestScore: number;
  totalQuestions: number;
  attempts: number;
  lastTimeSec: number;
  lastCompletedAt: string;
}

export interface StudyLogEntry {
  date: string;
  minutes: number;
  tasksCompleted: number;
  totalTasks: number;
  readingCorrect: number;
  readingTotal: number;
  itemsReviewed: number;
  mood: 'great' | 'good' | 'tough';
  note: string;
}

export interface ProgressData {
  srs: Record<string, SrsRecord>;
  readingResults: Record<string, ReadingResult>;
  studyLogs: StudyLogEntry[];
}

export type MistakeCategory = 'kanji' | 'vocab' | 'sentence-structure' | 'grammar' | 'reading-trap';

export interface MistakeEntry {
  id: string;
  date: string;
  category: MistakeCategory;
  source: string;
  itemText: string;
  myMistake: string;
  correctUnderstanding: string;
  lessonLearned: string;
  resolved: boolean;
  resolvedAt?: string;
}

export interface MistakesData {
  entries: MistakeEntry[];
}

export interface AppDataBundle {
  profile: ProfileData;
  roadmap: RoadmapData;
  'daily-plan': DailyPlanData;
  'content-reading': ReadingContentData;
  'content-study': StudyContentData;
  progress: ProgressData;
  mistakes: MistakesData;
}
