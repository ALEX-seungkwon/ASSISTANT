import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowUpRight, ChevronRight, Mail, Send, X } from "lucide-react";
import agentOfficeImg from "@/assets/agent-office.jpg";
import { SofaDeveloper } from "@/components/admin/SofaDeveloper";
import { WorkshopPage } from "@/components/admin/WorkshopPage";
import type { AuthUser } from "@/lib/auth";
import { sendAdminEmail } from "@/lib/auth";

type OfficeSpotKind = "agent" | "mail" | "board" | "workshop";

type OfficeSpot = {
  id: string;
  label: string;
  role: string;
  description: string;
  x: number;
  y: number;
  kind: OfficeSpotKind;
};

const OFFICE_SPOTS: OfficeSpot[] = [
  {
    id: "producer",
    label: "프로듀서",
    role: "총괄 기획 · 일정 조율",
    description: "에이전트 사무실의 전체 작업 흐름과 우선순위를 총괄합니다.",
    x: 46.5,
    y: 34,
    kind: "agent",
  },
  {
    id: "barista",
    label: "바리스타",
    role: "팀 라운지 · 컨디션 관리",
    description: "에이전트들의 휴식과 아이디어 브레인스토밍을 돕습니다.",
    x: 33.2,
    y: 41.2,
    kind: "agent",
  },
  {
    id: "hobby-photographer",
    label: "취미 사진작가",
    role: "레퍼런스 · 이미지 수집",
    description: "시각 자료와 레퍼런스 이미지를 탐색하고 정리합니다.",
    x: 39.8,
    y: 47.5,
    kind: "agent",
  },
  {
    id: "docent",
    label: "도슨트",
    role: "콘텐츠 해설 · 가이드",
    description: "프로젝트와 결과물을 방문자가 이해하기 쉽게 안내합니다.",
    x: 16.5,
    y: 59.5,
    kind: "agent",
  },
  {
    id: "instructor",
    label: "정보 강사",
    role: "기술 브리핑 · 교육",
    description: "핵심 개념과 분석 결과를 구조화해 설명합니다.",
    x: 24.8,
    y: 55.2,
    kind: "agent",
  },
  {
    id: "judge",
    label: "심사위원",
    role: "품질 검토 · 기준 검증",
    description: "결과물이 품질 기준과 아키텍처 규칙을 충족하는지 검토합니다.",
    x: 33.5,
    y: 62.5,
    kind: "agent",
  },
  {
    id: "film-photographer",
    label: "필름 사진작가",
    role: "기록 · 아카이빙",
    description: "주요 마일스톤과 화면 변화를 기록으로 남깁니다.",
    x: 38.6,
    y: 68.5,
    kind: "agent",
  },
  {
    id: "gamer",
    label: "게이머",
    role: "인터랙션 테스트 · QA",
    description: "사용자 시나리오를 직접 실행하며 동작 오류를 점검합니다.",
    x: 30.2,
    y: 76.8,
    kind: "agent",
  },
  {
    id: "headhunter",
    label: "헤드헌터",
    role: "접수 · 에이전트 배정",
    description: "들어온 요청을 분석해 가장 적합한 에이전트에게 연결합니다.",
    x: 43,
    y: 82.2,
    kind: "agent",
  },
  {
    id: "broker",
    label: "거래 중개자",
    role: "외부 연동 · 거래 조율",
    description: "외부 서비스 및 데이터 교환 요청을 중개합니다.",
    x: 61.8,
    y: 43.2,
    kind: "agent",
  },
  {
    id: "market-board",
    label: "중고거래 게시판",
    role: "사내 게시판",
    description: "팀 내 공유 리소스와 공지 항목을 모아두는 게시판입니다.",
    x: 72.5,
    y: 36,
    kind: "board",
  },
  {
    id: "announcer",
    label: "아나운서",
    role: "공지 · 결과 리포트",
    description: "완료된 작업 결과와 주요 업데이트를 정리해 전달합니다.",
    x: 66.5,
    y: 55.2,
    kind: "agent",
  },
  {
    id: "designer",
    label: "디자이너",
    role: "UI/UX · 비주얼 설계",
    description: "화면 레이아웃, 컬러 시스템, 아이콘 구성을 담당합니다.",
    x: 69.2,
    y: 73.2,
    kind: "agent",
  },
  {
    id: "developer",
    label: "개발자",
    role: "코딩 · 기능 구현",
    description: "소파에서 노트북으로 코딩하고 있어요. 작업장으로 이동할까요?",
    x: 58,
    y: 79.4,
    kind: "workshop",
  },
  {
    id: "mail-manager",
    label: "메일관리자",
    role: "관리자 메일 발송",
    description: "인증된 관리자 권한으로 백엔드(/send-email)를 통해 메일을 발송합니다.",
    x: 81.8,
    y: 65.5,
    kind: "mail",
  },
  {
    id: "mailbox",
    label: "우체통",
    role: "메일 발송함",
    description: "클릭하면 관리자 메일 작성 창이 열립니다.",
    x: 89.2,
    y: 60.5,
    kind: "mail",
  },
];

type AdminPageProps = {
  user?: AuthUser | null;
  loggingOut?: boolean;
  onHome?: () => void;
  onLogout?: () => void;
};

function SparkleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z"
        fill="#0f766e"
      />
    </svg>
  );
}

export default function AdminPage({ user = null, loggingOut = false, onHome, onLogout }: AdminPageProps) {
  const [selectedSpot, setSelectedSpot] = useState<OfficeSpot | null>(null);
  const [inWorkshop, setInWorkshop] = useState(false);
  const [mailOpen, setMailOpen] = useState(false);
  const [recipient, setRecipient] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [mailStatus, setMailStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function handleGoHome() {
    if (onHome) {
      onHome();
      return;
    }
    window.location.assign("/");
  }

  function handleSpotClick(spot: OfficeSpot) {
    if (spot.kind === "mail") {
      setSelectedSpot(spot);
      setMailStatus(null);
      setMailOpen(true);
      return;
    }
    setSelectedSpot(spot);
  }

  function enterWorkshop() {
    setSelectedSpot(null);
    setInWorkshop(true);
    window.scrollTo({ top: 0 });
  }

  const developerSpot = OFFICE_SPOTS.find((spot) => spot.kind === "workshop");

  async function handleSendMail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setMailStatus(null);
    try {
      const result = await sendAdminEmail({
        recipient: recipient.trim(),
        subject: subject.trim(),
        body: body.trim(),
      });
      setMailStatus({ type: "ok", text: `메일을 발송했습니다. (ID: ${result.id})` });
      setRecipient("");
      setSubject("");
      setBody("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "메일을 보내지 못했습니다.";
      setMailStatus({ type: "error", text: message });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[#f3f2f7] text-slate-900">
      <header className="mx-auto flex max-w-[1280px] items-center justify-between px-6 pt-4 pb-1">
        <nav aria-label="경로" className="flex items-center gap-1.5 text-sm text-slate-500">
          <button
            type="button"
            onClick={handleGoHome}
            className="cursor-pointer rounded px-1 py-0.5 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
          >
            홈
          </button>
          <ChevronRight className="size-3.5 text-slate-400" aria-hidden="true" />
          {inWorkshop ? (
            <>
              <button
                type="button"
                onClick={() => setInWorkshop(false)}
                className="cursor-pointer rounded px-1 py-0.5 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
              >
                관리자 모드
              </button>
              <ChevronRight className="size-3.5 text-slate-400" aria-hidden="true" />
              <span className="font-medium text-slate-700">작업장</span>
            </>
          ) : (
            <span className="font-medium text-slate-700">관리자 모드</span>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user && (
            <span className="hidden text-xs text-slate-500 sm:inline">
              {user.name ? `${user.name} (${user.email})` : user.email}
            </span>
          )}
          {onLogout && user && (
            <button
              type="button"
              disabled={loggingOut}
              onClick={onLogout}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-60"
            >
              로그아웃
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-6 pt-3 pb-10">
        {inWorkshop ? (
          <WorkshopPage onBack={() => setInWorkshop(false)} />
        ) : (
          <>
            <div className="mb-2 flex items-center gap-2">
              <SparkleMark />
              <h1 className="text-[22px] font-bold tracking-tight text-slate-900">에이전트 사무실</h1>
            </div>

            <section aria-label="에이전트 사무실 평면도" className="relative mx-auto w-full max-w-[1120px]">
              <img
                src={agentOfficeImg}
                alt="에이전트 사무실 아이소메트릭 픽셀아트 평면도"
                className="block w-full select-none"
              />

              {developerSpot && (
                <button
                  type="button"
                  onClick={() => handleSpotClick(developerSpot)}
                  aria-label="소파에서 코딩하는 개발자"
                  aria-expanded={selectedSpot?.id === developerSpot.id}
                  className="absolute top-[67.24%] left-[57.04%] w-[3.47%] cursor-pointer transition-[filter] hover:brightness-110"
                >
                  <SofaDeveloper />
                </button>
              )}

              {OFFICE_SPOTS.map((spot) => {
                const isSelected = selectedSpot?.id === spot.id;
                const isBoard = spot.kind === "board";
                const isMail = spot.kind === "mail";
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => handleSpotClick(spot)}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    className={[
                      "absolute -translate-x-1/2 -translate-y-1/2 inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold shadow-sm transition-all hover:z-20 hover:scale-105 sm:px-2.5 sm:py-1 sm:text-xs",
                      isBoard
                        ? "border-slate-200/90 bg-white/95 text-slate-700"
                        : "border-slate-200/80 bg-white/95 text-slate-800",
                      isSelected ? "z-20 ring-2 ring-teal-500" : "z-10",
                    ].join(" ")}
                  >
                    {!isBoard && (
                      <span
                        className="size-1.5 shrink-0 rounded-full bg-teal-400"
                        aria-hidden="true"
                      />
                    )}
                    <span>{spot.label}</span>
                    {isMail && spot.id === "mail-manager" && (
                      <ArrowUpRight className="size-3 text-slate-500" aria-hidden="true" />
                    )}
                  </button>
                );
              })}

              {selectedSpot?.kind === "workshop" && (
                <div
                  role="dialog"
                  aria-label="개발자 말풍선"
                  className="absolute bottom-[34.5%] left-[58.8%] z-30 w-60 -translate-x-1/2 rounded-2xl border-2 border-slate-800 bg-white px-4 py-3 shadow-lg"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedSpot(null)}
                    aria-label="말풍선 닫기"
                    className="absolute top-2 right-2 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="size-3.5" />
                  </button>
                  <p className="text-sm font-bold text-slate-900">{selectedSpot.label}</p>
                  <p className="text-xs font-medium text-teal-700">{selectedSpot.role}</p>
                  <p className="mt-1.5 text-xs leading-relaxed break-keep text-slate-600">{selectedSpot.description}</p>
                  <button
                    type="button"
                    autoFocus
                    onClick={enterWorkshop}
                    className="mt-2.5 inline-flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                  >
                    작업장으로 이동
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </button>
                  <span
                    className="absolute -bottom-[9px] left-1/2 size-4 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-slate-800 bg-white"
                    aria-hidden="true"
                  />
                </div>
              )}
            </section>

            {selectedSpot && selectedSpot.kind !== "workshop" && !mailOpen && (
              <div className="mx-auto mt-4 flex max-w-xl items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-teal-500" aria-hidden="true" />
                    <p className="font-bold text-slate-900">{selectedSpot.label}</p>
                    <span className="text-xs font-medium text-teal-700">{selectedSpot.role}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">{selectedSpot.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSpot(null)}
                  aria-label="닫기"
                  className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="size-4" />
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {mailOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-mail-title"
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="size-5 text-teal-600" aria-hidden="true" />
                <h2 id="admin-mail-title" className="text-base font-bold text-slate-900">
                  메일관리자 · 관리자 메일 발송
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMailOpen(false)}
                aria-label="창 닫기"
                className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={(event) => void handleSendMail(event)} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                받는 사람
                <input
                  type="email"
                  required
                  value={recipient}
                  onChange={(event) => setRecipient(event.target.value)}
                  placeholder="example@domain.com"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-teal-600"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                제목
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="메일 제목을 입력하세요"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-teal-600"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                내용
                <textarea
                  required
                  rows={5}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  placeholder="메일 내용을 입력하세요"
                  className="resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-teal-600"
                />
              </label>

              {mailStatus && (
                <p
                  role="status"
                  className={
                    mailStatus.type === "ok"
                      ? "rounded-lg bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800"
                      : "rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                  }
                >
                  {mailStatus.text}
                </p>
              )}

              <div className="mt-1 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMailOpen(false)}
                  className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-wait disabled:opacity-60"
                >
                  <Send className="size-3.5" aria-hidden="true" />
                  {sending ? "발송 중..." : "발송"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
