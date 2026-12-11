import { useId } from "react";
import { List } from "lucide-react";

export type PageId = "chat" | "titanic" | "train";

type NavbarProps = {
  activePage: PageId;
  onTitanic: () => void;
  onTrainList: () => void;
  onNewChat: () => void;
};

function TitanicIcon() {
  const maskId = useId();
  return (
    <svg width="22" height="22" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="64" height="64" fill="black" />
          {/* 연돌(굴뚝) */}
          <path d="M39 10H46L48.5 22H36.5L39 10Z" fill="white" />
          {/* 연돌 흰 띠 */}
          <rect x="37" y="13.5" width="11" height="2.2" fill="black" />
          {/* 마스트 */}
          <rect x="26.5" y="15" width="3" height="8" fill="white" />
          <rect x="21.5" y="14" width="11" height="3" rx="1.5" fill="white" />
          {/* 선실 */}
          <path d="M14 36L18.5 23.5C19.2 21.6 21 20.5 23 20.5H46.5C49.5 20.5 52 23 52 26V36H14Z" fill="white" />
          {/* 선실 창문 2행 4열 */}
          <path d="M18.5 25.5H23.5V29.5H17.2L18.5 25.5Z" fill="black" />
          <rect x="25.5" y="25.5" width="5.5" height="4" fill="black" />
          <rect x="33" y="25.5" width="5.5" height="4" fill="black" />
          <rect x="40.5" y="25.5" width="5.5" height="4" fill="black" />
          <path d="M16.6 31.2H23.5V35H15.4L16.6 31.2Z" fill="black" />
          <rect x="25.5" y="31.2" width="5.5" height="3.8" fill="black" />
          <rect x="33" y="31.2" width="5.5" height="3.8" fill="black" />
          <rect x="40.5" y="31.2" width="5.5" height="3.8" fill="black" />
          {/* 갑판 라인 */}
          <rect x="7" y="38" width="50" height="4" rx="2" fill="white" />
          {/* 선체 */}
          <path d="M9.5 43.5H54.5L51.5 50.5C50.6 52.6 48.5 54 46.2 54H18.5C16 54 13.8 52.4 12.9 50L9.5 43.5Z" fill="white" />
          {/* 현창 3개 */}
          <circle cx="22" cy="48.5" r="2.4" fill="black" />
          <circle cx="32" cy="48.5" r="2.4" fill="black" />
          <circle cx="42" cy="48.5" r="2.4" fill="black" />
        </mask>
      </defs>
      <rect width="64" height="64" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}

/** 모든 페이지 상단에 고정 표시되는 주 내비게이션 바 */
export function Navbar({ activePage, onTitanic, onTrainList, onNewChat }: NavbarProps) {
  const isTitanic = activePage === "titanic";
  const isTrainList = activePage === "train";
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        background: "rgba(248, 250, 252, 0.95)",
        backdropFilter: "blur(6px)",
      }}
    >
      <nav
        aria-label="주 내비게이션"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          maxWidth: 1120,
          marginInline: "auto",
          padding: "14px 16px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          onClick={onTitanic}
          aria-label="타이타닉"
          aria-current={isTitanic ? "page" : undefined}
          title="타이타닉 화면 보기"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 14px",
            border: isTitanic ? "1px solid #0f172a" : "1px solid #cbd5e1",
            borderRadius: 8,
            background: isTitanic ? "#0f172a" : "#ffffff",
            color: isTitanic ? "#ffffff" : "#0f172a",
            font: "inherit",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <TitanicIcon />
          <span>타이타닉</span>
        </button>

        <button
          type="button"
          onClick={onTrainList}
          aria-current={isTrainList ? "page" : undefined}
          title="승객 목록 보기"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 14px",
            border: isTrainList ? "1px solid #0f172a" : "1px solid #cbd5e1",
            borderRadius: 8,
            background: isTrainList ? "#0f172a" : "#ffffff",
            color: isTrainList ? "#ffffff" : "#0f172a",
            font: "inherit",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <List size={20} aria-hidden="true" />
          <span>승객 목록</span>
        </button>
        </div>

        <button
          type="button"
          onClick={onNewChat}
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
      </nav>
    </header>
  );
}
