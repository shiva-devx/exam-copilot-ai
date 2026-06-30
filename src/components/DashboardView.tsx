import React from "react";
import { 
  BookOpen, 
  FileText, 
  FileSpreadsheet, 
  Calendar, 
  Clock, 
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Sparkles
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell 
} from "recharts";
import { Subject, Topic, DashboardStats } from "../types";

interface DashboardViewProps {
  stats: DashboardStats;
  subjects: Subject[];
  topics: Topic[];
  activeSubjectId: string | null;
  onSelectSubject: (id: string) => void;
  onNavigateToView: (view: any) => void;
}

export default function DashboardView({ 
  stats, 
  subjects, 
  topics, 
  activeSubjectId, 
  onSelectSubject,
  onNavigateToView 
}: DashboardViewProps) {
  
  // Calculate upcoming exams
  const upcomingExams = [...subjects]
    .filter(s => new Date(s.examDate).getTime() > Date.now())
    .sort((a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime());

  // Find critical topics
  const criticalTopics = topics.filter(t => t.priorityLevel === "critical" || t.importanceScore >= 80).slice(0, 4);

  // Chart Mock Data based on actual states
  const chartData = subjects.map(s => ({
    name: s.name.length > 15 ? s.name.substring(0, 12) + "..." : s.name,
    "Study Hours": s.availableStudyHours,
    difficulty: s.difficulty === "hard" ? 3 : s.difficulty === "medium" ? 2 : 1
  }));

  const activeSubject = subjects.find(s => s.id === activeSubjectId);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Hero Banner */}
      <div className="bg-slate-900 rounded-md p-8 border-y-4 border-double border-slate-700 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-300/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-indigo-300 font-serif italic text-sm mb-3 uppercase tracking-wider">
            <Sparkles className="h-4 w-4" />
            Empowered with Gemini 3.5 AI
          </div>
          <h2 className="text-3xl font-display font-bold text-slate-50 tracking-tight sm:text-4xl">
            Ace Your Exams with Smart RAG CoPilot
          </h2>
          <p className="mt-3 text-slate-300 text-base leading-relaxed font-serif">
            Upload your lecture notes, textbook PDFs, or course transcripts. Our AI builds instant customized study calendars, topic summaries, and an interactive tutor trained directly on your course materials.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              onClick={() => onNavigateToView("documents")}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm px-5 py-3 rounded-md transition-all duration-200 flex items-center gap-2 group cursor-pointer"
            >
              Upload Study Files
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => onNavigateToView("subjects")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-semibold text-sm px-5 py-3 rounded-md transition-all duration-200 cursor-pointer"
            >
              Manage Subjects
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 flex items-center gap-4">
          <div className="p-3.5 bg-blue-500/10 text-blue-400 rounded-xl">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium">Subjects</span>
            <h4 className="text-2xl font-bold text-white mt-0.5">{stats.totalSubjects}</h4>
          </div>
        </div>
        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 flex items-center gap-4">
          <div className="p-3.5 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <FileSpreadsheet className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium">AI Revision Notes</span>
            <h4 className="text-2xl font-bold text-white mt-0.5">{stats.totalNotes}</h4>
          </div>
        </div>
        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 flex items-center gap-4">
          <div className="p-3.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium">Study Materials</span>
            <h4 className="text-2xl font-bold text-white mt-0.5">{stats.totalDocuments}</h4>
          </div>
        </div>
        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 flex items-center gap-4">
          <div className="p-3.5 bg-rose-500/10 text-rose-400 rounded-xl">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium">Upcoming Exams</span>
            <h4 className="text-2xl font-bold text-white mt-0.5">{upcomingExams.length}</h4>
          </div>
        </div>
      </div>

      {/* Focus Picker */}
      <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="font-display font-bold text-lg text-white">Choose Your Active Subject</h3>
            <p className="text-xs text-slate-400 mt-1">Select a subject to customize AI planners, notes, and CoPilot chat.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {subjects.map(s => (
              <button
                key={s.id}
                onClick={() => onSelectSubject(s.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  activeSubjectId === s.id
                    ? "bg-indigo-600/20 text-indigo-300 border-indigo-500"
                    : "bg-slate-800/40 text-slate-400 border-slate-800 hover:border-slate-700"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
        {activeSubject && (
          <div className="bg-slate-800/20 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div 
                className="h-3.5 w-3.5 rounded-full" 
                style={{ backgroundColor: activeSubject.color }}
              ></div>
              <div>
                <p className="text-sm font-semibold text-white">{activeSubject.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">{activeSubject.description}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="text-left">
                <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">Difficulty</span>
                <span className={`text-xs font-bold uppercase ${
                  activeSubject.difficulty === "hard" ? "text-rose-400" : activeSubject.difficulty === "medium" ? "text-amber-400" : "text-emerald-400"
                }`}>
                  {activeSubject.difficulty}
                </span>
              </div>
              <div className="h-8 border-r border-slate-800"></div>
              <div className="text-left">
                <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">Hours Budgeted</span>
                <span className="text-xs font-bold text-white font-mono">{activeSubject.availableStudyHours}h</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left / Middle: Charts and Analytics */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-indigo-400" />
                  Study Hours Allocation
                </h3>
                <p className="text-xs text-slate-400 mt-1">Available study budget by subject.</p>
              </div>
            </div>
            
            <div className="h-64 w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis 
                      dataKey="name" 
                      stroke="#AAA18D" 
                      fontSize={11} 
                      tickLine={false} 
                    />
                    <YAxis 
                      stroke="#AAA18D" 
                      fontSize={11} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#FAF8F3", borderColor: "#C2BAA6", borderRadius: "4px", color: "#100F0D" }}
                      itemStyle={{ color: "#1E1C18" }}
                    />
                    <Bar dataKey="Study Hours" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={subjects[index]?.color || "#4f46e5"} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                  Create subjects to view graphs.
                </div>
              )}
            </div>
          </div>

          {/* AI Critical Topics Widget */}
          <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-6">
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rose-400" />
              High-Risk / Critical Exam Topics
            </h3>
            <p className="text-xs text-slate-400 mt-1">These topics have high priority or heavy exam weights. Focus on these first.</p>
            
            <div className="mt-4 space-y-3">
              {criticalTopics.length > 0 ? (
                criticalTopics.map((topic, idx) => (
                  <div key={idx} className="bg-slate-800/30 border border-slate-800 rounded-xl p-4 flex justify-between items-center gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-rose-500/15 text-rose-400 rounded-md text-[10px] font-mono uppercase font-bold tracking-wider">
                          {topic.priorityLevel}
                        </span>
                        <h5 className="text-sm font-semibold text-slate-200 truncate">{topic.name}</h5>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{topic.aiReason}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">Probability</span>
                      <span className="text-sm font-bold text-slate-200 font-mono">{topic.examProbability}%</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-slate-800/10 border border-slate-800/50 rounded-xl p-6 text-center">
                  <p className="text-xs text-slate-500">No critical topics analyzed yet.</p>
                  <button 
                    onClick={() => onNavigateToView("topics")}
                    className="mt-3 text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 mx-auto cursor-pointer"
                  >
                    Run AI Analysis
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Pane: Upcoming Exam countdowns */}
        <div className="space-y-6">
          <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-6 h-full">
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-indigo-400" />
              Exam Schedule
            </h3>
            <p className="text-xs text-slate-400 mt-1">Dates and countdown timers for upcoming tests.</p>
            
            <div className="mt-4 space-y-4">
              {upcomingExams.length > 0 ? (
                upcomingExams.map((subject, idx) => {
                  const examDate = new Date(subject.examDate);
                  const daysLeft = Math.ceil((examDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  return (
                    <div key={idx} className="border border-slate-800 rounded-xl p-4 space-y-2 hover:border-slate-700 transition-all">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span 
                            className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-md font-bold tracking-wider"
                            style={{ backgroundColor: `${subject.color}15`, color: subject.color }}
                          >
                            {subject.difficulty}
                          </span>
                          <h5 className="text-sm font-semibold text-white mt-1.5">{subject.name}</h5>
                        </div>
                        <span className={`text-xs font-bold font-mono px-2.5 py-1 rounded-full ${
                          daysLeft <= 3 ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" : "bg-indigo-500/10 text-indigo-400"
                        }`}>
                          {daysLeft > 0 ? `${daysLeft} days` : "Exam Day"}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <span>Exam Date:</span>
                        <span className="font-mono text-slate-400">{examDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-500 text-xs">
                  No upcoming exams. Create a subject to schedule.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
