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
        border: "1px solid #cbd5e1",
        borderRadius: 12,
        background: "#ffffff",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        padding: 16,
        overflowY: "auto",
      }}
    >
      <AiTools />

      <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: 14 }}>
        <h2 style={{ margin: "0 0 10px", fontSize: "0.95rem", color: "#334155" }}>추천 질문</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onQuickPrompt(prompt)}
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
                  onClick={() => onSelectQuestion(item.text)}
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
  );
}
