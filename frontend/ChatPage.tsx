import titanicHero from "./assets/titanic-hero.jpg";
import { Chat } from "./Chat";
import type { Message } from "./Chat";
import { PANEL_STYLE } from "./Layout";

type ChatPageProps = {
  sessionKey: number;
  searchQuery: string;
  messageCount: number;
  queuedPrompt: { id: number; text: string } | null;
  onSearchChange: (value: string) => void;
  onMessagesChange: (messages: Message[]) => void;
};

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--tone-500)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  );
}

/** 메인 대화 페이지 */
export function ChatPage({
  sessionKey,
  searchQuery,
  messageCount,
  queuedPrompt,
  onSearchChange,
  onMessagesChange,
}: ChatPageProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, minHeight: "calc(100dvh - 86px)" }}>
      <section
        aria-label="히어로 배너"
        style={{
          ...PANEL_STYLE,
          position: "relative",
          height: 190,
          flexShrink: 0,
        }}
      >
        <img
          src={titanicHero}
          alt="타이타닉 야경 히어로 이미지"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 30%",
            display: "block",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(15, 23, 42, 0.85) 0%, rgba(15, 23, 42, 0.28) 60%, rgba(15, 23, 42, 0.1) 100%)",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 16,
            padding: "18px 24px",
            color: "#ffffff",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: "1.4rem", textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>
              내비서
            </h1>
            <p style={{ margin: "6px 0 0", color: "#e2e8f0", fontSize: "0.95rem" }}>
              태양계 행성 위치 등 궁금한 내용을 질문해 보세요.
            </p>
          </div>
          <span
            style={{
              padding: "6px 12px",
              borderRadius: 999,
              background: "rgba(15, 23, 42, 0.72)",
              border: "1px solid rgba(255, 255, 255, 0.35)",
              fontSize: "0.85rem",
              color: "#f8fafc",
            }}
          >
            대화 {messageCount}건
          </span>
        </div>
      </section>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 16px",
          border: "1px solid var(--tone-400)",
          borderRadius: 999,
          background: "var(--tone-0)",
          flexShrink: 0,
        }}
      >
        <SearchIcon />
        <input
          type="search"
          aria-label="대화 내용 검색"
          placeholder="대화 내용 검색..."
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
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
            onClick={() => onSearchChange("")}
            style={{
              border: "none",
              background: "transparent",
              color: "var(--tone-500)",
              font: "inherit",
              cursor: "pointer",
            }}
          >
            지우기
          </button>
        )}
      </div>

      <section
        aria-label="메인 대화 영역"
        style={{ ...PANEL_STYLE, display: "flex", flexDirection: "column", flex: 1, minHeight: 320 }}
      >
        <Chat
          key={sessionKey}
          searchQuery={searchQuery}
          queuedPrompt={queuedPrompt}
          onMessagesChange={onMessagesChange}
        />
      </section>
    </div>
  );
}
