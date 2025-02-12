export interface SourceChunk {
  content: string;
  filename: string;
  chunk_index: number;
  relevance_score: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SourceChunk[];
}

export interface DocumentInfo {
  doc_id: string;
  filename: string;
  source_type: string;
  chunk_count: number;
  uploaded_at: string;
}
