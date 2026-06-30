import React, { useState } from "react";
import { Sparkles, Loader2, AlertCircle, TrendingUp, HelpCircle, CheckCircle } from "lucide-react";
import { Topic, Subject } from "../types";

interface TopicAnalysisViewProps {
  topics: Topic[];
  subjects: Subject[];
  activeSubjectId: string | null;
  onRunAnalysis: (subjectId: string) => Promise<void>;
  isLoading: boolean;
}

export default function TopicAnalysisView({
  topics,
  subjects,
  activeSubjectId,
  onRunAnalysis,
  isLoading
}: TopicAnalysisViewProps) {
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const activeSubject = subjects.find(s => s.id === activeSubjectId);

  const handleAnalyzeClick = async () => {
    if (!activeSubjectId) {
      setErrorMsg("Please select an active subject in the dashboard first.");
      return;
    }
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await onRunAnalysis(activeSubjectId);
      setSuccessMsg("AI topic analysis completed successfully!");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to analyze study materials. Ensure documents are uploaded first.");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">AI Topic Extraction</h2>
          <p className="text-xs text-slate-400 mt-1">Harness Gemini 3.5 to auto-map dense textbook chapters into high-value exam topics.</p>
        </div>
        {activeSubject && (
          <button
            onClick={handleAnalyzeClick}
            disabled={isLoading}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white disabled:text-slate-500 text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {isLoading ? "Running AI Engine..." : "Analyze Study Materials"}
          </button>
        )}
      </div>

      {!activeSubjectId ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <AlertCircle className="h-10 w-10 text-slate-600 mx-auto" />
          <h4 className="font-display font-bold text-base text-slate-300">No Subject Active</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Please pick a course subject from the Dashboard or My Subjects page to analyze its uploaded textbook files.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Course Banner */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-500">Active Course Target</span>
              <h3 className="font-display font-bold text-lg text-white mt-1">{activeSubject?.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{activeSubject?.description || "No course description."}</p>
            </div>
            <div className="flex gap-4">
              <div className="text-center bg-slate-800/40 border border-slate-700/50 px-4 py-2 rounded-xl">
                <span className="text-[10px] text-slate-500 font-mono block uppercase">Analyzed Topics</span>
                <span className="text-sm font-bold text-white font-mono">{topics.length}</span>
              </div>
            </div>
          </div>

          {/* Messages */}
          {errorMsg && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              {successMsg}
            </div>
          )}

          {/* Topics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {topics.map((topic) => {
              return (
                <div
                  key={topic.id}
                  className="bg-slate-900/40 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 space-y-4 transition-all relative overflow-hidden group"
                >
                  {/* Priority border strip */}
                  <div 
                    className={`absolute top-0 bottom-0 left-0 w-1.5 ${
                      topic.priorityLevel === "critical"
                        ? "bg-rose-500"
                        : topic.priorityLevel === "high"
                        ? "bg-amber-500"
                        : topic.priorityLevel === "medium"
                        ? "bg-blue-500"
                        : "bg-slate-600"
                    }`}
                  ></div>

                  <div className="pl-2 space-y-3">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className={`text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-md ${
                          topic.priorityLevel === "critical"
                            ? "bg-rose-500/10 text-rose-400"
                            : topic.priorityLevel === "high"
                            ? "bg-amber-500/10 text-amber-400"
                            : "bg-indigo-500/10 text-indigo-400"
                        }`}>
                          {topic.priorityLevel} priority
                        </span>
                        <h4 className="text-base font-bold text-white mt-2 leading-snug">{topic.name}</h4>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 font-mono block uppercase">Exam Prob</span>
                        <span className="text-lg font-bold text-white font-mono">{topic.examProbability}%</span>
                      </div>
                    </div>

                    <div className="border-t border-slate-800/80 pt-3">
                      <span className="text-[10px] text-slate-500 uppercase font-mono font-bold tracking-wider flex items-center gap-1.5">
                        <HelpCircle className="h-3.5 w-3.5 text-slate-500" />
                        AI Extraction Log Reasoning
                      </span>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{topic.aiReason}</p>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
                        <TrendingUp className="h-3.5 w-3.5 text-indigo-400" />
                        <span>Importance Score: {topic.importanceScore}/100</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {topics.length === 0 && !isLoading && (
              <div className="col-span-full py-16 text-center space-y-3 bg-slate-950/20 border border-slate-800 rounded-3xl">
                <Sparkles className="h-10 w-10 text-indigo-400 mx-auto animate-pulse" />
                <h4 className="font-display font-bold text-base text-slate-300">No Topics Analyzed</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Make sure you've uploaded study materials for this subject, then click **Analyze Study Materials** above to run the extraction engine.
                </p>
              </div>
            )}

            {isLoading && (
              <div className="col-span-full py-16 text-center space-y-3 bg-slate-950/20 border border-slate-800 rounded-3xl">
                <Loader2 className="h-10 w-10 text-indigo-400 mx-auto animate-spin" />
                <h4 className="font-display font-bold text-base text-slate-300">Extracting Course Topics...</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Gemini 3.5 is reading, summarizing, and evaluating your document files. This may take a few seconds.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
