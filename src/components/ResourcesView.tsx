import React, { useState } from "react";
import { Compass, Sparkles, Loader2, ExternalLink, Bookmark, Check, HelpCircle, AlertCircle, BookmarkCheck } from "lucide-react";
import { LearningResource, Subject, Topic } from "../types";

interface ResourcesViewProps {
  resources: LearningResource[];
  subjects: Subject[];
  topics: Topic[];
  activeSubjectId: string | null;
  onDiscoverResources: (subjectId: string, topicName: string) => Promise<void>;
  onToggleSaveResource: (id: string, isSaved: boolean) => Promise<void>;
  isLoading: boolean;
}

export default function ResourcesView({
  resources,
  subjects,
  topics,
  activeSubjectId,
  onDiscoverResources,
  onToggleSaveResource,
  isLoading
}: ResourcesViewProps) {
  const [selectedTopicName, setSelectedTopicName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  const activeSubject = subjects.find(s => s.id === activeSubjectId);

  const handleDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubjectId) {
      setErrorMsg("Please select an active subject.");
      return;
    }
    if (!selectedTopicName) {
      setErrorMsg("Please choose a topic.");
      return;
    }

    setErrorMsg("");
    try {
      await onDiscoverResources(activeSubjectId, selectedTopicName);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to discover web resources.");
    }
  };

  const handleSaveToggle = async (id: string, currentlySaved: boolean) => {
    setSavingId(id);
    try {
      await onToggleSaveResource(id, !currentlySaved);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingId(null);
    }
  };

  const getSourceBadge = (source: string) => {
    switch (source) {
      case "youtube":
        return <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 font-mono text-[9px] uppercase font-bold border border-red-500/20">YouTube</span>;
      case "gfg":
        return <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[9px] uppercase font-bold border border-emerald-500/20">GeeksForGeeks</span>;
      case "tutorialspoint":
        return <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono text-[9px] uppercase font-bold border border-amber-500/20">TutorialsPoint</span>;
      case "analytics-vidhya":
        return <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 font-mono text-[9px] uppercase font-bold border border-cyan-500/20">AnalyticsVidhya</span>;
      default:
        return <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[9px] uppercase font-bold border border-slate-700">Web Article</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">Resource Finder</h2>
          <p className="text-xs text-slate-400 mt-1">AI search grounding connects your topics directly with external tutorials, visualizers, and notes.</p>
        </div>
      </div>

      {!activeSubjectId ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <AlertCircle className="h-10 w-10 text-slate-600 mx-auto" />
          <h4 className="font-display font-bold text-base text-slate-300">No Subject Selected</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Choose a subject from the dashboard to run AI web discoveries.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Discovery Trigger Panel */}
          <form onSubmit={handleDiscover} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 max-w-3xl">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Compass className="h-5 w-5 text-indigo-400" />
              Discover External Learning Resources
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1.5">Target Topic Name *</label>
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

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={isLoading || topics.length === 0}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-850 text-white disabled:text-slate-500 font-semibold text-xs px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer h-[44px]"
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {isLoading ? "Searching Grounding..." : "Run AI Resource Search"}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {errorMsg}
              </div>
            )}
          </form>

          {/* Resources directory */}
          <div className="space-y-4">
            <h3 className="font-display font-bold text-base text-white">Recommended Resources</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((res) => {
                return (
                  <div
                    key={res.id}
                    className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-52 hover:border-slate-700 transition-all relative group"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        {getSourceBadge(res.source)}
                        
                        <button
                          onClick={() => handleSaveToggle(res.id, res.isSaved)}
                          disabled={savingId === res.id}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            res.isSaved
                              ? "bg-indigo-600/10 text-indigo-400 border-indigo-500/20"
                              : "bg-slate-800 text-slate-400 border-slate-700 hover:text-white"
                          }`}
                        >
                          {savingId === res.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : res.isSaved ? (
                            <BookmarkCheck className="h-3.5 w-3.5" />
                          ) : (
                            <Bookmark className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      <h4 className="text-sm font-bold text-slate-100 line-clamp-2 leading-snug">
                        {res.title}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {res.whyRecommended}
                      </p>
                    </div>

                    <div className="border-t border-slate-850 pt-3 flex items-center justify-between text-[10px] text-slate-500">
                      <span className="font-mono">Est: {res.estimatedTime}m • {res.difficulty}</span>
                      
                      <a
                        href={res.url || `https://www.google.com/search?q=${encodeURIComponent(res.title)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-all"
                      >
                        Visit Link
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                );
              })}

              {resources.length === 0 && !isLoading && (
                <div className="col-span-full py-16 text-center space-y-3 bg-slate-950/20 border border-slate-800 rounded-3xl">
                  <Compass className="h-10 w-10 text-slate-700 mx-auto" />
                  <h4 className="font-display font-bold text-base text-slate-300">No Resources Discovered</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    Choose a course topic and click **Run AI Resource Search** above. Our engine will crawl the web to find visual guides and tutorials!
                  </p>
                </div>
              )}

              {isLoading && (
                <div className="col-span-full py-16 text-center space-y-3 bg-slate-950/20 border border-slate-800 rounded-3xl">
                  <Loader2 className="h-10 w-10 text-indigo-400 mx-auto animate-spin" />
                  <h4 className="font-display font-bold text-base text-slate-300">Searching Web Grounding...</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    Gemini 3.5 is searching tutorials and visualizers for your topic. This may take a few seconds.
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
