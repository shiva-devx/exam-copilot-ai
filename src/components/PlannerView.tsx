import React, { useState } from "react";
import { Calendar, CheckCircle2, Clock, Play, Sparkles, Loader2, AlertCircle, AlertTriangle, Check, CornerDownRight } from "lucide-react";
import { StudyPlan, StudySession, Subject } from "../types";

interface PlannerViewProps {
  plan: StudyPlan | null;
  sessions: StudySession[];
  subjects: Subject[];
  activeSubjectId: string | null;
  onGeneratePlan: (subjectId: string) => Promise<void>;
  onMarkComplete: (sessionId: string) => Promise<void>;
  onMarkSkip: (sessionId: string) => Promise<void>;
  isLoading: boolean;
}

export default function PlannerView({
  plan,
  sessions,
  subjects,
  activeSubjectId,
  onGeneratePlan,
  onMarkComplete,
  onMarkSkip,
  isLoading
}: PlannerViewProps) {
  const [errorMsg, setErrorMsg] = useState("");
  const [updatingSessionId, setUpdatingSessionId] = useState<string | null>(null);

  const activeSubject = subjects.find(s => s.id === activeSubjectId);

  const handleGenerate = async () => {
    if (!activeSubjectId) {
      setErrorMsg("Please select an active subject first.");
      return;
    }
    setErrorMsg("");
    try {
      await onGeneratePlan(activeSubjectId);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to generate plan. Ensure you have extracted course topics first.");
    }
  };

  const handleStatusChange = async (sessionId: string, action: "complete" | "skip") => {
    setUpdatingSessionId(sessionId);
    try {
      if (action === "complete") {
        await onMarkComplete(sessionId);
      } else {
        await onMarkSkip(sessionId);
      }
    } catch (err) {
      console.error("Failed to update status", err);
    } finally {
      setUpdatingSessionId(null);
    }
  };

  // Calculate metrics
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter(s => s.status === "completed").length;
  const skippedSessions = sessions.filter(s => s.status === "skipped").length;
  const completionRate = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;
  const totalHours = sessions.reduce((acc, s) => acc + s.allocatedHours, 0);
  const hoursStudied = sessions.filter(s => s.status === "completed").reduce((acc, s) => acc + s.allocatedHours, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">Study Planner</h2>
          <p className="text-xs text-slate-400 mt-1">AI-generated day-by-day revision schedule matched with your exact examination timeline.</p>
        </div>
        {activeSubject && (
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white disabled:text-slate-500 text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {isLoading ? "Assembling Plan..." : plan ? "Regenerate Study Plan" : "Generate Study Plan"}
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          {errorMsg}
        </div>
      )}

      {!activeSubjectId ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <AlertCircle className="h-10 w-10 text-slate-600 mx-auto" />
          <h4 className="font-display font-bold text-base text-slate-300">No Active Subject Selected</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Please pick a course subject from the dashboard to review or generate its structured preparation schedule.
          </p>
        </div>
      ) : !plan ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
          <Calendar className="h-12 w-12 text-indigo-400 mx-auto animate-pulse" />
          <div className="space-y-1">
            <h4 className="font-display font-bold text-lg text-slate-200">No Plan Generated Yet</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              We need extracted course topics first. Make sure you have uploaded course materials and completed **AI Topic Extraction** before building the plan.
            </p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-500/25 text-indigo-300 text-xs font-semibold px-5 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
          >
            {isLoading ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
            ) : (
              <Sparkles className="h-4.5 w-4.5" />
            )}
            {isLoading ? "Assembling Plan..." : "Generate AI Planner Calendar"}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Plan Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-5 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">Plan Profile</span>
              <h4 className="text-sm font-semibold text-white truncate">{plan.name}</h4>
              <p className="text-[11px] text-slate-400">Created: {new Date(plan.createdAt).toLocaleDateString()}</p>
            </div>
            
            <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-5 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">Completion Rate</span>
              <div className="flex items-center gap-3">
                <h4 className="text-xl font-bold text-white font-mono">{completionRate}%</h4>
                <div className="flex-1 bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full transition-all" style={{ width: `${completionRate}%` }}></div>
                </div>
              </div>
              <p className="text-[10px] text-slate-400">{completedSessions} of {totalSessions} sessions done</p>
            </div>

            <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-5 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">Study Progress</span>
              <h4 className="text-xl font-bold text-white font-mono">{hoursStudied}h <span className="text-xs text-slate-500">/ {totalHours}h</span></h4>
              <p className="text-[10px] text-slate-400">Hours spent mastering material</p>
            </div>

            <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-5 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">Timeline Scope</span>
              <h4 className="text-xl font-bold text-white font-mono">{plan.daysRemaining} days</h4>
              <p className="text-[10px] text-slate-400">Countdown to target exam date</p>
            </div>
          </div>

          {/* Sessions Agenda */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h3 className="font-display font-bold text-base text-white mb-4">Day-by-Day Agenda</h3>
            
            <div className="space-y-4">
              {sessions.map((sess) => {
                const isCompleted = sess.status === "completed";
                const isSkipped = sess.status === "skipped";
                const isPending = sess.status === "pending";
                
                return (
                  <div
                    key={sess.id}
                    className={`bg-slate-850/30 border rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 ${
                      isCompleted 
                        ? "border-emerald-500/20 bg-emerald-500/[0.01]" 
                        : isSkipped 
                        ? "border-rose-500/20 bg-rose-500/[0.01]" 
                        : "border-slate-800/80 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      {/* Day count */}
                      <div className={`h-11 w-11 rounded-xl flex flex-col items-center justify-center border font-mono font-bold shrink-0 ${
                        isCompleted 
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                          : isSkipped 
                          ? "bg-rose-500/10 border-rose-500/20 text-rose-400" 
                          : "bg-slate-800 border-slate-700 text-slate-300"
                      }`}>
                        <span className="text-[10px] text-slate-500 font-medium">DAY</span>
                        <span className="text-sm -mt-1">{sess.dayNumber}</span>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 rounded ${
                            sess.sessionType === "mock-test"
                              ? "bg-rose-500/10 text-rose-400"
                              : sess.sessionType === "revision"
                              ? "bg-amber-500/10 text-amber-400"
                              : "bg-indigo-500/10 text-indigo-400"
                          }`}>
                            {sess.sessionType}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">{sess.date}</span>
                        </div>
                        <h4 className={`text-sm font-semibold mt-1 flex items-center gap-1 ${isCompleted ? "text-slate-400 line-through" : "text-white"}`}>
                          {sess.topicName}
                        </h4>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 border-slate-800/60 pt-3 md:pt-0">
                      <div className="flex items-center gap-1.5 text-slate-400 font-mono text-xs">
                        <Clock className="h-4 w-4 text-slate-500" />
                        <span>{sess.allocatedHours} Hours</span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {updatingSessionId === sess.id ? (
                          <Loader2 className="h-5 w-5 text-indigo-400 animate-spin" />
                        ) : isPending ? (
                          <>
                            <button
                              onClick={() => handleStatusChange(sess.id, "complete")}
                              className="bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/20 p-2 rounded-lg text-xs transition-all flex items-center gap-1 cursor-pointer"
                              title="Mark Done"
                            >
                              <Check className="h-4 w-4" />
                              <span className="sr-only sm:not-sr-only text-[10px] font-bold">Done</span>
                            </button>
                            <button
                              onClick={() => handleStatusChange(sess.id, "skip")}
                              className="bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 border border-rose-500/20 p-2 rounded-lg text-xs transition-all flex items-center gap-1 cursor-pointer"
                              title="Skip Session"
                            >
                              <Play className="h-4 w-4 rotate-90" />
                              <span className="sr-only sm:not-sr-only text-[10px] font-bold">Skip</span>
                            </button>
                          </>
                        ) : (
                          <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full ${
                            isCompleted ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                          }`}>
                            {sess.status}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
