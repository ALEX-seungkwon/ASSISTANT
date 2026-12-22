import { useEffect, useId, useState } from "react";
import { BrainCircuit, FolderUp, House, List, SlidersHorizontal } from "lucide-react";
import { AppLauncher } from "@/components/app-launcher";
import { ThemeToggle } from "@/components/theme-toggle";

/** 구글 콘솔에 등록된 콜백과 쿠키 주소를 맞추기 위해 127.0.0.1이 아닌 localhost를 쓴다. */
const AUTH_BASE_URL = "http://localhost:8080/auth";
const GOOGLE_LOGIN_URL = `${AUTH_BASE_URL}/google/login`;
const AUTH_ME_URL = `${AUTH_BASE_URL}/me`;
const AUTH_LOGOUT_URL = `${AUTH_BASE_URL}/logout`;

type AuthUser = {
  sub: string;
  email: string;
  name: string;
  picture: string;
};

export type PageId =
  | "home"
  | "chat"
  | "titanic"
  | "train"
  | "features"
  | "feature-work"
  | "model-training"
  | "seoul-cctv";

type NavbarProps = {
  activePage: PageId;
  onHome: () => void;
  onTitanic: () => void;
  onTrainList: () => void;
  onFeatures: () => void;
  onFeatureWork: () => void;
  onModelTraining: () => void;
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
export function Navbar({
  activePage,
  onHome,
  onTitanic,
  onTrainList,
  onFeatures,
  onFeatureWork,
  onModelTraining,
  onNewChat,
}: NavbarProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      try {
        const response = await fetch(AUTH_ME_URL, {
          credentials: "include",
          signal: controller.signal,
        });
        if (!response.ok) {
          setUser(null);
          return;
        }
        const data: AuthUser = await response.json();
        setUser(data);
      } catch {
        if (!controller.signal.aborted) {
          setUser(null);
        }
      }
    }

    void loadUser();
    return () => controller.abort();
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const response = await fetch(AUTH_LOGOUT_URL, {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        setUser(null);
      }
    } catch {
      // 백엔드 요청 실패 시 임의로 로그아웃 성공 처리하지 않는다.
    } finally {
      setLoggingOut(false);
    }
  }

  const isHome = activePage === "home";
  const isTitanic = activePage === "titanic";
  const isTrainList = activePage === "train";
  const isFeatures = activePage === "features";
  const isFeatureWork = activePage === "feature-work";
  const isModelTraining = activePage === "model-training";
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        background: "color-mix(in srgb, var(--tone-50) 95%, transparent)",
        backdropFilter: "blur(6px)",
      }}
    >
      <nav
        aria-label="주 내비게이션"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          maxWidth: 1120,
          marginInline: "auto",
          padding: "14px 16px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <button
          type="button"
          onClick={onHome}
          aria-current={isHome ? "page" : undefined}
          title="메인 페이지로 이동"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 14px",
            border: isHome ? "1px solid var(--tone-900)" : "1px solid var(--tone-300)",
            borderRadius: 8,
            background: isHome ? "var(--tone-900)" : "var(--tone-0)",
            color: isHome ? "var(--tone-0)" : "var(--tone-900)",
            font: "inherit",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <House size={18} aria-hidden="true" />
          <span>홈</span>
        </button>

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
            border: isTitanic ? "1px solid var(--tone-900)" : "1px solid var(--tone-300)",
            borderRadius: 8,
            background: isTitanic ? "var(--tone-900)" : "var(--tone-0)",
            color: isTitanic ? "var(--tone-0)" : "var(--tone-900)",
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
            border: isTrainList ? "1px solid var(--tone-900)" : "1px solid var(--tone-300)",
            borderRadius: 8,
            background: isTrainList ? "var(--tone-900)" : "var(--tone-0)",
            color: isTrainList ? "var(--tone-0)" : "var(--tone-900)",
            font: "inherit",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <List size={20} aria-hidden="true" />
          <span>승객 목록</span>
        </button>

        <button
          type="button"
          onClick={onFeatures}
          aria-current={isFeatures ? "page" : undefined}
          title="피처 엔지니어링 보기"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 14px",
            border: isFeatures ? "1px solid var(--tone-900)" : "1px solid var(--tone-300)",
            borderRadius: 8,
            background: isFeatures ? "var(--tone-900)" : "var(--tone-0)",
            color: isFeatures ? "var(--tone-0)" : "var(--tone-900)",
            font: "inherit",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <SlidersHorizontal size={18} aria-hidden="true" />
          <span>피처 엔지니어링</span>
        </button>

        <button
          type="button"
          onClick={onFeatureWork}
          aria-current={isFeatureWork ? "page" : undefined}
          title="피처 작업 페이지 열기"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 14px",
            border: isFeatureWork ? "1px solid var(--tone-900)" : "1px solid var(--tone-300)",
            borderRadius: 8,
            background: isFeatureWork ? "var(--tone-900)" : "var(--tone-0)",
            color: isFeatureWork ? "var(--tone-0)" : "var(--tone-900)",
            font: "inherit",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <FolderUp size={18} aria-hidden="true" />
          <span>피처 작업</span>
        </button>

        <button
          type="button"
          onClick={onModelTraining}
          aria-current={isModelTraining ? "page" : undefined}
          title="모델 학습 페이지 열기"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 14px",
            border: isModelTraining ? "1px solid var(--tone-900)" : "1px solid var(--tone-300)",
            borderRadius: 8,
            background: isModelTraining ? "var(--tone-900)" : "var(--tone-0)",
            color: isModelTraining ? "var(--tone-0)" : "var(--tone-900)",
            font: "inherit",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <BrainCircuit size={18} aria-hidden="true" />
          <span>모델 학습</span>
        </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <AppLauncher onFeatureWork={onFeatureWork} />
          <ThemeToggle />
          {user ? (
            <button
              type="button"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              title={user.email || user.name || "로그아웃"}
              style={{
                padding: "8px 16px",
                border: "1px solid var(--tone-700)",
                borderRadius: 8,
                background: "var(--tone-0)",
                color: "var(--tone-900)",
                font: "inherit",
                fontWeight: 500,
                cursor: loggingOut ? "wait" : "pointer",
                opacity: loggingOut ? 0.6 : 1,
              }}
            >
              로그아웃
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                window.location.assign(
                  `${GOOGLE_LOGIN_URL}?return_to=${encodeURIComponent(window.location.origin)}`,
                )
              }
              style={{
                padding: "8px 16px",
                border: "1px solid var(--tone-700)",
                borderRadius: 8,
                background: "var(--tone-0)",
                color: "var(--tone-900)",
                font: "inherit",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              로그인
            </button>
          )}
          <button
            type="button"
            onClick={onNewChat}
            style={{
              padding: "8px 16px",
              border: "1px solid var(--tone-700)",
              borderRadius: 8,
              background: "var(--tone-0)",
              color: "var(--tone-900)",
              font: "inherit",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            새 대화
          </button>
        </div>
      </nav>
    </header>
  );
}
