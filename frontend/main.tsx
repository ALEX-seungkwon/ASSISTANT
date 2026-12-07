import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Chat } from "./Chat";
import type { Message } from "./Chat";

const QUICK_PROMPTS = [
  "수성은 어디야?",
  "지구는 어디야?",
  "화성은 어디야?",
  "토성은 어디야?",
];

const PANEL_STYLE = {
  border: "1px solid #cbd5e1",
  borderRadius: 12,
  background: "#ffffff",
  overflow: "hidden",
} as const;

function HomeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  );
}

function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sessionKey, setSessionKey] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [queuedPrompt, setQueuedPrompt] = useState<{ id: number; text: string } | null>(null);

  const userQuestions = messages.filter((message) => message.role === "나");

  function resetSession() {
    setSearchQuery("");
    setMessages([]);
    setQueuedPrompt(null);
    setSessionKey((previous) => previous + 1);
  }

  function handleQuickPrompt(text: string) {
    setSearchQuery("");
    setQueuedPrompt((previous) => ({ id: (previous?.id ?? 0) + 1, text }));
  }

  return (
    <div style={{ minHeight: "100dvh", background: "#f8fafc", color: "#0f172a", fontFamily: "system-ui, sans-serif", boxSizing: "border-box" }}>
      <style>{`
        .layout-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 280px;
          gap: 16px;
          flex: 1;
          min-height: 0;
        }
        @media (max-width: 768px) {
          .layout-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 14,
          height: "100dvh",
          maxWidth: 1120,
          marginInline: "auto",
          padding: 16,
          boxSizing: "border-box",
        }}
      >
        {/* 1. 상단 헤더 (홈 아이콘 + 우측 버튼) */}
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label="홈으로"
            title="검색 초기화"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 10px",
              border: "1px solid transparent",
              borderRadius: 8,
              background: "transparent",
              color: "#0f172a",
              font: "inherit",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <HomeIcon />
            <span>내비서</span>
          </button>
          <button
            type="button"
            onClick={resetSession}
            style={{
              padding: "8px 16px",
              border: "1px solid #334155",
              borderRadius: 8,
              background: "#ffffff",
              color: "#0f172a",
              font: "inherit",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            새 대화
          </button>
        </header>

        {/* 2. 전체 너비 검색 바 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 16px",
            border: "1px solid #94a3b8",
            borderRadius: 999,
            background: "#ffffff",
          }}
        >
          <SearchIcon />
          <input
            type="search"
            aria-label="대화 내용 검색"
            placeholder="대화 내용 검색..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            style={{
              flex: 1,
              minWidth: 0,
              border: "none",
              outline: "none",
              background: "transparent",
              font: "inherit",
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              style={{
                border: "none",
                background: "transparent",
                color: "#64748b",
                font: "inherit",
                cursor: "pointer",
              }}
            >
              지우기
            </button>
          )}
        </div>

        {/* 3. 상단 배너 영역 */}
        <section
          aria-label="서비스 안내 배너"
          style={{
            ...PANEL_STYLE,
            padding: "18px 24px",
            background: "linear-gradient(135deg, #e2e8f0 0%, #f1f5f9 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: "1.35rem" }}>내비서</h1>
            <p style={{ margin: "6px 0 0", color: "#475569", fontSize: "0.95rem" }}>
              태양계 행성 위치 등 궁금한 내용을 질문해 보세요.
            </p>
          </div>
          <span
            style={{
              padding: "6px 12px",
              borderRadius: 999,
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              fontSize: "0.85rem",
              color: "#334155",
            }}
          >
            대화 {messages.length}건
          </span>
        </section>

        {/* 4. 하단 2단 영역 (좌측 메인 대화 + 우측 사이드바) */}
        <main className="layout-grid">
          <section aria-label="메인 대화 영역" style={{ ...PANEL_STYLE, display: "flex", flexDirection: "column", minHeight: 0 }}>
            <Chat
              key={sessionKey}
              searchQuery={searchQuery}
              queuedPrompt={queuedPrompt}
              onMessagesChange={setMessages}
            />
          </section>

          <aside
            aria-label="보조 패널"
            style={{
              ...PANEL_STYLE,
              display: "flex",
              flexDirection: "column",
              gap: 18,
              padding: 16,
              overflowY: "auto",
            }}
          >
            <div>
              <h2 style={{ margin: "0 0 10px", fontSize: "0.95rem", color: "#334155" }}>추천 질문</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleQuickPrompt(prompt)}
                    style={{
                      textAlign: "left",
                      padding: "8px 12px",
                      border: "1px solid #cbd5e1",
                      borderRadius: 8,
                      background: "#f8fafc",
                      color: "#0f172a",
                      font: "inherit",
                      fontSize: "0.9rem",
                      cursor: "pointer",
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: 14 }}>
              <h2 style={{ margin: "0 0 10px", fontSize: "0.95rem", color: "#334155" }}>
                질문 기록 ({userQuestions.length})
              </h2>
              {userQuestions.length === 0 ? (
                <p style={{ margin: 0, fontSize: "0.85rem", color: "#64748b" }}>
                  보낸 질문이 여기에 표시됩니다.
                </p>
              ) : (
                <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6 }}>
                  {userQuestions.map((item, index) => (
                    <li key={index} style={{ fontSize: "0.88rem" }}>
                      <button
                        type="button"
                        onClick={() => setSearchQuery(item.text)}
                        style={{
                          padding: 0,
                          border: "none",
                          background: "transparent",
                          color: "#1e293b",
                          textAlign: "left",
                          font: "inherit",
                          cursor: "pointer",
                          textDecoration: "underline",
                        }}
                      >
                        {item.text}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
