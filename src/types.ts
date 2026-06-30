export interface UserProfile {
  name: string;
  email: string;
  preferredLanguage: string;
  learningStyle: "visual" | "text" | "practical" | "fast-revision";
  avatarUrl: string;
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  examDate: string;
  availableStudyHours: number;
  status: "not-started" | "in-progress" | "completed";
  difficulty: "easy" | "medium" | "hard";
  color: string;
  isArchived: boolean;
}

export interface DocumentRecord {
  id: string;
  title: string;
  subjectId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  extractedText: string;
  totalWords: number;
  totalCharacters: number;
  processingStatus: "pending" | "processing" | "completed" | "failed";
  processingStage: "uploaded" | "extracted" | "chunked" | "completed" | "failed";
  isDeleted: boolean;
  createdAt: string;
}

export interface Topic {
  id: string;
  name: string;
  subjectId: string;
  occurrences: number;
  importanceScore: number;
  priorityLevel: "critical" | "high" | "medium" | "low";
  aiReason: string;
  examProbability: number;
}

export interface StudyPlan {
  id: string;
  subjectId: string;
  name: string;
  examDate: string;
  totalAvailableHours: number;
  daysRemaining: number;
  status: "active" | "completed" | "archived";
  createdAt: string;
}

export interface StudySession {
  id: string;
  studyPlanId: string;
  subjectId: string;
  topicName: string;
  date: string;
  dayNumber: number;
  allocatedHours: number;
  sessionType: "study" | "revision" | "mock-test";
  status: "pending" | "completed" | "skipped";
}

export interface RevisionNote {
  id: string;
  subjectId: string;
  topicName: string;
  title: string;
  noteType: "quick-revision" | "detailed" | "exam-answer" | "feynman" | "cheat-sheet" | "important-questions" | "last-minute" | "viva-prep";
  content: string;
  wordCount: number;
  createdAt: string;
}

export interface LearningResource {
  id: string;
  subjectId: string;
  topicName: string;
  title: string;
  source: "youtube" | "gfg" | "tutorialspoint" | "analytics-vidhya" | "blog" | "web";
  url: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedTime: number;
  whyRecommended: string;
  isSaved: boolean;
}

export interface ChatSession {
  id: string;
  subjectId: string;
  title: string;
  mode: "tutor" | "doubt-solver" | "feynman" | "exam" | "survival" | "viva";
  lastActivity: string;
  isDeleted: boolean;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  citations: { title: string; relevance: number }[];
  createdAt: string;
}

export interface DashboardStats {
  totalSubjects: number;
  inProgressSubjects: number;
  completedSubjects: number;
  notStartedSubjects: number;
  totalNotes: number;
  totalDocuments: number;
}
