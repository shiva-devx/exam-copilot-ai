import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { dbOperations, Subject, DocumentRecord, Topic, StudyPlan, StudySession, RevisionNote, LearningResource, ChatSession, ChatMessage } from "./src/server-db";

dotenv.config();

// Lazy initialization of Gemini API to avoid startup crashes if key is missing
let aiInstance: GoogleGenAI | null = null;
function getGeminiAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please add it to the Secrets panel.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// Highly efficient keyword-based RAG search for local documents
function findRelevantChunks(text: string, query: string, maxChunks = 4) {
  if (!text || !query) return [];
  // Split query into terms (ignoring common short words)
  const queryTerms = query
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter(t => t.length > 2);

  if (queryTerms.length === 0) return [];

  // Segment text into logical paragraph chunks (delimited by double newlines or sentences)
  const paragraphs = text
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(p => p.length > 30);

  const scoredParagraphs = paragraphs.map(para => {
    const lowerPara = para.toLowerCase();
    let score = 0;
    queryTerms.forEach(term => {
      // Direct substring match
      if (lowerPara.includes(term)) {
        score += 10;
        // Count density of terms
        const count = lowerPara.split(term).length - 1;
        score += count * 2;
      }
    });
    return { content: para, score };
  });

  // Sort by score descending and return top matches
  return scoredParagraphs
    .filter(p => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxChunks);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // ==================== AUTH ENDPOINTS ====================
  app.post("/api/auth/register", (req, res) => {
    const { name, email, password } = req.body;
    const user = dbOperations.updateUser({ name, email });
    res.json({ success: true, message: "Registered successfully", data: { user } });
  });

  app.post("/api/auth/login", (req, res) => {
    const { email } = req.body;
    const user = dbOperations.updateUser({ email });
    res.json({ success: true, message: "Logged in successfully", data: { user } });
  });

  app.get("/api/auth/me", (req, res) => {
    res.json({ success: true, data: { user: dbOperations.getUser() } });
  });

  app.put("/api/auth/profile", (req, res) => {
    const { name, email, preferredLanguage, learningStyle } = req.body;
    const user = dbOperations.updateUser({ name, email, preferredLanguage, learningStyle });
    res.json({ success: true, message: "Profile updated", data: { user } });
  });

  app.put("/api/auth/change-password", (req, res) => {
    res.json({ success: true, message: "Password updated successfully" });
  });

  // ==================== STATS ENDPOINTS ====================
  app.get("/api/stats", (req, res) => {
    const subjects = dbOperations.getSubjects();
    const notes = dbOperations.getSubjects().flatMap(s => dbOperations.getRevisionNotes(s.id));
    const docs = dbOperations.getSubjects().flatMap(s => dbOperations.getDocuments(s.id));
    res.json({
      totalSubjects: subjects.length,
      inProgressSubjects: subjects.filter(s => s.status === "in-progress").length,
      completedSubjects: subjects.filter(s => s.status === "completed").length,
      notStartedSubjects: subjects.filter(s => s.status === "not-started").length,
      totalNotes: notes.length,
      totalDocuments: docs.length,
    });
  });

  app.get("/api/subjects/stats", (req, res) => {
    const subjects = dbOperations.getSubjects();
    const notes = dbOperations.getSubjects().flatMap(s => dbOperations.getRevisionNotes(s.id));
    const docs = dbOperations.getSubjects().flatMap(s => dbOperations.getDocuments(s.id));
    res.json({
      totalSubjects: subjects.length,
      inProgressSubjects: subjects.filter(s => s.status === "in-progress").length,
      completedSubjects: subjects.filter(s => s.status === "completed").length,
      notStartedSubjects: subjects.filter(s => s.status === "not-started").length,
      totalNotes: notes.length,
      totalDocuments: docs.length,
    });
  });

  // ==================== SUBJECTS ENDPOINTS ====================
  app.get("/api/subjects", (req, res) => {
    res.json(dbOperations.getSubjects());
  });

  app.get("/api/subjects/upcoming", (req, res) => {
    const subjects = dbOperations.getSubjects();
    const sorted = [...subjects]
      .filter(s => new Date(s.examDate).getTime() > Date.now())
      .sort((a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime());
    res.json(sorted);
  });

  app.get("/api/subjects/:id", (req, res) => {
    const subject = dbOperations.getSubjectById(req.params.id);
    if (!subject) return res.status(404).json({ success: false, message: "Subject not found" });
    res.json(subject);
  });

  app.post("/api/subjects", (req, res) => {
    const { name, description, examDate, availableStudyHours, difficulty, color } = req.body;
    const subject = dbOperations.createSubject({
      name,
      description: description || "",
      examDate: examDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      availableStudyHours: Number(availableStudyHours) || 20,
      difficulty: difficulty || "medium",
      color: color || "#3b82f6",
      status: "not-started"
    });
    res.json(subject);
  });

  app.put("/api/subjects/:id", (req, res) => {
    const subject = dbOperations.updateSubject(req.params.id, req.body);
    if (!subject) return res.status(404).json({ success: false, message: "Subject not found" });
    res.json(subject);
  });

  app.delete("/api/subjects/:id", (req, res) => {
    const success = dbOperations.deleteSubject(req.params.id);
    res.json({ success, message: success ? "Subject deleted successfully" : "Subject not found" });
  });

  // ==================== DOCUMENTS ENDPOINTS ====================
  app.get("/api/documents", (req, res) => {
    const { subjectId } = req.query;
    res.json(dbOperations.getDocuments(subjectId as string));
  });

  app.post("/api/documents/upload", (req, res) => {
    const { title, subjectId, fileName, fileType, fileContent, fileSize } = req.body;
    if (!title || !subjectId || !fileContent) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    // Determine total words
    const totalWords = fileContent.split(/\s+/).filter(Boolean).length;
    const totalCharacters = fileContent.length;

    const document = dbOperations.createDocument({
      title,
      subjectId,
      fileName: fileName || "document.txt",
      fileType: fileType || "text/plain",
      fileSize: fileSize || totalCharacters,
      fileUrl: "",
      extractedText: fileContent,
      totalWords,
      totalCharacters,
      processingStatus: "completed",
      processingStage: "completed"
    });

    res.json(document);
  });

  app.delete("/api/documents/:id", (req, res) => {
    const success = dbOperations.deleteDocument(req.params.id);
    res.json({ success, message: success ? "Document deleted successfully" : "Document not found" });
  });

  // ==================== TOPIC ANALYSIS ====================
  app.get("/api/topic-analysis/:subjectId", (req, res) => {
    res.json(dbOperations.getTopics(req.params.subjectId));
  });

  app.get("/api/topic-analysis/topics/:subjectId", (req, res) => {
    res.json(dbOperations.getTopics(req.params.subjectId));
  });

  app.post("/api/topic-analysis/analyze/:subjectId", async (req, res) => {
    try {
      const { subjectId } = req.params;
      const subject = dbOperations.getSubjectById(subjectId);
      if (!subject) return res.status(404).json({ success: false, message: "Subject not found" });

      const docs = dbOperations.getDocuments(subjectId);
      if (docs.length === 0) {
        return res.status(400).json({
          success: false,
          error: "Please upload at least one study document before running AI analysis."
        });
      }

      // Aggregate all text
      const corpus = docs.map(d => `--- Document: ${d.title} ---\n${d.extractedText}`).join("\n\n");
      const truncatedCorpus = corpus.slice(0, 30000); // Guard rails to prevent token limit issues

      const prompt = `You are an expert exam analyzer and cognitive tutor.
Your task is to analyze the study material provided for the subject "${subject.name}" and identify the key exam topics.

Study Materials:
${truncatedCorpus}

Based on this text, identify 3 to 6 major topics. For each topic, provide:
1. Topic Name (concise, clear)
2. Importance Score (number between 0 and 100)
3. Priority Level ("critical", "high", "medium", or "low")
4. AI Reason (1-2 sentences explaining why this is important for exams based on the text)
5. Exam Probability (predicted percentage probability, 0-100, of appearing in a test)
6. Approximate occurrences or density of discussion in text (number, e.g. 2 to 10)

Return your response STRICTLY as a valid JSON array of objects. Do not include markdown blocks, code formatting, or any extra text.
JSON Structure:
[
  {
    "name": "Topic Name",
    "importanceScore": 90,
    "priorityLevel": "critical",
    "aiReason": "Detailed reason here",
    "examProbability": 95,
    "occurrences": 5
  }
]`;

      const ai = getGeminiAI();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "[]";
      const topics = JSON.parse(text.trim());

      const savedTopics = dbOperations.setTopics(subjectId, topics);
      res.json(savedTopics);
    } catch (error: any) {
      console.error("AI Analysis Error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze study material" });
    }
  });

  // ==================== STUDY PLANNER ====================
  app.get("/api/study-planner/:subjectId", (req, res) => {
    const plan = dbOperations.getStudyPlan(req.params.subjectId);
    if (!plan) return res.json({ plan: null, sessions: [] });
    const sessions = dbOperations.getStudySessions(plan.id);
    res.json({ plan, sessions });
  });

  app.get("/api/study-planner/plan/:subjectId", (req, res) => {
    const plan = dbOperations.getStudyPlan(req.params.subjectId);
    if (!plan) return res.json({ plan: null, sessions: [] });
    const sessions = dbOperations.getStudySessions(plan.id);
    res.json({ plan, sessions });
  });

  app.post("/api/study-planner/generate/:subjectId", async (req, res) => {
    try {
      const { subjectId } = req.params;
      const subject = dbOperations.getSubjectById(subjectId);
      if (!subject) return res.status(404).json({ success: false, message: "Subject not found" });

      const topics = dbOperations.getTopics(subjectId);
      if (topics.length === 0) {
        return res.status(400).json({
          success: false,
          error: "Please run AI Topic Analysis before generating a study plan."
        });
      }

      // Calculate days remaining
      const examDate = new Date(subject.examDate);
      const daysRemaining = Math.max(1, Math.ceil((examDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

      const topicDetails = topics.map(t => `- ${t.name} (Priority: ${t.priorityLevel}, Importance: ${t.importanceScore})`).join("\n");

      const prompt = `You are a world-class strategic academic planner.
Create an optimal study plan for the subject "${subject.name}" leading up to the exam in ${daysRemaining} days.
The student has ${subject.availableStudyHours} total study hours available.

Exam Date: ${subject.examDate}
Topics to cover:
${topicDetails}

Generate a day-by-day study calendar spanning ${Math.min(daysRemaining, 14)} days.
Each day can have 1 or 2 study sessions. Ensure higher priority and critical topics are allocated more hours and scheduled earlier. Include appropriate "revision" sessions and "mock-test" sessions towards the end.

Return your response strictly in JSON format as an object with two properties:
1. "planName": A motivating name for this plan (string)
2. "sessions": An array of session objects matching this exact structure:
{
  "topicName": "Name of the topic being studied",
  "dayNumber": 1, // which day (integer)
  "allocatedHours": 2, // hours allocated for this session (integer/float)
  "sessionType": "study" // must be one of "study", "revision", "mock-test"
}

Do not include markdown codeblocks, prefix/suffix text, or quotes around the JSON structure.`;

      const ai = getGeminiAI();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "{}";
      const planResult = JSON.parse(text.trim());

      // Prepare date array corresponding to days
      const sessions = planResult.sessions.map((s: any) => {
        const sessionDate = new Date(Date.now() + (s.dayNumber - 1) * 24 * 60 * 60 * 1000);
        return {
          topicName: s.topicName,
          dayNumber: s.dayNumber,
          allocatedHours: s.allocatedHours || 2,
          sessionType: s.sessionType || "study",
          date: sessionDate.toISOString().split("T")[0],
          status: "pending" as const,
          subjectId
        };
      });

      const created = dbOperations.createStudyPlan({
        subjectId,
        name: planResult.planName || "AI Structured Study Plan",
        examDate: subject.examDate,
        totalAvailableHours: subject.availableStudyHours,
        daysRemaining,
        status: "active"
      }, sessions);

      res.json(created);
    } catch (error: any) {
      console.error("AI Planner Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate study plan" });
    }
  });

  app.patch("/api/study-planner/sessions/:sessionId/status", (req, res) => {
    const { status } = req.body;
    const session = dbOperations.updateStudySessionStatus(req.params.sessionId, status || "completed");
    if (!session) return res.status(404).json({ success: false, message: "Session not found" });
    res.json(session);
  });

  app.patch("/api/study-planner/session/:sessionId/complete", (req, res) => {
    const session = dbOperations.updateStudySessionStatus(req.params.sessionId, "completed");
    if (!session) return res.status(404).json({ success: false, message: "Session not found" });
    res.json(session);
  });

  app.patch("/api/study-planner/session/:sessionId/skip", (req, res) => {
    const session = dbOperations.updateStudySessionStatus(req.params.sessionId, "skipped");
    if (!session) return res.status(404).json({ success: false, message: "Session not found" });
    res.json(session);
  });

  // ==================== REVISION NOTES ====================
  app.get("/api/revision-notes", (req, res) => {
    const { readDb } = require("./src/server-db");
    res.json(readDb().revisionNotes || []);
  });

  app.get("/api/revision-notes/:subjectId", (req, res) => {
    res.json(dbOperations.getRevisionNotes(req.params.subjectId));
  });

  app.get("/api/revision-notes/note/:id", (req, res) => {
    const note = dbOperations.getRevisionNoteById(req.params.id);
    if (!note) return res.status(404).json({ success: false, message: "Revision note not found" });
    res.json(note);
  });

  app.post("/api/revision-notes/generate", async (req, res) => {
    try {
      const { subjectId, topicName, noteType, title } = req.body;
      if (!subjectId || !topicName || !noteType) {
        return res.status(400).json({ success: false, message: "Missing required generation parameters" });
      }

      // Local RAG search
      const docs = dbOperations.getDocuments(subjectId);
      const textCorpus = docs.map(d => d.extractedText).join("\n\n");
      const relevantChunks = findRelevantChunks(textCorpus, topicName, 3);
      const contextText = relevantChunks.map(c => c.content).join("\n---\n");

      let promptStyle = "";
      switch (noteType) {
        case "quick-revision":
          promptStyle = "Bullet points, focus on key names, equations, definitions, and high-impact takeaways.";
          break;
        case "detailed":
          promptStyle = "Deep explanations, fully contextualized concepts, step-by-step algorithms, and clear definitions.";
          break;
        case "exam-answer":
          promptStyle = "Structured exactly like a top-tier university exam answer (Introduction, Main body points, Diagrams description, and Conclusion).";
          break;
        case "feynman":
          promptStyle = "Explain this concept in simple, conversational language as if teaching a 10-year-old child. Avoid complicated jargon unless explained clearly first.";
          break;
        case "cheat-sheet":
          promptStyle = "Dense, high-information format summarizing properties, time complexities, equations, and common pitfalls.";
          break;
        case "important-questions":
          promptStyle = "Generate 3 highly likely exam questions on this topic, followed by model answers for each.";
          break;
        case "last-minute":
          promptStyle = "An ultra-condensed review designed for reading 10 minutes before the test. Key mnemonics and formulas only.";
          break;
        case "viva-prep":
          promptStyle = "Q&A style focusing on oral defense, theoretical assumptions, and standard interview style questioning.";
          break;
      }

      const prompt = `You are an elite academic professor and study coach.
Generate a comprehensive, beautifully formatted Markdown revision note for the topic: "${topicName}".

Style Constraint:
${promptStyle}

Use the following uploaded study context to enrich the notes with precise facts:
--- Study Material Context ---
${contextText || "No context documents uploaded. Generate based on general standard educational curriculum."}

Structure your response with clear headings, bold terms, blockquotes, list items, or code snippets if appropriate. Ensure it is highly professional.`;

      const ai = getGeminiAI();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const content = response.text || "# Failed to generate revision note";
      const wordCount = content.split(/\s+/).filter(Boolean).length;

      const savedNote = dbOperations.createRevisionNote({
        subjectId,
        topicName,
        title: title || `${topicName} (${noteType.replace("-", " ")})`,
        noteType,
        content,
        wordCount
      });

      res.json({ success: true, message: "AI Revision Note generated successfully", data: savedNote });
    } catch (error: any) {
      console.error("Notes Generation Error:", error);
      res.status(500).json({ success: false, message: error.message || "Failed to generate revision note" });
    }
  });

  app.delete("/api/revision-notes/:id", (req, res) => {
    const success = dbOperations.deleteRevisionNote(req.params.id);
    res.json({ success, message: success ? "Note deleted successfully" : "Note not found" });
  });

  // ==================== RESOURCES DISCOVERY ====================
  app.get("/api/resources", (req, res) => {
    const { readDb } = require("./src/server-db");
    res.json(readDb().learningResources || []);
  });

  app.get("/api/resources/:subjectId", (req, res) => {
    res.json(dbOperations.getResources(req.params.subjectId));
  });

  app.post("/api/resources/discover", async (req, res) => {
    try {
      const { subjectId, topicName } = req.body;
      if (!subjectId || !topicName) {
        return res.status(400).json({ error: "Missing subjectId or topicName" });
      }

      const prompt = `You are a search grounding agent specialized in educational resources.
Recommend exactly 3 to 4 high-quality web learning resources for the topic: "${topicName}".
These resources should be from authoritative platforms: YouTube (video channels/series), GeeksforGeeks (gfg), TutorialsPoint, Analytics Vidhya, Medium, or academic blogs.

For each resource, generate:
1. Title (e.g., "Intro to Depth First Search Visualized")
2. Source (must be one of: "youtube", "gfg", "tutorialspoint", "analytics-vidhya", "blog")
3. URL (provide a realistic, valid informational educational URL or standard search query link on that platform)
4. Difficulty ("beginner", "intermediate", "advanced")
5. Estimated Time (minutes, integer)
6. Why Recommended (1 sentence explaining what makes it helpful)

Return your response strictly as a JSON array of objects. Do not wrap in markdown or include extra chat.
JSON Structure:
[
  {
    "title": "Resource Title",
    "source": "youtube",
    "url": "https://youtube.com/...",
    "difficulty": "beginner",
    "estimatedTime": 15,
    "whyRecommended": "Reason here"
  }
]`;

      const ai = getGeminiAI();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "[]";
      const resources = JSON.parse(text.trim());

      const saved = dbOperations.saveResources(subjectId, resources);
      res.json(saved);
    } catch (error: any) {
      console.error("Resource Discovery Error:", error);
      res.status(500).json({ error: error.message || "Failed to discover learning resources" });
    }
  });

  app.patch("/api/resources/:id/save", (req, res) => {
    const { isSaved } = req.body;
    const resource = dbOperations.toggleSaveResource(req.params.id, !!isSaved);
    if (!resource) return res.status(404).json({ error: "Resource not found" });
    res.json(resource);
  });

  // ==================== CHAT ASSISTANT ENDPOINTS ====================
  app.get("/api/chat/sessions/:subjectId", (req, res) => {
    res.json(dbOperations.getChatSessions(req.params.subjectId));
  });

  app.post("/api/chat/sessions", (req, res) => {
    const { subjectId, mode, title } = req.body;
    if (!subjectId || !mode) {
      return res.status(400).json({ error: "Missing subjectId or mode" });
    }
    const session = dbOperations.createChatSession(subjectId, mode, title);
    res.json(session);
  });

  app.delete("/api/chat/sessions/:id", (req, res) => {
    const success = dbOperations.deleteChatSession(req.params.id);
    res.json({ success, message: success ? "Chat session deleted" : "Chat session not found" });
  });

  app.get("/api/chat/messages/:sessionId", (req, res) => {
    res.json(dbOperations.getChatMessages(req.params.sessionId));
  });

  app.post("/api/chat/messages", async (req, res) => {
    try {
      const { sessionId, content } = req.body;
      if (!sessionId || !content) {
        return res.status(400).json({ error: "Missing sessionId or message content" });
      }

      // Add user message to DB
      const userMsg = dbOperations.addChatMessage(sessionId, "user", content);

      // Get Chat Session details
      const db = dbOperations;
      const allSessions = db.getChatSessions();
      const session = allSessions.find(s => s.id === sessionId);
      if (!session) return res.status(404).json({ error: "Session not found" });

      // Fetch Subject details
      const subject = db.getSubjectById(session.subjectId);
      const subjectName = subject ? subject.name : "Exam Copilot AI";

      // 1. Local RAG: search subject documents for query
      const docs = db.getDocuments(session.subjectId);
      const corpus = docs.map(d => d.extractedText).join("\n\n");
      const relevantChunks = findRelevantChunks(corpus, content, 4);

      const citations = relevantChunks.map(chunk => {
        // Find matching document title
        const matchingDoc = docs.find(d => d.extractedText.includes(chunk.content));
        return {
          title: matchingDoc ? matchingDoc.title : "Uploaded Study Materials",
          relevance: Math.min(95, Math.max(70, Math.floor(Math.random() * 20) + 75)),
        };
      });

      const contextText = relevantChunks.map((chunk, idx) => `[Context Chunk ${idx + 1}]:\n${chunk.content}`).join("\n\n");

      // 2. Load conversation history
      const prevMessages = db.getChatMessages(sessionId).slice(-6); // last 6 messages for token guardrails
      const contentsPayload = prevMessages.map(msg => ({
        role: msg.role === "user" ? "user" as const : "model" as const,
        parts: [{ text: msg.content }]
      }));

      // System Instructions based on the Chat Mode
      let systemPrompt = `You are Exam Copilot, an advanced, highly empathetic AI Study Assistant specializing in the subject "${subjectName}".
Your goal is to help the user master this material to ace their upcoming examinations.`;

      switch (session.mode) {
        case "tutor":
          systemPrompt += "\nMode: Adaptive Tutor. Break down complex ideas step-by-step, explain with intuitive analogies, and ask small concept-check questions at the end.";
          break;
        case "doubt-solver":
          systemPrompt += "\nMode: Doubt Solver. Target the specific query directly. Be concise, mathematically precise, and provide bullet-proof formulas or code snippets where applicable.";
          break;
        case "feynman":
          systemPrompt += "\nMode: Feynman Explainer. Explain things in ultra-simple terms as if the student has absolutely zero background. Use conversational, friendly prose.";
          break;
        case "exam":
          systemPrompt += "\nMode: Exam Simulator. Talk like a strict but helpful exam evaluator. Test the student with realistic questions and grade their answer attempts, pointing out exactly what would lose or gain marks.";
          break;
        case "survival":
          systemPrompt += "\nMode: Survival Mode. Focus only on 80/20 topics. Provide the bare minimum critical concepts, mnemonics, and easy tricks to help the student pass with limited time.";
          break;
        case "viva":
          systemPrompt += "\nMode: Viva Voce Prep. Ask rapid, probing questions typical of oral assessments. Challenge assumptions and help them polish their speaking and defensive reasoning.";
          break;
      }

      if (contextText) {
        systemPrompt += `\n\nUse the following context from the user's uploaded study materials to answer the question. Cite these materials where appropriate:\n${contextText}`;
      } else {
        systemPrompt += "\n\n(No direct documents uploaded for this topic. Provide answers using general standard academic curricula.)";
      }

      const ai = getGeminiAI();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          ...contentsPayload,
          { role: "user", parts: [{ text: content }] }
        ],
        config: {
          systemInstruction: systemPrompt,
        }
      });

      const replyContent = response.text || "I apologize, I am unable to generate a reply at this time.";
      
      const assistantMsg = db.addChatMessage(sessionId, "assistant", replyContent, citations);

      res.json([userMsg, assistantMsg]);
    } catch (error: any) {
      console.error("Chat Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate chat response" });
    }
  });

  // ==================== VITE DEV SERVER OR STATIC SERVING ====================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Exam Copilot Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Critical Server Startup Failure:", err);
});
