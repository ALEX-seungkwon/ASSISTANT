import type { ReactNode } from "react";
import type { AuthUser } from "@/lib/auth";
import type { Message } from "./Chat";
import { Navbar } from "./Navbar";
import type { PageId } from "./Navbar";
import { RemoteControl } from "./RemoteControl";

export const PANEL_STYLE = {
  border: "1px solid var(--tone-300)",
  borderRadius: 12,
  background: "var(--tone-0)",
  overflow: "hidden",
} as const;

type LayoutProps = {
  children: ReactNode;
  activePage: PageId;
  user: AuthUser | null;
  loggingOut: boolean;
  userQuestions: Message[];
  onHome: () => void;
  onAdmin: () => void;
  onTitanic: () => void;
  onTrainList: () => void;
  onFeatures: () => void;
  onFeatureWork: () => void;
  onModelTraining: () => void;
  onNewChat: () => void;
  onLogout: () => void;
  onQuickPrompt: (prompt: string) => void;
  onSelectQuestion: (question: string) => void;
};

/** 내비게이션과 리모컨을 모든 페이지에 공통으로 유지하는 레이아웃 */
export function Layout({
  children,
  activePage,
  user,
  loggingOut,
  userQuestions,
  onHome,
  onAdmin,
  onTitanic,
  onTrainList,
  onFeatures,
  onFeatureWork,
  onModelTraining,
  onNewChat,
  onLogout,
  onQuickPrompt,
  onSelectQuestion,
}: LayoutProps) {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        background: "var(--tone-50)",
        color: "var(--tone-900)",
        fontFamily: "system-ui, sans-serif",
        boxSizing: "border-box",
      }}
    >
      <style>{`
        .layout-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 280px;
          gap: 16px;
          align-items: start;
          flex: 1;
          min-height: 0;
        }
        .remote-sidebar {
          position: sticky;
          top: 70px;
          max-height: calc(100dvh - 86px);
        }
        @media (max-width: 768px) {
          .layout-grid {
            grid-template-columns: 1fr;
          }
          .remote-sidebar {
            position: static;
            max-height: none;
          }
        }
        .ai-tool-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 7px 8px;
          border-radius: 8px;
          text-decoration: none;
          color: var(--tone-800);
          font-size: 0.95rem;
        }
        .ai-tool-link:hover {
          background: var(--tone-100);
        }
      `}</style>

      <Navbar
        activePage={activePage}
        user={user}
        loggingOut={loggingOut}
        onHome={onHome}
        onAdmin={onAdmin}
        onTitanic={onTitanic}
        onTrainList={onTrainList}
        onFeatures={onFeatures}
        onFeatureWork={onFeatureWork}
        onModelTraining={onModelTraining}
        onNewChat={onNewChat}
        onLogout={onLogout}
      />

      <div
        style={{
          width: "100%",
          maxWidth: 1120,
          marginInline: "auto",
          padding: "0 16px 16px",
          boxSizing: "border-box",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <div className="layout-grid">
          <main style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 14 }}>
            {children}
          </main>

          <RemoteControl
            userQuestions={userQuestions}
            onQuickPrompt={onQuickPrompt}
            onSelectQuestion={onSelectQuestion}
          />
        </div>
      </div>
    </div>
  );
}
