import React from "react";
import { 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  Sparkles, 
  Calendar, 
  FileSpreadsheet, 
  Compass, 
  MessageSquare,
  GraduationCap
} from "lucide-react";

export type ViewType = 
  | "dashboard" 
  | "subjects" 
  | "documents" 
  | "topics" 
  | "planner" 
  | "notes" 
  | "resources" 
  | "chat";

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  selectedSubjectName: string | null;
}

export default function Sidebar({ currentView, onViewChange, selectedSubjectName }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "subjects", label: "My Subjects", icon: BookOpen },
    { id: "documents", label: "Study Materials", icon: FileText },
    { id: "topics", label: "AI Topic Analysis", icon: Sparkles },
    { id: "planner", label: "Study Planner", icon: Calendar },
    { id: "notes", label: "Revision Notes", icon: FileSpreadsheet },
    { id: "resources", label: "Resource Finder", icon: Compass },
    { id: "chat", label: "CoPilot Tutor", icon: MessageSquare },
  ] as const;

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="bg-indigo-600 p-2 rounded-md text-white">
          <GraduationCap className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-display font-bold text-lg text-slate-50 leading-tight">Exam Copilot</h1>
          <span className="text-[10px] text-indigo-300 font-mono font-bold tracking-wider">EDITORIAL EDITION</span>
        </div>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-2.5 rounded-md font-medium text-sm transition-all duration-150 ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:bg-slate-850 hover:text-slate-100"
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200"}`} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Active Subject Widget */}
      {selectedSubjectName && (
        <div className="p-4 m-4 bg-slate-900 border border-slate-800 rounded-md">
          <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-slate-500 block mb-1">Active Focus</span>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-indigo-300 animate-pulse"></div>
            <p className="text-xs text-slate-200 font-serif font-semibold truncate">{selectedSubjectName}</p>
          </div>
        </div>
      )}

      {/* Footer credits */}
      <div className="p-6 border-t border-slate-800 text-center">
        <p className="text-[10px] text-slate-500 font-mono">Exam Copilot AI © 2026</p>
      </div>
    </aside>
  );
}
