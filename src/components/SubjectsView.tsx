import React, { useState } from "react";
import { Plus, Trash2, Edit2, Calendar, Clock, BookOpen, Sparkles } from "lucide-react";
import { Subject } from "../types";

interface SubjectsViewProps {
  subjects: Subject[];
  onCreateSubject: (sub: any) => void;
  onUpdateSubject: (id: string, sub: any) => void;
  onDeleteSubject: (id: string) => void;
  activeSubjectId: string | null;
  onSelectSubject: (id: string) => void;
}

const COLORS = [
  "#3b82f6", // Blue
  "#ef4444", // Red
  "#f59e0b", // Amber
  "#10b981", // Emerald
  "#8b5cf6", // Purple
  "#ec4899", // Pink
  "#06b6d4", // Cyan
];

export default function SubjectsView({
  subjects,
  onCreateSubject,
  onUpdateSubject,
  onDeleteSubject,
  activeSubjectId,
  onSelectSubject
}: SubjectsViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [examDate, setExamDate] = useState("");
  const [availableStudyHours, setAvailableStudyHours] = useState(25);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [color, setColor] = useState(COLORS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload = {
      name,
      description,
      examDate: examDate ? new Date(examDate).toISOString() : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      availableStudyHours: Number(availableStudyHours),
      difficulty,
      color
    };

    if (editingId) {
      onUpdateSubject(editingId, payload);
    } else {
      onCreateSubject(payload);
    }

    resetForm();
  };

  const handleEdit = (sub: Subject) => {
    setName(sub.name);
    setDescription(sub.description);
    // Convert ISO string to date string format for input type="date"
    const d = new Date(sub.examDate);
    const dateStr = d.toISOString().split("T")[0];
    setExamDate(dateStr);
    setAvailableStudyHours(sub.availableStudyHours);
    setDifficulty(sub.difficulty);
    setColor(sub.color);
    setEditingId(sub.id);
    setShowForm(true);
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setExamDate("");
    setAvailableStudyHours(25);
    setDifficulty("medium");
    setColor(COLORS[0]);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">Course Subjects</h2>
          <p className="text-xs text-slate-400 mt-1">Configure your course schedules, difficulty weights, and target study budgets.</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </button>
        )}
      </div>

      {/* Form Card */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 max-w-2xl">
          <h3 className="font-display font-bold text-lg text-white">
            {editingId ? "Modify Subject Details" : "Register New Subject"}
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-xs font-semibold text-slate-400 block mb-1.5">Subject Title *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Data Structures & Algorithms, Physics III"
                className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="col-span-2">
              <label className="text-xs font-semibold text-slate-400 block mb-1.5">Description</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Topics covered, exam syllabus, or target outcomes..."
                rows={3}
                className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1.5">Exam Schedule Date</label>
              <input
                type="date"
                value={examDate}
                onChange={e => setExamDate(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1.5">Target Study Budget (Hours)</label>
              <input
                type="number"
                min={1}
                max={200}
                value={availableStudyHours}
                onChange={e => setAvailableStudyHours(Number(e.target.value))}
                className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1.5">Syllabus Difficulty</label>
              <select
                value={difficulty}
                onChange={e => setDifficulty(e.target.value as any)}
                className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="easy">Easy (Conceptual review)</option>
                <option value="medium">Medium (Moderate reasoning)</option>
                <option value="hard">Hard (Dense logic / coding)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1.5">Theme Palette Color</label>
              <div className="flex flex-wrap gap-2.5 py-1.5">
                {COLORS.map(c => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setColor(c)}
                    className="h-6 w-6 rounded-full cursor-pointer relative"
                    style={{ backgroundColor: c }}
                  >
                    {color === c && (
                      <span className="absolute inset-0 m-auto h-2 w-2 rounded-full bg-white"></span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              {editingId ? "Save Changes" : "Register Subject"}
            </button>
          </div>
        </form>
      )}

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map(sub => {
          const isActive = activeSubjectId === sub.id;
          const examDateObj = new Date(sub.examDate);
          const formattedDate = examDateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
          
          return (
            <div
              key={sub.id}
              className={`rounded-2xl border bg-slate-900/40 p-5 flex flex-col justify-between h-56 transition-all duration-300 relative overflow-hidden group ${
                isActive
                  ? "border-indigo-500/80 shadow-lg shadow-indigo-600/5 ring-1 ring-indigo-500/40"
                  : "border-slate-800 hover:border-slate-700/80"
              }`}
            >
              {/* Highlight bar */}
              <div 
                className="absolute top-0 left-0 right-0 h-1.5"
                style={{ backgroundColor: sub.color }}
              ></div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-[9px] uppercase font-mono font-bold px-2 py-0.5 rounded-md ${
                    sub.difficulty === "hard" ? "bg-rose-500/10 text-rose-400" : sub.difficulty === "medium" ? "bg-amber-500/10 text-amber-400" : "bg-emerald-500/10 text-emerald-400"
                  }`}>
                    {sub.difficulty}
                  </span>
                  
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(sub);
                      }}
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-all cursor-pointer"
                      title="Edit Subject"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Are you sure you want to delete ${sub.name}?`)) {
                          onDeleteSubject(sub.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-all cursor-pointer"
                      title="Delete Subject"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h4 className="text-base font-bold text-white line-clamp-1">{sub.name}</h4>
                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">{sub.description || "No description provided."}</p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex items-center gap-1 text-slate-400 font-mono text-[11px]">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    <span>{formattedDate}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-400 font-mono text-[11px]">
                    <Clock className="h-3.5 w-3.5 text-slate-500" />
                    <span>{sub.availableStudyHours}h</span>
                  </div>
                </div>

                <button
                  onClick={() => onSelectSubject(sub.id)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                    isActive
                      ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/10"
                      : "bg-slate-800/40 text-slate-300 border-slate-800 hover:bg-slate-800 hover:border-slate-700"
                  }`}
                >
                  {isActive ? "Active Focus" : "Focus on Course"}
                </button>
              </div>
            </div>
          );
        })}

        {subjects.length === 0 && (
          <div className="col-span-full py-16 bg-slate-900/40 border border-slate-800 rounded-3xl text-center space-y-3">
            <BookOpen className="h-10 w-10 text-slate-600 mx-auto" />
            <h4 className="font-display font-bold text-base text-slate-300">No Registered Subjects</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Register the college/school subjects you are preparing for. Our AI will help you plan your revision timeline!
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-2 bg-indigo-600/25 hover:bg-indigo-600/40 text-indigo-300 text-xs font-semibold px-4 py-2 rounded-xl transition-all border border-indigo-500/20 cursor-pointer"
            >
              Add Your First Subject
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
