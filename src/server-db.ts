import fs from "fs";
import path from "path";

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
  examDate: string; // ISO String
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
  importanceScore: number; // 0-100
  priorityLevel: "critical" | "high" | "medium" | "low";
  aiReason: string;
  examProbability: number; // 0-100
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
  topicId?: string;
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
  estimatedTime: number; // minutes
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

export interface DatabaseSchema {
  user: UserProfile;
  subjects: Subject[];
  documents: DocumentRecord[];
  topics: Topic[];
  studyPlans: StudyPlan[];
  studySessions: StudySession[];
  revisionNotes: RevisionNote[];
  learningResources: LearningResource[];
  chatSessions: ChatSession[];
  chatMessages: ChatMessage[];
}

const DB_PATH = path.join(process.cwd(), "server-db.json");

const defaultDb: DatabaseSchema = {
  user: {
    name: "Alex Mercer",
    email: "student@examcopilot.ai",
    preferredLanguage: "English",
    learningStyle: "visual",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
  },
  subjects: [
    {
      id: "subj-1",
      name: "Data Structures & Algorithms",
      description: "Covers arrays, trees, graphs, sorting algorithms, and complexity analysis.",
      examDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days from now
      availableStudyHours: 40,
      status: "in-progress",
      difficulty: "hard",
      color: "#ef4444", // red
      isArchived: false,
    },
    {
      id: "subj-2",
      name: "Operating Systems",
      description: "Processes, threads, CPU scheduling, deadlocks, memory management, and file systems.",
      examDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(), // 20 days from now
      availableStudyHours: 30,
      status: "not-started",
      difficulty: "medium",
      color: "#f59e0b", // amber
      isArchived: false,
    }
  ],
  documents: [
    {
      id: "doc-1",
      title: "Binary Trees Overview",
      subjectId: "subj-1",
      fileName: "binary_trees.txt",
      fileType: "text/plain",
      fileSize: 1024,
      fileUrl: "",
      extractedText: "Binary tree is a tree data structure in which each node has at most two children, which are referred to as the left child and the right child. A recursive definition using just set theory notions is that a (non-empty) binary tree is a tuple (L, S, R), where L and R are binary trees or the empty set and S is a singleton set containing the root. Important types: Full Binary Tree, Complete Binary Tree, Perfect Binary Tree, Balanced Binary Tree. Operations on binary trees include insertion, deletion, and traversal (Inorder, Preorder, Postorder). Height of a node is the length of the longest path from that node to a leaf. Depth is the path length to the root.",
      totalWords: 120,
      totalCharacters: 750,
      processingStatus: "completed",
      processingStage: "completed",
      isDeleted: false,
      createdAt: new Date().toISOString(),
    }
  ],
  topics: [
    {
      id: "topic-1",
      name: "Binary Tree Traversal",
      subjectId: "subj-1",
      occurrences: 5,
      importanceScore: 92,
      priorityLevel: "critical",
      aiReason: "Tree traversals form the foundation of major graph search algorithms and are frequently tested in technical examinations.",
      examProbability: 95,
    },
    {
      id: "topic-2",
      name: "Balanced Trees (AVL & Red-Black)",
      subjectId: "subj-1",
      occurrences: 3,
      importanceScore: 85,
      priorityLevel: "high",
      aiReason: "Understanding worst-case time complexity optimizations is crucial for exam evaluations.",
      examProbability: 80,
    }
  ],
  studyPlans: [
    {
      id: "plan-1",
      subjectId: "subj-1",
      name: "DSA Ultimate Master Plan",
      examDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      totalAvailableHours: 40,
      daysRemaining: 14,
      status: "active",
      createdAt: new Date().toISOString(),
    }
  ],
  studySessions: [
    {
      id: "sess-1",
      studyPlanId: "plan-1",
      subjectId: "subj-1",
      topicName: "Binary Tree Traversal",
      date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      dayNumber: 1,
      allocatedHours: 3,
      sessionType: "study",
      status: "pending",
    },
    {
      id: "sess-2",
      studyPlanId: "plan-1",
      subjectId: "subj-1",
      topicName: "Balanced Trees (AVL & Red-Black)",
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      dayNumber: 2,
      allocatedHours: 2,
      sessionType: "revision",
      status: "pending",
    }
  ],
  revisionNotes: [
    {
      id: "note-1",
      subjectId: "subj-1",
      topicId: "topic-1",
      topicName: "Binary Tree Traversal",
      title: "Quick-Revision Traversal Cheat Sheet",
      noteType: "quick-revision",
      content: "### Tree Traversal Guide\n\nThere are two main categories of traversal:\n\n1. **Depth-First Search (DFS)**\n   - **Preorder (Root, Left, Right)**: Used to copy trees or evaluate prefix expressions.\n   - **Inorder (Left, Root, Right)**: In a Binary Search Tree (BST), this visits nodes in ascending order.\n   - **Postorder (Left, Right, Root)**: Used to delete trees or calculate size recursively.\n\n2. **Breadth-First Search (BFS)**\n   - **Level Order Traversal**: Visits nodes level by level from left to right. Uses a **Queue** structure.\n\n#### Complexity Analysis\n- **Time Complexity**: $O(N)$ because every node is visited exactly once.\n- **Space Complexity**: $O(H)$ where $H$ is the height of the tree (for recursion stack). In worst case, $O(N)$ for skewed trees.",
      wordCount: 135,
      createdAt: new Date().toISOString(),
    }
  ],
  learningResources: [
    {
      id: "res-1",
      subjectId: "subj-1",
      topicName: "Binary Tree Traversal",
      title: "Tree Traversal Inorder, Preorder, Postorder Visualized",
      source: "youtube",
      url: "https://www.youtube.com/watch?v=WLvU5EQVZqY",
      difficulty: "beginner",
      estimatedTime: 12,
      whyRecommended: "Highly animated step-by-step breakdown of call stacks in DFS traversals.",
      isSaved: true,
    }
  ],
  chatSessions: [
    {
      id: "chat-1",
      subjectId: "subj-1",
      title: "Binary Tree Doubts",
      mode: "tutor",
      lastActivity: new Date().toISOString(),
      isDeleted: false,
    }
  ],
  chatMessages: [
    {
      id: "msg-1",
      sessionId: "chat-1",
      role: "user",
      content: "What is the difference between Preorder and Postorder traversal?",
      citations: [],
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
    {
      id: "msg-2",
      sessionId: "chat-1",
      role: "assistant",
      content: "The primary difference lies in the order in which the root node is processed relative to its child subtrees:\n\n1. **Preorder Traversal (Root → Left → Right)**:\n   - You process the current node *first*, then recursively traverse the left subtree, and finally the right subtree.\n   - **Use Case**: Excellent for duplicating a tree structure, as you create nodes in the same order they appear.\n\n2. **Postorder Traversal (Left → Right → Root)**:\n   - You recursively traverse both the left and right subtrees *before* processing the current node itself.\n   - **Use Case**: Ideal for delete/cleanup operations, since you must delete child nodes before you can safely remove their parent root node.",
      citations: [{ title: "Binary Trees Overview", relevance: 90 }],
      createdAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    }
  ]
};

// Ensure DB exists and read it
export function readDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2), "utf8");
      return defaultDb;
    }
    const content = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(content) as DatabaseSchema;
  } catch (error) {
    console.error("Error reading database file, returning defaults:", error);
    return defaultDb;
  }
}

// Write to DB
export function writeDb(data: DatabaseSchema): void {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Error writing database file:", error);
  }
}

// Helper CRUD wrappers for quick modifications
export const dbOperations = {
  getUser: () => {
    return readDb().user;
  },
  updateUser: (profile: Partial<UserProfile>) => {
    const db = readDb();
    db.user = { ...db.user, ...profile };
    writeDb(db);
    return db.user;
  },
  
  getSubjects: () => {
    return readDb().subjects.filter(s => !s.isArchived);
  },
  getSubjectById: (id: string) => {
    return readDb().subjects.find(s => s.id === id);
  },
  createSubject: (subject: Omit<Subject, "id" | "isArchived">) => {
    const db = readDb();
    const newSubject: Subject = {
      ...subject,
      id: "subj-" + Math.random().toString(36).substr(2, 9),
      isArchived: false
    };
    db.subjects.push(newSubject);
    writeDb(db);
    return newSubject;
  },
  updateSubject: (id: string, updates: Partial<Subject>) => {
    const db = readDb();
    const idx = db.subjects.findIndex(s => s.id === id);
    if (idx === -1) return null;
    db.subjects[idx] = { ...db.subjects[idx], ...updates };
    writeDb(db);
    return db.subjects[idx];
  },
  deleteSubject: (id: string) => {
    const db = readDb();
    const idx = db.subjects.findIndex(s => s.id === id);
    if (idx === -1) return false;
    db.subjects[idx].isArchived = true; // Soft delete / archive
    writeDb(db);
    return true;
  },

  getDocuments: (subjectId?: string) => {
    let docs = readDb().documents.filter(d => !d.isDeleted);
    if (subjectId) {
      docs = docs.filter(d => d.subjectId === subjectId);
    }
    return docs;
  },
  getDocumentById: (id: string) => {
    return readDb().documents.find(d => d.id === id && !d.isDeleted);
  },
  createDocument: (docData: Omit<DocumentRecord, "id" | "isDeleted" | "createdAt">) => {
    const db = readDb();
    const newDoc: DocumentRecord = {
      ...docData,
      id: "doc-" + Math.random().toString(36).substr(2, 9),
      isDeleted: false,
      createdAt: new Date().toISOString()
    };
    db.documents.push(newDoc);
    writeDb(db);
    return newDoc;
  },
  updateDocument: (id: string, updates: Partial<DocumentRecord>) => {
    const db = readDb();
    const idx = db.documents.findIndex(d => d.id === id);
    if (idx === -1) return null;
    db.documents[idx] = { ...db.documents[idx], ...updates };
    writeDb(db);
    return db.documents[idx];
  },
  deleteDocument: (id: string) => {
    const db = readDb();
    const idx = db.documents.findIndex(d => d.id === id);
    if (idx === -1) return false;
    db.documents[idx].isDeleted = true;
    writeDb(db);
    return true;
  },

  getTopics: (subjectId: string) => {
    return readDb().topics.filter(t => t.subjectId === subjectId);
  },
  setTopics: (subjectId: string, topics: Omit<Topic, "id" | "subjectId">[]) => {
    const db = readDb();
    // Remove old topics for this subject
    db.topics = db.topics.filter(t => t.subjectId !== subjectId);
    // Add new ones
    const addedTopics = topics.map(t => {
      const topic: Topic = {
        ...t,
        id: "topic-" + Math.random().toString(36).substr(2, 9),
        subjectId
      };
      db.topics.push(topic);
      return topic;
    });
    writeDb(db);
    return addedTopics;
  },

  getStudyPlan: (subjectId: string) => {
    return readDb().studyPlans.find(p => p.subjectId === subjectId && p.status === "active");
  },
  createStudyPlan: (plan: Omit<StudyPlan, "id" | "createdAt">, sessions: Omit<StudySession, "id" | "studyPlanId">[]) => {
    const db = readDb();
    const planId = "plan-" + Math.random().toString(36).substr(2, 9);
    
    // Archive any old plan for this subject
    db.studyPlans.forEach(p => {
      if (p.subjectId === plan.subjectId) p.status = "archived";
    });

    const newPlan: StudyPlan = {
      ...plan,
      id: planId,
      createdAt: new Date().toISOString()
    };
    db.studyPlans.push(newPlan);

    // Delete old sessions for this subject
    db.studySessions = db.studySessions.filter(s => s.subjectId !== plan.subjectId);

    // Add new sessions
    const createdSessions = sessions.map(s => {
      const sess: StudySession = {
        ...s,
        id: "sess-" + Math.random().toString(36).substr(2, 9),
        studyPlanId: planId
      };
      db.studySessions.push(sess);
      return sess;
    });

    writeDb(db);
    return { plan: newPlan, sessions: createdSessions };
  },
  getStudySessions: (planId: string) => {
    return readDb().studySessions.filter(s => s.studyPlanId === planId);
  },
  updateStudySessionStatus: (sessionId: string, status: "pending" | "completed" | "skipped") => {
    const db = readDb();
    const sess = db.studySessions.find(s => s.id === sessionId);
    if (!sess) return null;
    sess.status = status;
    writeDb(db);
    return sess;
  },

  getRevisionNotes: (subjectId: string) => {
    return readDb().revisionNotes.filter(n => n.subjectId === subjectId);
  },
  getRevisionNoteById: (id: string) => {
    return readDb().revisionNotes.find(n => n.id === id);
  },
  createRevisionNote: (note: Omit<RevisionNote, "id" | "createdAt">) => {
    const db = readDb();
    const newNote: RevisionNote = {
      ...note,
      id: "note-" + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString()
    };
    db.revisionNotes.push(newNote);
    writeDb(db);
    return newNote;
  },
  deleteRevisionNote: (id: string) => {
    const db = readDb();
    db.revisionNotes = db.revisionNotes.filter(n => n.id !== id);
    writeDb(db);
    return true;
  },

  getResources: (subjectId: string) => {
    return readDb().learningResources.filter(r => r.subjectId === subjectId);
  },
  saveResources: (subjectId: string, resources: Omit<LearningResource, "id" | "subjectId" | "isSaved">[]) => {
    const db = readDb();
    // Keep saved resources, replace others
    const saved = db.learningResources.filter(r => r.subjectId === subjectId && r.isSaved);
    const newResources = resources.map(r => ({
      ...r,
      id: "res-" + Math.random().toString(36).substr(2, 9),
      subjectId,
      isSaved: false
    }));
    
    db.learningResources = [
      ...db.learningResources.filter(r => r.subjectId !== subjectId),
      ...saved,
      ...newResources
    ];
    writeDb(db);
    return db.learningResources.filter(r => r.subjectId === subjectId);
  },
  toggleSaveResource: (id: string, isSaved: boolean) => {
    const db = readDb();
    const res = db.learningResources.find(r => r.id === id);
    if (!res) return null;
    res.isSaved = isSaved;
    writeDb(db);
    return res;
  },

  getChatSessions: (subjectId?: string) => {
    let sessions = readDb().chatSessions.filter(s => !s.isDeleted);
    if (subjectId) {
      sessions = sessions.filter(s => s.subjectId === subjectId);
    }
    return sessions.sort((a,b) => b.lastActivity.localeCompare(a.lastActivity));
  },
  createChatSession: (subjectId: string, mode: ChatSession["mode"], title?: string) => {
    const db = readDb();
    const newSession: ChatSession = {
      id: "chat-" + Math.random().toString(36).substr(2, 9),
      subjectId,
      mode,
      title: title || `Copilot (${mode})`,
      lastActivity: new Date().toISOString(),
      isDeleted: false
    };
    db.chatSessions.push(newSession);
    writeDb(db);
    return newSession;
  },
  renameChatSession: (id: string, title: string) => {
    const db = readDb();
    const sess = db.chatSessions.find(s => s.id === id);
    if (!sess) return null;
    sess.title = title;
    sess.lastActivity = new Date().toISOString();
    writeDb(db);
    return sess;
  },
  deleteChatSession: (id: string) => {
    const db = readDb();
    const sess = db.chatSessions.find(s => s.id === id);
    if (!sess) return false;
    sess.isDeleted = true;
    writeDb(db);
    return true;
  },
  getChatMessages: (sessionId: string) => {
    return readDb().chatMessages.filter(m => m.sessionId === sessionId).sort((a,b) => a.createdAt.localeCompare(b.createdAt));
  },
  addChatMessage: (sessionId: string, role: "user" | "assistant", content: string, citations: { title: string; relevance: number }[] = []) => {
    const db = readDb();
    const newMsg: ChatMessage = {
      id: "msg-" + Math.random().toString(36).substr(2, 9),
      sessionId,
      role,
      content,
      citations,
      createdAt: new Date().toISOString()
    };
    db.chatMessages.push(newMsg);
    
    // Update session activity
    const sess = db.chatSessions.find(s => s.id === sessionId);
    if (sess) {
      sess.lastActivity = new Date().toISOString();
    }
    
    writeDb(db);
    return newMsg;
  }
};
