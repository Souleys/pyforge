// Curriculum data model. Content lives in /lib/curriculum and is plain data,
// so new lessons, levels and projects can be added without touching the UI.

export type ExplainBlock = {
  heading: string;
  body: string;
  analogy?: string;
  professional?: string;
};

export type WalkthroughStep = {
  /** Line numbers this note explains, e.g. "1-2" or "4". */
  lines: string;
  note: string;
};

export type Example = {
  title: string;
  goal: string;
  code: string;
  /** Defaults to "python" (runnable). Other values are display-only examples. */
  language?: "python" | "terminal" | "sql" | "code";
  walkthrough: WalkthroughStep[];
  /** Expected output when the example runs. */
  output: string;
  mistakes: string[];
  /** How the example could be written better. */
  improve?: string;
  /** A small modification the learner can try in the editor. */
  tryIt: string;
};

export type TestCase = {
  name: string;
  /** io tests: text sent to input() */
  input?: string;
  /** io tests: expected printed output */
  expectedOutput?: string;
  /** tests mode: Python statements executed after the learner's code. Raise AssertionError to fail. */
  code?: string;
  hidden?: boolean;
};

export type Exercise = {
  kind: "io" | "tests";
  prompt: string;
  requirements: string[];
  starter: string;
  solution: string;
  /** Progressive hints. Index 0 is the gentlest. */
  hints: string[];
  tests: TestCase[];
  sampleInput?: string;
  sampleOutput?: string;
};

export type QuizQuestion =
  | {
      id: string;
      type: "mcq" | "predict" | "bug";
      prompt: string;
      code?: string;
      options: string[];
      answer: number;
      explain: string;
    }
  | {
      id: string;
      type: "short";
      prompt: string;
      code?: string;
      accepted: string[];
      explain: string;
    };

export type Remediation = {
  /** Signs that the learner may need this reinforcement. */
  signs: string[];
  /** A different way to explain the core idea. */
  analogy: string;
  /** Smaller steps back to understanding. */
  steps: string[];
  explainAgain: string;
  /** An easier exercise to rebuild confidence. */
  easier: Exercise;
};

export type Lesson = {
  id: string;
  level: number;
  order: number;
  title: string;
  tagline: string;
  minutes: number;
  /** Bonus XP for completing the whole lesson. */
  xp: number;
  concepts: string[];
  prerequisites: string[];
  objectives: string[];
  /** How this lesson connects to what the learner already knows. */
  connectsFrom: string;
  explain: ExplainBlock[];
  examples: Example[];
  guided: Exercise;
  independent: Exercise;
  quiz: QuizQuestion[];
  remediation: Remediation;
  recap: string[];
  /** What comes next and why. */
  nextUp: string;
  /** Where this shows up in professional work. */
  jobContext: string;
};

export type LevelMeta = {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  outcomes: string[];
  /** Accent color (hex) used on the map and cards. */
  color: string;
};

export type ProjectEvaluationCriterion = {
  id: string;
  label: string;
  detail: string;
};

export type ProjectMilestone = {
  id: string;
  title: string;
  detail: string;
};

export type Project = {
  id: string;
  level: number;
  title: string;
  tagline: string;
  kind: "level" | "capstone";
  hours: number;
  xp: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  skills: string[];
  /** Lesson ids that should be completed first. */
  requires: string[];
  brief: string;
  requirements: string[];
  planning: string[];
  architecture: string;
  milestones: ProjectMilestone[];
  testing: string[];
  debugging: string[];
  docs: string[];
  github: string[];
  evaluation: ProjectEvaluationCriterion[];
  starterHint?: string;
};

export type Boss = {
  id: string;
  level: number;
  title: string;
  description: string;
  timeLimitMinutes: number;
  /** Difficulty flavour text. */
  flavour: string;
  xp: number;
  /** Mixed concepts tested by the boss quiz (drawn from the level's lessons). */
  quizCount: number;
  passPercent: number;
  challenge: Exercise;
  requires: string[];
};

export type SideQuest = {
  id: string;
  title: string;
  tagline: string;
  kind: "debug" | "scenario";
  difficulty: 1 | 2 | 3;
  xp: number;
  /** Lesson whose knowledge this side quest practices, for tutor context. */
  relatedLesson: string;
  challenge: Exercise;
  needsReview?: string;
};

export type Specialization = {
  id: string;
  title: string;
  summary: string;
  roles: string[];
  coreLessons: string[];
  projectId?: string;
  nextSteps: string[];
  tools: string[];
};

export type InterviewQuestion = {
  id: string;
  role: string;
  category: "python" | "code-reading" | "debugging" | "project" | "behavioral";
  question: string;
  code?: string;
  /** Keywords an excellent answer mentions. Used by the offline evaluator. */
  keyPoints: string[];
  modelAnswer: string;
};
