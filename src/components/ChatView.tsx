import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Sparkles, Send, Loader2, BookOpen, AlertCircle, Trash2, ArrowRight, Book, HelpCircle } from "lucide-react";
import { ChatSession, ChatMessage, Subject } from "../types";

interface ChatViewProps {
  sessions: ChatSession[];
  messages: ChatMessage[];
  subjects: Subject[];
  activeSubjectId: string | null;
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onCreateSession: (subjectId: string, mode: ChatSession["mode"]) => Promise<string>;
  onDeleteSession: (id: string) => Promise<void>;
  onSendMessage: (sessionId: string, content: string) => Promise<void>;
  isLoadingMessages: boolean;
  isSendingMessage: boolean;
}

const CHAT_MODES = [
  { id: "tutor", name: "Socratic Tutor", description: "Breaks down concepts step-by-step and poses interactive checks." },
  { id: "doubt-solver", name: "Direct Doubt Solver", description: "Gets straight to the point with equations and formulas." },
  { id: "feynman", name: "Feynman Explainer", description: "Explains complex ideas in simple language as if teaching a child." },
  { id: "exam", name: "Exam Simulator", description: "Acts as an examiner, tests you, grades attempts, and critiques." },
  { id: "survival", name: "Survival Mode", description: "Condenses info down to 80/20 rules to help you pass in a rush." },
  { id: "viva", name: "Viva Oral Examiner", description: "Fires rapid theoretical questions for interview prep." }
] as const;

export default function ChatView({
  sessions,
  messages,
  subjects,
  activeSubjectId,
  activeSessionId,
  onSelectSession,
  onCreateSession,
  onDeleteSession,
  onSendMessage,
  isLoadingMessages,
  isSendingMessage
}: ChatViewProps) {
  const [inputText, setInputText] = useState("");
  const [selectedMode, setSelectedMode] = useState<ChatSession["mode"]>("tutor");
  const [errorMsg, setErrorMsg] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeSubject = subjects.find(s => s.id === activeSubjectId);
  const activeSession = sessions.find(s => s.id === activeSessionId);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSendingMessage]);

  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubjectId) {
      setErrorMsg("Please select an active subject in the dashboard first.");
      return;
    }
    setErrorMsg("");
    try {
      const sessionId = await onCreateSession(activeSubjectId, selectedMode);
      onSelectSession(sessionId);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to launch session.");
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeSessionId || isSendingMessage) return;

    const textToSend = inputText.trim();
    setInputText("");
    try {
      await onSendMessage(activeSessionId, textToSend);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to send query.");
    }
  };

  return (
    <div className="h-[calc(100vh-90px)] flex flex-col lg:flex-row gap-6 animate-fade-in overflow-hidden">
      
      {/* LEFT COLUMN: SESSIONS LIST & INITIATION */}
      <div className="w-full lg:w-80 flex flex-col h-full bg-slate-900/40 border border-slate-800 rounded-2xl p-5 shrink-0 overflow-y-auto space-y-5">
        
        {/* Creator Trigger */}
        {activeSubjectId ? (
          <form onSubmit={handleStartSession} className="space-y-3.5 bg-slate-800/20 border border-slate-800 p-4 rounded-xl">
            <h3 className="text-xs font-bold uppercase text-slate-400 font-mono tracking-wider flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              New Chat Session
            </h3>

            <div>
              <label className="text-[10px] text-slate-500 font-bold block uppercase mb-1">Pedagogical Mode</label>
              <select
                value={selectedMode}
                onChange={e => setSelectedMode(e.target.value as any)}
                className="w-full bg-slate-800/80 border border-slate-700/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {CHAT_MODES.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              Start AI Buddy
            </button>
          </form>
        ) : (
          <div className="p-4 bg-slate-800/20 border border-slate-800 rounded-xl text-center">
            <p className="text-[11px] text-slate-500">Pick an active subject to start learning sessions.</p>
          </div>
        )}

        {/* Existing Sessions list */}
        <div className="flex-1 flex flex-col min-h-0 space-y-2.5">
          <h3 className="text-xs font-bold uppercase text-slate-400 font-mono tracking-wider">Active Sessions</h3>
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {sessions.map((sess) => {
              const isSelected = sess.id === activeSessionId;
              const modeLabel = CHAT_MODES.find(m => m.id === sess.mode)?.name || sess.mode;
              
              return (
                <div
                  key={sess.id}
                  onClick={() => onSelectSession(sess.id)}
                  className={`group p-3 rounded-xl border flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    isSelected 
                      ? "bg-indigo-600/20 text-indigo-300 border-indigo-500/80 shadow-md" 
                      : "bg-slate-800/10 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  <div className="min-w-0 flex-1 flex items-center gap-2.5">
                    <MessageSquare className={`h-4.5 w-4.5 shrink-0 ${isSelected ? "text-indigo-400" : "text-slate-500"}`} />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-semibold truncate text-slate-200">{sess.title}</h4>
                      <span className="text-[9px] uppercase font-mono font-semibold tracking-wider text-slate-500 block">{modeLabel}</span>
                    </div>
                  </div>

                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (confirm("Delete this session?")) {
                        await onDeleteSession(sess.id);
                      }
                    }}
                    className="p-1 text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Delete Chat"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}

            {sessions.length === 0 && (
              <p className="text-center py-8 text-xs text-slate-500">No current conversations.</p>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: ACTIVE CONVERSATION */}
      <div className="flex-1 flex flex-col h-full bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden">
        
        {activeSession ? (
          /* CONVERSATION ACTIVE */
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            
            {/* Header info bar */}
            <div className="p-4 border-b border-slate-800 bg-slate-900/20 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">{activeSession.title}</h3>
                <p className="text-[10px] text-slate-500 uppercase font-mono font-medium tracking-wider">
                  Mode: {CHAT_MODES.find(m => m.id === activeSession.mode)?.name}
                </p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                RAG Active
              </span>
            </div>

            {/* Message lists */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse text-right" : "mr-auto text-left"}`}
                  >
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                      isUser ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300"
                    }`}>
                      {isUser ? "U" : "C"}
                    </div>
                    
                    <div className="space-y-2">
                      <div className={`rounded-2xl p-4 text-xs leading-relaxed select-text ${
                        isUser 
                          ? "bg-indigo-600 text-white rounded-tr-none text-left" 
                          : "bg-slate-800/80 text-slate-200 border border-slate-800 rounded-tl-none whitespace-pre-wrap text-left"
                      }`}>
                        {msg.content}
                      </div>

                      {/* Render citations for CoPilot RAG replies */}
                      {!isUser && msg.citations && msg.citations.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {msg.citations.map((cite, cIdx) => (
                            <span 
                              key={cIdx}
                              className="inline-flex items-center gap-1 text-[9px] font-mono font-bold uppercase bg-slate-850/60 text-indigo-400 border border-indigo-500/10 px-2 py-0.5 rounded-md shadow-sm"
                              title={`Relevance: ${cite.relevance}%`}
                            >
                              <Book className="h-3 w-3 text-indigo-400" />
                              {cite.title}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isSendingMessage && (
                <div className="flex gap-3 mr-auto max-w-[80%]">
                  <div className="h-8 w-8 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                    C
                  </div>
                  <div className="bg-slate-800/80 text-slate-300 border border-slate-800 rounded-2xl rounded-tl-none p-4 text-xs flex items-center gap-2">
                    <Loader2 className="h-3.5 w-3.5 text-indigo-400 animate-spin" />
                    Analyzing study context and composing tutorial...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <form onSubmit={handleSend} className="p-4 border-t border-slate-800 bg-slate-900/20 flex gap-2">
              <input
                type="text"
                required
                disabled={isSendingMessage}
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                placeholder={`Ask the CoPilot about ${activeSubject?.name || "your materials"}...`}
                className="flex-1 bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={isSendingMessage || !inputText.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white disabled:text-slate-500 p-3 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        ) : (
          /* CONVERSATION IDLE */
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-4">
            <MessageSquare className="h-12 w-12 text-slate-700 animate-pulse" />
            <div className="space-y-1.5">
              <h4 className="font-display font-bold text-base text-slate-300">CoPilot Classroom is Idle</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Start a stateful study session using the left generator. Choose your teaching style and ask your hardest questions!
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
