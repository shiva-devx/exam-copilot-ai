import React, { useState } from "react";
import { Upload, FileText, Trash2, Calendar, Clipboard, Plus, CheckCircle, AlertCircle, FileCode } from "lucide-react";
import { DocumentRecord, Subject } from "../types";

interface DocumentsViewProps {
  documents: DocumentRecord[];
  subjects: Subject[];
  activeSubjectId: string | null;
  onUploadDocument: (doc: any) => void;
  onDeleteDocument: (id: string) => void;
}

export default function DocumentsView({
  documents,
  subjects,
  activeSubjectId,
  onUploadDocument,
  onDeleteDocument
}: DocumentsViewProps) {
  const [showUploader, setShowUploader] = useState(false);
  const [title, setTitle] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState(activeSubjectId || "");
  const [fileName, setFileName] = useState("");
  const [fileContent, setFileContent] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [pasteMode, setPasteMode] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setFileSize(file.size);
    if (!title) {
      // Auto-populate title
      setTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "));
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setFileContent(text);
    };
    reader.onerror = () => {
      setUploadStatus("error");
      setStatusMessage("Failed to read study file.");
    };
    reader.readAsText(file);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetSubj = selectedSubjectId || activeSubjectId;
    if (!title.trim()) {
      setUploadStatus("error");
      setStatusMessage("Please enter a document title.");
      return;
    }
    if (!targetSubj) {
      setUploadStatus("error");
      setStatusMessage("Please select a subject to link this document.");
      return;
    }
    if (!fileContent.trim()) {
      setUploadStatus("error");
      setStatusMessage("Document content is empty.");
      return;
    }

    onUploadDocument({
      title: title.trim(),
      subjectId: targetSubj,
      fileName: fileName || `${title.toLowerCase().replace(/\s+/g, "_")}.txt`,
      fileType: "text/plain",
      fileContent: fileContent.trim(),
      fileSize: fileSize || fileContent.length
    });

    setUploadStatus("success");
    setStatusMessage("Document uploaded and chunked successfully!");
    
    // Reset form after delay
    setTimeout(() => {
      resetForm();
    }, 1500);
  };

  const resetForm = () => {
    setTitle("");
    setFileName("");
    setFileContent("");
    setFileSize(0);
    setPasteMode(false);
    setUploadStatus("idle");
    setStatusMessage("");
    setShowUploader(false);
  };

  // Filter documents based on active subject focus
  const filteredDocs = activeSubjectId 
    ? documents.filter(d => d.subjectId === activeSubjectId)
    : documents;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">Study Materials</h2>
          <p className="text-xs text-slate-400 mt-1">Upload lecture notes, textbook summaries, and slides to feed your RAG learning copilot.</p>
        </div>
        {!showUploader && (
          <button
            onClick={() => {
              setSelectedSubjectId(activeSubjectId || "");
              setShowUploader(true);
            }}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            Upload Materials
          </button>
        )}
      </div>

      {showUploader && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 max-w-3xl space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-bold text-base text-white">Add Study Notes</h3>
            <div className="flex gap-1.5 bg-slate-800 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => { setPasteMode(false); setFileContent(""); setFileName(""); }}
                className={`text-[10px] font-bold px-3 py-1 rounded-md transition-all cursor-pointer ${!pasteMode ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400"}`}
              >
                File Upload
              </button>
              <button
                type="button"
                onClick={() => { setPasteMode(true); setFileContent(""); setFileName("pasted_notes.txt"); }}
                className={`text-[10px] font-bold px-3 py-1 rounded-md transition-all cursor-pointer ${pasteMode ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400"}`}
              >
                Paste Plaintext
              </button>
            </div>
          </div>

          <form onSubmit={handleUploadSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1.5">Document Label Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chapter 4: Depth First Search"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1.5">Link to Course Subject *</label>
                <select
                  required
                  value={selectedSubjectId}
                  onChange={e => setSelectedSubjectId(e.target.value)}
                  className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="">-- Choose Subject --</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {pasteMode ? (
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1.5">Study Material Contents</label>
                <textarea
                  required
                  rows={8}
                  placeholder="Paste lecture logs, syllabus highlights, formulas, definitions, code blocks, or text notes here..."
                  value={fileContent}
                  onChange={e => {
                    setFileContent(e.target.value);
                    setFileSize(e.target.value.length);
                  }}
                  className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono resize-none"
                />
              </div>
            ) : (
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1.5">Drop or Select File (.txt or .md only)</label>
                <div className="border-2 border-dashed border-slate-700 hover:border-slate-600 rounded-2xl p-8 text-center space-y-3 bg-slate-850/20 relative transition-all">
                  <input
                    type="file"
                    accept=".txt,.md,.markdown"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload className="h-8 w-8 text-slate-500 mx-auto" />
                  <div>
                    <p className="text-xs text-slate-300 font-semibold">Select a study document</p>
                    <p className="text-[10px] text-slate-500 mt-1">Accepts UTF-8 plain text files up to 10MB</p>
                  </div>
                  {fileName && (
                    <div className="bg-slate-800/80 px-3 py-1.5 rounded-xl text-xs text-indigo-400 font-mono inline-flex items-center gap-2 border border-slate-700 mx-auto">
                      <FileText className="h-3.5 w-3.5" />
                      {fileName} ({(fileSize / 1024).toFixed(1)} KB)
                    </div>
                  )}
                </div>
              </div>
            )}

            {uploadStatus === "success" && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                {statusMessage}
              </div>
            )}

            {uploadStatus === "error" && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {statusMessage}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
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
                Parse & Chunk File
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Uploaded Materials Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800">
          <h3 className="font-display font-bold text-base text-white">Document Inventory</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {activeSubjectId ? "Showing files associated with your active focus subject." : "Showing all files currently indexing into CoPilot."}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase font-mono tracking-wider text-slate-500">
                <th className="p-4 pl-6 font-semibold">Document Title</th>
                <th className="p-4 font-semibold">File Info</th>
                <th className="p-4 font-semibold">Size</th>
                <th className="p-4 font-semibold">Word Density</th>
                <th className="p-4 font-semibold">RAG Status</th>
                <th className="p-4 pr-6 text-right font-semibold">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredDocs.map((doc) => {
                const subj = subjects.find(s => s.id === doc.subjectId);
                return (
                  <tr key={doc.id} className="hover:bg-slate-800/10 text-xs transition-colors">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="bg-slate-800 p-2 rounded-lg text-indigo-400">
                          <FileCode className="h-4 w-4" />
                        </div>
                        <div>
                          <h5 className="font-semibold text-slate-200">{doc.title}</h5>
                          {subj && (
                            <span 
                              className="text-[10px] font-mono mt-0.5 inline-block"
                              style={{ color: subj.color }}
                            >
                              • {subj.name}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-[10px] text-slate-400">{doc.fileName}</td>
                    <td className="p-4 text-slate-300 font-mono">{(doc.fileSize / 1024).toFixed(1)} KB</td>
                    <td className="p-4 text-slate-300 font-mono">{doc.totalWords} words</td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 px-2 py-0.5 rounded">
                        Active Chunks
                      </span>
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <button
                        onClick={() => {
                          if (confirm(`Remove document "${doc.title}"? This will delete all parsed chunks.`)) {
                            onDeleteDocument(doc.id);
                          }
                        }}
                        className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 transition-all cursor-pointer"
                        title="Delete Document"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredDocs.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-slate-500 font-medium">
                    <FileText className="h-10 w-10 text-slate-700 mx-auto mb-3" />
                    No documents indexed. Click Upload Materials to feed notes to CoPilot!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
