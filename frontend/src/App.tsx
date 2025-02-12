import { useState, useEffect } from "react";
import { DocumentInfo, Message } from "./types";
import {
  uploadDocument,
  listDocuments,
  deleteDocument,
  streamChat,
} from "./api";
import DocumentPanel from "./components/DocumentPanel";
import ChatInterface from "./components/ChatInterface";

export default function App() {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, []);

  async function loadDocuments() {
    try {
      const docs = await listDocuments();
      setDocuments(docs);
    } catch {
      /* backend may not be running yet */
    }
  }

  async function handleUpload(file: File) {
    await uploadDocument(file);
    await loadDocuments();
  }

  async function handleDelete(docId: string) {
    await deleteDocument(docId);
    await loadDocuments();
  }

  async function handleSend(query: string) {
    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: query,
    };
    const assistantMsg: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setIsLoading(true);

    try {
      for await (const event of streamChat(query, conversationId ?? undefined)) {
        if (event.type === "token") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsg.id
                ? { ...m, content: m.content + event.content }
                : m,
            ),
          );
        } else if (event.type === "sources") {
          setConversationId(event.conversation_id);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsg.id ? { ...m, sources: event.sources } : m,
            ),
          );
        }
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsg.id
            ? { ...m, content: "Failed to get a response. Please try again." }
            : m,
        ),
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100">
      <DocumentPanel
        documents={documents}
        onUpload={handleUpload}
        onDelete={handleDelete}
      />
      <ChatInterface
        messages={messages}
        isLoading={isLoading}
        onSend={handleSend}
        hasDocuments={documents.length > 0}
      />
    </div>
  );
}
