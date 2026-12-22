import { AiTools } from "./AiTools";
import type { Message } from "./Chat";

const QUICK_PROMPTS = [
  "수성은 어디야?",
  "지구는 어디야?",
  "화성은 어디야?",
  "토성은 어디야?",
];

type RemoteControlProps = {
  userQuestions: Message[];
  onQuickPrompt: (prompt: string) => void;
  onSelectQuestion: (question: string) => void;
};

/** 모든 페이지 우측에 함께 표시되는 리모컨(보조 패널) */
export function RemoteControl({
  userQuestions,
  onQuickPrompt,
  onSelectQuestion,
}: RemoteControlProps) {
  return (
    <aside
      aria-label="리모컨"
      className="remote-sidebar"
      style={{
        border: "1px solid var(--tone-300)",
        borderRadius: 12,
        background: "var(--tone-0)",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        padding: 16,
        overflowY: "auto",
      }}
    >
      <AiTools />

      <div style={{ borderTop: "1px solid var(--tone-200)", paddingTop: 14 }}>
        <h2 style={{ margin: "0 0 10px", fontSize: "0.95rem", color: "var(--tone-700)" }}>추천 질문</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onQuickPrompt(prompt)}
              style={{
                textAlign: "left",
                padding: "8px 12px",
                border: "1px solid var(--tone-300)",
                borderRadius: 8,
                background: "var(--tone-50)",
                color: "var(--tone-900)",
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

      <div style={{ borderTop: "1px solid var(--tone-200)", paddingTop: 14 }}>
        <h2 style={{ margin: "0 0 10px", fontSize: "0.95rem", color: "var(--tone-700)" }}>
          질문 기록 ({userQuestions.length})
        </h2>
        {userQuestions.length === 0 ? (
          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--tone-500)" }}>
            보낸 질문이 여기에 표시됩니다.
          </p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6 }}>
            {userQuestions.map((item, index) => (
              <li key={index} style={{ fontSize: "0.88rem" }}>
                <button
                  type="button"
                  onClick={() => onSelectQuestion(item.text)}
                  style={{
                    padding: 0,
                    border: "none",
                    background: "transparent",
                    color: "var(--tone-800)",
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
  );
}
