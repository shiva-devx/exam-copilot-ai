import React, { useState } from "react";
import { Sparkles, Loader2, BookOpen, FileText, Trash2, ArrowLeft, ChevronRight, Copy, Check, AlertCircle } from "lucide-react";
import { RevisionNote, Topic, Subject } from "../types";

interface NotesViewProps {
  notes: RevisionNote[];
  topics: Topic[];
  subjects: Subject[];
  activeSubjectId: string | null;
  onGenerateNote: (payload: any) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  isLoading: boolean;
}

export default function NotesView({
  notes,
  topics,
  subjects,
  activeSubjectId,
  onGenerateNote,
  onDeleteNote,
  isLoading
}: NotesViewProps) {
  const [selectedTopicName, setSelectedTopicName] = useState("");
  const [noteType, setNoteType] = useState<RevisionNote["noteType"]>("quick-revision");
  const [customTitle, setCustomTitle] = useState("");
  const [activeNote, setActiveNote] = useState<RevisionNote | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const activeSubject = subjects.find(s => s.id === activeSubjectId);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubjectId) {
      setErrorMsg("Please select an active subject.");
      return;
    }
    if (!selectedTopicName) {
      setErrorMsg("Please select a topic.");
      return;
    }

    setErrorMsg("");
    try {
      await onGenerateNote({
        subjectId: activeSubjectId,
        topicName: selectedTopicName,
        noteType,
        title: customTitle.trim() || undefined
      });
      // Clear inputs
      setCustomTitle("");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to generate note.");
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Safe manual markdown parser/renderer for clean, direct, secure HTML inside the preview without library overhead
  const renderSimpleMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith("### ")) {
        return <h4 key={idx} className="text-base font-bold text-slate-100 mt-4 mb-2">{line.replace("### ", "")}</h4>;
      }
      if (line.startsWith("## ")) {
        return <h3 key={idx} className="text-lg font-bold text-white mt-5 mb-3 border-b border-slate-800 pb-1.5">{line.replace("## ", "")}</h3>;
      }
      if (line.startsWith("# ")) {
        return <h2 key={idx} className="text-xl font-display font-bold text-white mt-6 mb-4">{line.replace("# ", "")}</h2>;
      }
      // Bullet points
      if (line.startsWith("- ") || line.startsWith("* ")) {
        return (
          <li key={idx} className="ml-5 list-disc text-slate-300 text-sm py-0.5 leading-relaxed">
            {line.substring(2)}
          </li>
        );
      }
      // Ordered points
      const orderedMatch = line.match(/^(\d+)\.\s(.*)/);
      if (orderedMatch) {
        return (
          <li key={idx} className="ml-5 list-decimal text-slate-300 text-sm py-0.5 leading-relaxed">
            {orderedMatch[2]}
          </li>
        );
      }
      // Blockquotes
      if (line.startsWith("> ")) {
        return (
          <blockquote key={idx} className="border-l-4 border-indigo-500 bg-slate-850/50 p-3 my-3 text-slate-300 text-xs italic rounded-r-xl">
            {line.replace("> ", "")}
          </blockquote>
        );
      }
      // Empty lines
      if (!line.trim()) {
        return <div key={idx} className="h-2"></div>;
      }
      // Standard Paragraph
      return (
        <p key={idx} className="text-sm text-slate-300 leading-relaxed my-1.5">
          {line}
        </p>
      );
    });
  };

  const filteredNotes = activeSubjectId ? notes.filter(n => n.subjectId === activeSubjectId) : notes;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back to Notes catalog button */}
      {activeNote && (
        <button
          onClick={() => setActiveNote(null)}
          className="text-slate-400 hover:text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Notes Hub
        </button>
      )}

      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">AI Revision Notes</h2>
          <p className="text-xs text-slate-400 mt-1">Generate high-pedagogy summaries, Feynman guides, or predictive exam Q&As.</p>
        </div>
      </div>

      {activeNote ? (
        /* ACTIVE NOTE READER VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6">
            <div className="flex justify-between items-start gap-4 border-b border-slate-800 pb-5">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/15 rounded-md">
                  {activeNote.noteType.replace("-", " ")}
                </span>
                <h3 className="text-xl font-display font-bold text-white mt-3">{activeNote.title}</h3>
                <span className="text-[10px] font-mono text-slate-500 block mt-1.5">
                  Topic: {activeNote.topicName} • Word Count: {activeNote.wordCount}
                </span>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => handleCopy(activeNote.content)}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700/60 text-xs flex items-center gap-1.5 cursor-pointer"
                  title="Copy Content"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  <span className="sr-only sm:not-sr-only text-[10px] font-bold">{copied ? "Copied" : "Copy"}</span>
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete this revision note?")) {
                      onDeleteNote(activeNote.id);
                      setActiveNote(null);
                    }
                  }}
                  className="p-2 bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 border border-rose-500/20 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                  title="Delete Note"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Note Markdown Content Body */}
            <div className="space-y-1 font-sans select-text">
              {renderSimpleMarkdown(activeNote.content)}
            </div>
          </div>

          {/* Sidebar recommendations for Note */}
          <div className="space-y-6">
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6">
              <h4 className="font-display font-bold text-base text-slate-200">Study Tips</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Use the Copilot Tutor chat to ask deep questions about this specific note! Just select the tutor mode, reference these details, and let our AI resolve any confusion.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* NOTES DIRECTORY & GENERATOR HUB */
        <div className="space-y-8">
          {activeSubjectId ? (
            /* Note Generation Panel */
            <form onSubmit={handleGenerate} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 max-w-3xl">
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-400" />
                Generate New Study Blueprint
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1.5">Target Topic *</label>
                  <select
                    required
                    value={selectedTopicName}
                    onChange={e => setSelectedTopicName(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">-- Choose Topic --</option>
                    {topics.map(t => (
                      <option key={t.id} value={t.name}>{t.name}</option>
                    ))}
                    {topics.length === 0 && (
                      <option value="" disabled>Run Topic Analysis First</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1.5">Pedagogical Note Style *</label>
                  <select
                    required
                    value={noteType}
                    onChange={e => setNoteType(e.target.value as any)}
                    className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="quick-revision">Quick Revision (Short Bullet points)</option>
                    <option value="detailed">Detailed (In-depth reference blueprint)</option>
                    <option value="exam-answer">Exam Answer Structure (Structured template)</option>
                    <option value="feynman">Feynman Technique (Simple 10y/o style)</option>
                    <option value="cheat-sheet">Cheat Sheet (Formulas & Complexities)</option>
                    <option value="important-questions">Important Questions & Solutions</option>
                    <option value="last-minute">Last Minute Checklist (High priority facts)</option>
                    <option value="viva-prep">Viva Voce Prep (Oral exam Q&As)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1.5">Custom Title (Optional)</label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={e => setCustomTitle(e.target.value)}
                    placeholder="e.g. Tree Traversal Deep-dive"
                    className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  {errorMsg}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
                <button
                  type="submit"
                  disabled={isLoading || topics.length === 0}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-850 text-white disabled:text-slate-500 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {isLoading ? "Generating with Gemini..." : "Synthesize AI Note"}
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 text-center">
              <p className="text-xs text-slate-500">Pick an active subject to generate fresh study blueprints.</p>
            </div>
          )}

          {/* Notes Directory */}
          <div className="space-y-4">
            <h3 className="font-display font-bold text-base text-white">Saved Notes Library</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNotes.map((note) => {
                return (
                  <div
                    key={note.id}
                    onClick={() => setActiveNote(note)}
                    className="bg-slate-900/40 border border-slate-800 hover:border-indigo-500/40 p-5 rounded-2xl flex flex-col justify-between h-44 cursor-pointer hover:shadow-lg transition-all group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 bg-slate-800 text-slate-300 rounded">
                          {note.noteType.replace("-", " ")}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm("Delete this revision note?")) {
                              onDeleteNote(note.id);
                            }
                          }}
                          className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          title="Delete note"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <h4 className="text-sm font-bold text-slate-200 line-clamp-2 leading-snug group-hover:text-indigo-400 transition-colors">
                        {note.title}
                      </h4>
                    </div>

                    <div className="border-t border-slate-850 pt-3 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="truncate max-w-[130px]">Topic: {note.topicName}</span>
                      <span className="font-mono flex items-center gap-1 shrink-0 text-slate-400">
                        {note.wordCount} words
                        <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}

              {filteredNotes.length === 0 && (
                <div className="col-span-full py-16 text-center space-y-3 bg-slate-950/20 border border-slate-800 rounded-3xl">
                  <FileText className="h-10 w-10 text-slate-700 mx-auto" />
                  <h4 className="font-display font-bold text-base text-slate-300">Notes Library Empty</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    Select a subject and active topic above, then trigger Gemini note synthesis to begin filling your vault!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
