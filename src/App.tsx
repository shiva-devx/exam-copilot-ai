import React, { useState, useEffect } from "react";
import { Loader2, GraduationCap } from "lucide-react";
import Sidebar, { ViewType } from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import SubjectsView from "./components/SubjectsView";
import DocumentsView from "./components/DocumentsView";
import TopicAnalysisView from "./components/TopicAnalysisView";
import PlannerView from "./components/PlannerView";
import NotesView from "./components/NotesView";
import ResourcesView from "./components/ResourcesView";
import ChatView from "./components/ChatView";
import { 
  Subject, 
  DocumentRecord, 
  Topic, 
  StudyPlan, 
  StudySession, 
  RevisionNote, 
  LearningResource, 
  ChatSession, 
  ChatMessage, 
  DashboardStats 
} from "./types";

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>("dashboard");
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(() => {
    return localStorage.getItem("exam_copilot_active_subject_id");
  });

  // State Inventory
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [activePlan, setActivePlan] = useState<StudyPlan | null>(null);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [revisionNotes, setRevisionNotes] = useState<RevisionNote[]>([]);
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  // Global counts/stats
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalSubjects: 0,
    inProgressSubjects: 0,
    completedSubjects: 0,
    notStartedSubjects: 0,
    totalNotes: 0,
    totalDocuments: 0
  });

  // Loading indicator states
  const [loadingSubjectData, setLoadingSubjectData] = useState(false);
  const [loadingTopicAnalysis, setLoadingTopicAnalysis] = useState(false);
  const [loadingStudyPlan, setLoadingStudyPlan] = useState(false);
  const [loadingRevisionNotes, setLoadingRevisionNotes] = useState(false);
  const [loadingResources, setLoadingResources] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingChatMessage, setSendingChatMessage] = useState(false);

  // Initial Discovery Load
  useEffect(() => {
    fetchInitialData();
  }, []);

  // Handle active subject shifts
  useEffect(() => {
    if (activeSubjectId) {
      localStorage.setItem("exam_copilot_active_subject_id", activeSubjectId);
      // Hot-swap matching state for topics, planners, chats, resources, and notes
      fetchSubjectSpecificData(activeSubjectId);
    } else {
      localStorage.removeItem("exam_copilot_active_subject_id");
      setTopics([]);
      setActivePlan(null);
      setStudySessions([]);
      setChatSessions([]);
      setChatMessages([]);
      setActiveSessionId(null);
    }
  }, [activeSubjectId]);

  // Handle active chat session loading
  useEffect(() => {
    if (activeSessionId) {
      fetchChatMessages(activeSessionId);
    } else {
      setChatMessages([]);
    }
  }, [activeSessionId]);

  const fetchInitialData = async () => {
    setLoadingSubjectData(true);
    try {
      const statsRes = await fetch("/api/stats");
      const stats = await statsRes.json();
      setDashboardStats(stats);

      const subjRes = await fetch("/api/subjects");
      const subjs = await subjRes.json();
      setSubjects(subjs);

      const docsRes = await fetch("/api/documents");
      const docs = await docsRes.json();
      setDocuments(docs);

      const notesRes = await fetch("/api/revision-notes");
      const notes = await notesRes.json();
      setRevisionNotes(notes);

      const resRes = await fetch("/api/resources");
      const rList = await resRes.json();
      setResources(rList);

      // Auto-focus first subject if none was selected previously
      if (subjs.length > 0 && !activeSubjectId) {
        setActiveSubjectId(subjs[0].id);
      }
    } catch (err) {
      console.error("Failed to fetch initial telemetry data:", err);
    } finally {
      setLoadingSubjectData(false);
    }
  };

  const fetchSubjectSpecificData = async (subjectId: string) => {
    try {
      // Topics
      const topicRes = await fetch(`/api/topic-analysis/topics/${subjectId}`);
      if (topicRes.ok) {
        const tList = await topicRes.json();
        setTopics(tList);
      }

      // Planner Calendar
      const planRes = await fetch(`/api/study-planner/plan/${subjectId}`);
      if (planRes.ok) {
        const planData = await planRes.json();
        setActivePlan(planData.plan);
        setStudySessions(planData.sessions || []);
      } else {
        setActivePlan(null);
        setStudySessions([]);
      }

      // Chat sessions
      const sessionRes = await fetch(`/api/chat/sessions/${subjectId}`);
      if (sessionRes.ok) {
        const sList = await sessionRes.json();
        setChatSessions(sList);
        if (sList.length > 0) {
          setActiveSessionId(sList[0].id);
        } else {
          setActiveSessionId(null);
        }
      }
    } catch (err) {
      console.error("Failed loading subject-bound contexts:", err);
    }
  };

  const fetchChatMessages = async (sessionId: string) => {
    setLoadingMessages(true);
    try {
      const msgRes = await fetch(`/api/chat/messages/${sessionId}`);
      if (msgRes.ok) {
        const mList = await msgRes.json();
        setChatMessages(mList);
      }
    } catch (err) {
      console.error("Failed to load messages:", err);
    } finally {
      setLoadingMessages(false);
    }
  };

  // SUBJECT MUTATORS
  const handleCreateSubject = async (subjPayload: any) => {
    try {
      const res = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subjPayload)
      });
      if (res.ok) {
        const newSub = await res.json();
        setSubjects(prev => [newSub, ...prev]);
        setActiveSubjectId(newSub.id);
        fetchInitialData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateSubject = async (id: string, subjPayload: any) => {
    try {
      const res = await fetch(`/api/subjects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subjPayload)
      });
      if (res.ok) {
        const updated = await res.json();
        setSubjects(prev => prev.map(s => s.id === id ? updated : s));
        fetchInitialData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSubject = async (id: string) => {
    try {
      const res = await fetch(`/api/subjects/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSubjects(prev => prev.filter(s => s.id !== id));
        if (activeSubjectId === id) {
          setActiveSubjectId(null);
        }
        fetchInitialData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // DOCUMENT MUTATORS
  const handleUploadDocument = async (docPayload: any) => {
    try {
      const res = await fetch("/api/documents/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(docPayload)
      });
      if (res.ok) {
        const doc = await res.json();
        setDocuments(prev => [doc, ...prev]);
        fetchInitialData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    try {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (res.ok) {
        setDocuments(prev => prev.filter(d => d.id !== id));
        fetchInitialData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // TOPIC EXTRACTION ENGINE
  const handleRunTopicAnalysis = async (subjectId: string) => {
    setLoadingTopicAnalysis(true);
    try {
      const res = await fetch(`/api/topic-analysis/analyze/${subjectId}`, { method: "POST" });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Extraction failed.");
      }
      const tList = await res.json();
      setTopics(tList);
    } finally {
      setLoadingTopicAnalysis(false);
    }
  };

  // AI STUDY PLAN GENERATOR
  const handleGenerateStudyPlan = async (subjectId: string) => {
    setLoadingStudyPlan(true);
    try {
      const res = await fetch(`/api/study-planner/generate/${subjectId}`, { method: "POST" });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Plan compilation failed.");
      }
      const planData = await res.json();
      setActivePlan(planData.plan);
      setStudySessions(planData.sessions || []);
    } finally {
      setLoadingStudyPlan(false);
    }
  };

  const handleMarkSessionComplete = async (sessionId: string) => {
    try {
      const res = await fetch(`/api/study-planner/sessions/${sessionId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "completed" })
      });
      if (res.ok) {
        const updated = await res.json();
        setStudySessions(prev => prev.map(s => s.id === sessionId ? updated : s));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkSessionSkip = async (sessionId: string) => {
    try {
      const res = await fetch(`/api/study-planner/sessions/${sessionId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "skipped" })
      });
      if (res.ok) {
        const updated = await res.json();
        setStudySessions(prev => prev.map(s => s.id === sessionId ? updated : s));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // REVISION NOTES HUB
  const handleGenerateRevisionNote = async (notePayload: any) => {
    setLoadingRevisionNotes(true);
    try {
      const res = await fetch("/api/revision-notes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(notePayload)
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Generation crashed.");
      }
      const newNote = await res.json();
      setRevisionNotes(prev => [newNote, ...prev]);
      fetchInitialData();
    } finally {
      setLoadingRevisionNotes(false);
    }
  };

  const handleDeleteRevisionNote = async (id: string) => {
    try {
      const res = await fetch(`/api/revision-notes/${id}`, { method: "DELETE" });
      if (res.ok) {
        setRevisionNotes(prev => prev.filter(n => n.id !== id));
        fetchInitialData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // RESOURCES FINDER
  const handleDiscoverResources = async (subjectId: string, topicName: string) => {
    setLoadingResources(true);
    try {
      const res = await fetch("/api/resources/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectId, topicName })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Resource exploration failed.");
      }
      const rList = await res.json();
      setResources(prev => [...rList, ...prev]);
      fetchInitialData();
    } finally {
      setLoadingResources(false);
    }
  };

  const handleToggleSaveResource = async (id: string, isSaved: boolean) => {
    try {
      const res = await fetch(`/api/resources/${id}/save`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSaved })
      });
      if (res.ok) {
        const updated = await res.json();
        setResources(prev => prev.map(r => r.id === id ? updated : r));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // STATEFUL CHAT ACTIONS
  const handleCreateChatSession = async (subjectId: string, mode: ChatSession["mode"]) => {
    const res = await fetch("/api/chat/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subjectId, mode })
    });
    if (!res.ok) {
      throw new Error("Could not initialize chat session.");
    }
    const session = await res.json();
    setChatSessions(prev => [session, ...prev]);
    return session.id;
  };

  const handleDeleteChatSession = async (id: string) => {
    const res = await fetch(`/api/chat/sessions/${id}`, { method: "DELETE" });
    if (res.ok) {
      setChatSessions(prev => prev.filter(s => s.id !== id));
      if (activeSessionId === id) {
        setActiveSessionId(null);
      }
    }
  };

  const handleSendChatMessage = async (sessionId: string, content: string) => {
    setSendingChatMessage(true);
    try {
      // Append user message immediately for real-time responsiveness
      const tempUserMsg: ChatMessage = {
        id: Math.random().toString(),
        sessionId,
        role: "user",
        content,
        citations: [],
        createdAt: new Date().toISOString()
      };
      setChatMessages(prev => [...prev, tempUserMsg]);

      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, content })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Chat engine offline.");
      }
      
      const responsePair = await res.json(); // returns array [userMessage, assistantMessage]
      
      // Sync messages list from server to get accurate IDs and citations
      fetchChatMessages(sessionId);
    } finally {
      setSendingChatMessage(false);
    }
  };

  const activeSubject = subjects.find(s => s.id === activeSubjectId);

  // VIEW RENDERING ENGINE
  const renderViewContent = () => {
    switch (currentView) {
      case "dashboard":
        return (
          <DashboardView
            stats={dashboardStats}
            subjects={subjects}
            topics={topics}
            activeSubjectId={activeSubjectId}
            onSelectSubject={setActiveSubjectId}
            onNavigateToView={setCurrentView}
          />
        );
      case "subjects":
        return (
          <SubjectsView
            subjects={subjects}
            onCreateSubject={handleCreateSubject}
            onUpdateSubject={handleUpdateSubject}
            onDeleteSubject={handleDeleteSubject}
            activeSubjectId={activeSubjectId}
            onSelectSubject={setActiveSubjectId}
          />
        );
      case "documents":
        return (
          <DocumentsView
            documents={documents}
            subjects={subjects}
            activeSubjectId={activeSubjectId}
            onUploadDocument={handleUploadDocument}
            onDeleteDocument={handleDeleteDocument}
          />
        );
      case "topics":
        return (
          <TopicAnalysisView
            topics={topics}
            subjects={subjects}
            activeSubjectId={activeSubjectId}
            onRunAnalysis={handleRunTopicAnalysis}
            isLoading={loadingTopicAnalysis}
          />
        );
      case "planner":
        return (
          <PlannerView
            plan={activePlan}
            sessions={studySessions}
            subjects={subjects}
            activeSubjectId={activeSubjectId}
            onGeneratePlan={handleGenerateStudyPlan}
            onMarkComplete={handleMarkSessionComplete}
            onMarkSkip={handleMarkSessionSkip}
            isLoading={loadingStudyPlan}
          />
        );
      case "notes":
        return (
          <NotesView
            notes={revisionNotes}
            topics={topics}
            subjects={subjects}
            activeSubjectId={activeSubjectId}
            onGenerateNote={handleGenerateRevisionNote}
            onDeleteNote={handleDeleteRevisionNote}
            isLoading={loadingRevisionNotes}
          />
        );
      case "resources":
        return (
          <ResourcesView
            resources={resources}
            subjects={subjects}
            topics={topics}
            activeSubjectId={activeSubjectId}
            onDiscoverResources={handleDiscoverResources}
            onToggleSaveResource={handleToggleSaveResource}
            isLoading={loadingResources}
          />
        );
      case "chat":
        return (
          <ChatView
            sessions={chatSessions}
            messages={chatMessages}
            subjects={subjects}
            activeSubjectId={activeSubjectId}
            activeSessionId={activeSessionId}
            onSelectSession={setActiveSessionId}
            onCreateSession={handleCreateChatSession}
            onDeleteSession={handleDeleteChatSession}
            onSendMessage={handleSendChatMessage}
            isLoadingMessages={loadingMessages}
            isSendingMessage={sendingChatMessage}
          />
        );
      default:
        return <div className="text-slate-400">View not found.</div>;
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      
      {/* Dynamic Left Sidebar Navigation */}
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        selectedSubjectName={activeSubject ? activeSubject.name : null}
      />

      {/* Main Area View container */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950">
        
        {/* Top Navbar */}
        <header className="h-[72px] border-b border-slate-800 px-8 flex items-center justify-between shrink-0 bg-slate-950">
          <div className="flex items-center gap-3">
            <GraduationCap className="h-5 w-5 text-indigo-300" />
            <h2 className="text-sm font-serif font-bold text-slate-100 uppercase tracking-wider">
              {currentView === "dashboard" ? "Exam Preparation Dashboard" : currentView.replace("-", " ") + " Workspace"}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {activeSubject && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-900/50 border border-slate-800 rounded-xl">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: activeSubject.color }} />
                <span className="text-xs text-slate-300 font-medium">{activeSubject.name}</span>
              </div>
            )}
            <div className="h-8 w-8 rounded-full bg-indigo-600/25 border border-indigo-500/20 flex items-center justify-center text-xs font-bold text-indigo-300">
              EC
            </div>
          </div>
        </header>

        {/* Inner Scroll Container */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          {loadingSubjectData && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="text-center space-y-3">
                <Loader2 className="h-10 w-10 text-indigo-400 animate-spin mx-auto" />
                <p className="text-xs text-slate-400">Connecting to Exam Copilot DB...</p>
              </div>
            </div>
          )}
          {renderViewContent()}
        </div>
      </main>
    </div>
  );
}
