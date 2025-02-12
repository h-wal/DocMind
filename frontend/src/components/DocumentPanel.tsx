import { useCallback, useRef, useState } from "react";
import { DocumentInfo } from "../types";

export default function DocumentPanel({
  documents,
  onUpload,
  onDelete,
}: {
  documents: DocumentInfo[];
  onUpload: (file: File) => Promise<void>;
  onDelete: (docId: string) => Promise<void>;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      setUploading(true);
      try {
        await onUpload(file);
      } finally {
        setUploading(false);
      }
    },
    [onUpload],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  return (
    <aside className="w-72 border-r border-slate-800 bg-slate-900 flex flex-col">
      <div className="p-5 border-b border-slate-800">
        <h1 className="text-lg font-semibold tracking-tight flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-xs font-bold">
            D
          </span>
          DocMind
        </h1>
        <p className="text-xs text-slate-400 mt-1">RAG Document Q&A</p>
      </div>

      <div className="p-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
            isDragging
              ? "border-indigo-500 bg-indigo-500/10"
              : "border-slate-700 hover:border-slate-600"
          }`}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.txt,.md"
            className="hidden"
            onChange={(e) =>
              e.target.files?.[0] && handleFile(e.target.files[0])
            }
          />
          {uploading ? (
            <p className="text-sm text-slate-400">Processing...</p>
          ) : (
            <>
              <p className="text-sm text-slate-300">Drop a file here</p>
              <p className="text-xs text-slate-500 mt-1">
                PDF, TXT, or Markdown
              </p>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">
          Documents ({documents.length})
        </p>
        {documents.length === 0 ? (
          <p className="text-xs text-slate-600 text-center py-8">
            No documents uploaded yet
          </p>
        ) : (
          <div className="space-y-2">
            {documents.map((doc) => (
              <div
                key={doc.doc_id}
                className="group flex items-start gap-3 p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors"
              >
                <div className="w-8 h-8 rounded bg-slate-700 flex items-center justify-center text-xs font-mono text-slate-300 shrink-0 uppercase">
                  {doc.source_type}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-200 truncate">
                    {doc.filename}
                  </p>
                  <p className="text-xs text-slate-500">
                    {doc.chunk_count} chunks
                  </p>
                </div>
                <button
                  onClick={() => onDelete(doc.doc_id)}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all text-lg leading-none"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
