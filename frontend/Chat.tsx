import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

export type Message = { role: string; text: string };

type ChatResponse = { answer: string };

type ChatProps = {
  searchQuery?: string;
  queuedPrompt?: { id: number; text: string } | null;
  onMessagesChange?: (messages: Message[]) => void;
};

export function Chat({ searchQuery = "", queuedPrompt = null, onMessagesChange }: ChatProps) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);

  const conversation = useRef<HTMLElement>(null);
  const lastPromptId = useRef<number | null>(null);

  useEffect(() => {
    onMessagesChange?.(messages);
  }, [messages, onMessagesChange]);

  useEffect(() => {
    const panel = conversation.current;
    if (panel) panel.scrollTop = panel.scrollHeight;
  }, [messages, sending, searchQuery]);

  async function submitText(rawText: string) {
    const text = rawText.trim();
    if (!text || sending) return;

    setMessages((previous) => [...previous, { role: "나", text }]);
    setQuestion("");
    setSending(true);

    try {
      const response = await fetch("http://127.0.0.1:8080/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      if (!response.ok) throw new Error("요청 실패");

      const { answer }: ChatResponse = await response.json();
      setMessages((previous) => [
        ...previous,
        { role: "내비서", text: answer },
      ]);
    } catch {
      setMessages((previous) => [
        ...previous,
        { role: "오류", text: "백엔드에 연결할 수 없습니다." },
      ]);
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    if (!queuedPrompt || queuedPrompt.id === lastPromptId.current) return;
    lastPromptId.current = queuedPrompt.id;
    void submitText(queuedPrompt.text);
  }, [queuedPrompt]);

  function sendQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitText(question);
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleMessages = normalizedQuery
    ? messages.filter(
        (message) =>
          message.text.toLowerCase().includes(normalizedQuery) ||
          message.role.toLowerCase().includes(normalizedQuery),
      )
    : messages;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <section
        ref={conversation}
        role="log"
        aria-label="대화 기록"
        style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowWrap: "anywhere", padding: 16 }}
      >
        {messages.length === 0 && !sending && (
          <p style={{ margin: 0, color: "var(--tone-500)", lineHeight: 1.6 }}>
            아직 대화가 없습니다. 아래 입력창에 질문을 입력하거나 오른쪽 추천 질문을 눌러 시작해 보세요.
          </p>
        )}
        {messages.length > 0 && visibleMessages.length === 0 && (
          <p style={{ margin: 0, color: "var(--tone-500)" }}>
            &ldquo;{searchQuery}&rdquo;에 해당하는 대화 내역이 없습니다.
          </p>
        )}
        {visibleMessages.map((message, index) => (
          <article
            key={index}
            aria-label={message.role === "나" ? "내 질문" : message.role}
            style={{
              marginBlock: message.role === "나" ? "16px 12px" : "0 16px",
              whiteSpace: "pre-wrap",
              lineHeight: 1.6,
              ...(message.role === "나" && {
                width: "fit-content",
                maxWidth: "80%",
                marginLeft: "auto",
                background: "var(--tone-150)",
                borderRadius: 12,
                padding: "8px 12px",
              }),
            }}
          >
            {message.role !== "나" && <strong>{message.role}</strong>}
            <div>{message.text}</div>
            <button
              onClick={() => {
                // Handle answer verification logic here
              }}
              style={{
                padding: "4px 8px",
              }}
            >
              정답 확인
              </button>
          </article>
        ))}
        {sending && <p style={{ color: "var(--tone-600)" }}>내비서가 답변을 준비하고 있습니다.</p>}
      </section>
      <form
        onSubmit={sendQuestion}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "12px 16px",
          borderTop: "1px solid var(--tone-300)",
          background: "var(--tone-50)",
        }}
      >
        <label htmlFor="question" style={{ fontWeight: 500 }}>
          질문
        </label>
        <input
          id="question"
          placeholder="수성은 어디야?"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          required
          style={{
            flex: 1,
            minWidth: 0,
            padding: "8px 12px",
            border: "1px solid var(--tone-300)",
            borderRadius: 8,
            font: "inherit",
          }}
        />
        <button
          disabled={sending}
          type="submit"
          style={{
            padding: "8px 16px",
            border: "1px solid var(--tone-700)",
            borderRadius: 8,
            background: "var(--tone-800)",
            color: "var(--tone-0)",
            font: "inherit",
            cursor: sending ? "not-allowed" : "pointer",
            opacity: sending ? 0.65 : 1,
          }}
        >
          {sending ? "응답 대기 중" : "보내기"}
        </button>
      </form>
    </div>
  );
}
