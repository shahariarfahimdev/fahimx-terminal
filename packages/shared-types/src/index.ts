export type RiskLevel = "safe" | "caution" | "destructive" | "critical";

export type ShellKind =
  | "powershell"
  | "pwsh"
  | "cmd"
  | "bash"
  | "zsh"
  | "fish"
  | "wsl"
  | "sandbox";

export type Platform = "windows" | "macos" | "linux" | "web" | "unknown";

export interface CommandEntry {
  id: string;
  name: string;
  aliases?: string[];
  purpose: string;
  syntax: string;
  category: CommandCategory;
  shells: ShellKind[];
  platforms: Platform[];
  difficulty: "beginner" | "intermediate" | "advanced";
  prerequisites?: string[];
  examples: CommandExample[];
  flags?: CommandFlag[];
  risk: RiskLevel;
  commonErrors?: { error: string; fix: string }[];
  equivalents?: { shell: ShellKind; command: string; note?: string }[];
  related?: string[];
  source?: string;
  lastReviewed: string;
}

export type CommandCategory =
  | "filesystem"
  | "navigation"
  | "text"
  | "process"
  | "network"
  | "git"
  | "package-manager"
  | "development"
  | "database"
  | "system"
  | "security"
  | "cloud"
  | "automation";

export interface CommandExample {
  command: string;
  description: string;
  output?: string;
}

export interface CommandFlag {
  flag: string;
  description: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  level: "beginner" | "intermediate" | "advanced";
  track: string;
  lessons: Lesson[];
  estimatedMinutes: number;
}

export interface Lesson {
  id: string;
  title: string;
  objectives: string[];
  sections: LessonSection[];
  exercises: Exercise[];
  quiz?: QuizQuestion[];
}

export interface LessonSection {
  heading: string;
  body: string;
  code?: string;
  shell?: ShellKind;
  callout?: { type: "tip" | "warning" | "info"; text: string };
}

export interface Exercise {
  id: string;
  kind: "sandbox" | "quiz" | "command-writing";
  prompt: string;
  labId?: string;
  initialState?: LabState;
  targetState?: LabState;
  acceptCommands?: string[][];
  expectedCommand?: string;
  hint?: string;
  explanation?: string;
  options?: string[];
  correctIndex?: number;
}

export interface LabState {
  cwd: string;
  fs: VNode;
}

export interface VNode {
  type: "dir" | "file";
  children?: Record<string, VNode>;
  content?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
}

export interface UserProfile {
  id: string;
  displayName: string;
  experience: "beginner" | "intermediate" | "expert";
  mode: "beginner" | "developer" | "expert";
  theme: string;
  accent: string;
  createdAt: string;
}

export interface LearningProgress {
  xp: number;
  streak: number;
  lastActiveDate: string | null;
  completedLessons: string[];
  exerciseAttempts: Record<string, { attempts: number; solved: boolean }>;
  favorites: string[];
  recentCommands: string[];
}

export interface CommandSuggestion {
  command: string;
  explanation: string;
  risk: RiskLevel;
  source: "atlas" | "history" | "ai" | "snippet";
}

export interface AICommandCard {
  command: string;
  explanation: string;
  riskLevel: RiskLevel;
  prerequisites: string[];
  flags: { flag: string; description: string }[];
  expectedOutput?: string;
  possibleSideEffects: string[];
  alternatives: { command: string; note: string }[];
  steps: { stepNumber: number; title: string; command: string; detail: string; requiresConfirmation: boolean }[];
}

export interface WorkflowStep {
  id: string;
  name: string;
  command: string;
  cwd?: string;
  requiresApproval: boolean;
  timeoutMs?: number;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
}

export interface ThemeDefinition {
  id: string;
  name: string;
  kind: "dark" | "light";
  colors: {
    bg: string;
    surface: string;
    surfaceAlt: string;
    border: string;
    text: string;
    textDim: string;
    accent: string;
    accentDim: string;
    success: string;
    warning: string;
    danger: string;
    terminalBg: string;
    terminalFg: string;
    terminalCursor: string;
  };
}
