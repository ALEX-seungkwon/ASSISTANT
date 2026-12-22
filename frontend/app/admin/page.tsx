import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Brain,
  ChartLine,
  CheckCheck,
  Database,
  FileText,
  FlaskConical,
  GitBranch,
  House,
  Inbox,
  LayoutGrid,
  Lightbulb,
  MessageCircle,
  Monitor,
  Network,
  Palette,
  Rocket,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Department = "기획" | "개발" | "데이터" | "품질" | "운영";

type Agent = {
  id: string;
  name: string;
  role: string;
  department: Department;
  greeting: string;
  icon: LucideIcon;
  /** 캐릭터 이미지가 준비되면 경로를 넣는다. 없으면 임시 카드로 보인다. */
  image?: string;
};

const DEPARTMENTS: { id: Department; icon: LucideIcon }[] = [
  { id: "기획", icon: Lightbulb },
  { id: "개발", icon: Server },
  { id: "데이터", icon: Database },
  { id: "품질", icon: ShieldCheck },
  { id: "운영", icon: Settings },
];

const AGENTS: Agent[] = [
  {
    id: "orchestrator",
    name: "총괄 매니저",
    role: "요청 분배",
    department: "기획",
    greeting: "요청을 맡겨 주세요. 알맞은 에이전트에게 나눠 드릴게요.",
    icon: Network,
  },
  {
    id: "planner",
    name: "기획자",
    role: "요구사항 정리",
    department: "기획",
    greeting: "무엇을 만들지 먼저 정리해 볼까요?",
    icon: Lightbulb,
  },
  {
    id: "backend",
    name: "백엔드 개발자",
    role: "FastAPI",
    department: "개발",
    greeting: "API와 서비스 로직은 제가 맡을게요.",
    icon: Server,
  },
  {
    id: "frontend",
    name: "프론트엔드 개발자",
    role: "React 화면",
    department: "개발",
    greeting: "화면에 보이는 건 제가 만듭니다.",
    icon: Monitor,
  },
  {
    id: "designer",
    name: "디자이너",
    role: "화면 디자인",
    department: "개발",
    greeting: "색과 배치를 함께 고민해 봐요.",
    icon: Palette,
  },
  {
    id: "analyst",
    name: "데이터 분석가",
    role: "탐색·시각화",
    department: "데이터",
    greeting: "데이터에서 이야기를 찾아 드릴게요.",
    icon: ChartLine,
  },
  {
    id: "ml-engineer",
    name: "ML 엔지니어",
    role: "모델 학습",
    department: "데이터",
    greeting: "모델 학습과 평가를 담당합니다.",
    icon: Brain,
  },
  {
    id: "researcher",
    name: "리서처",
    role: "자료 조사",
    department: "데이터",
    greeting: "필요한 자료를 찾아 정리해 둘게요.",
    icon: Search,
  },
  {
    id: "reviewer",
    name: "코드 리뷰어",
    role: "코드 검토",
    department: "품질",
    greeting: "변경된 코드를 꼼꼼히 살펴볼게요.",
    icon: ShieldCheck,
  },
  {
    id: "tester",
    name: "테스터",
    role: "동작 확인",
    department: "품질",
    greeting: "실제로 잘 돌아가는지 확인합니다.",
    icon: FlaskConical,
  },
  {
    id: "deployer",
    name: "배포 담당",
    role: "빌드·배포",
    department: "운영",
    greeting: "검토가 끝난 결과를 내보낼 준비를 할게요.",
    icon: Rocket,
  },
  {
    id: "writer",
    name: "문서 작성자",
    role: "기록·보고",
    department: "운영",
    greeting: "작업 내용을 읽기 쉽게 남겨 둘게요.",
    icon: FileText,
  },
];

const WORKFLOW: { step: string; title: string; text: string; icon: LucideIcon }[] = [
  { step: "01", title: "요청 접수", text: "사용자 요청을 총괄 매니저가 받습니다.", icon: Inbox },
  { step: "02", title: "에이전트 배정", text: "요청을 나눠 부서별 에이전트에게 맡깁니다.", icon: GitBranch },
  { step: "03", title: "검토 후 전달", text: "품질 부서가 확인한 결과만 전달합니다.", icon: CheckCheck },
];

type Filter = "전체" | Department;

const GOLD = "text-[#e6b450]";

export default function AdminPage() {
  const [filter, setFilter] = useState<Filter>("전체");
  const [selectedId, setSelectedId] = useState(AGENTS[0].id);

  const selected = AGENTS.find((agent) => agent.id === selectedId) ?? AGENTS[0];
  const visibleDepartments = DEPARTMENTS.filter((department) => filter === "전체" || department.id === filter);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#2a2218_0%,#0d0c0a_55%,#070706_100%)] text-neutral-200">
      <header className="sticky top-0 z-20 border-b border-white/5 bg-black/40 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <a href="#office" className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl border border-[#e6b450]/40 bg-black">
              <Sparkles className={cn("size-5", GOLD)} aria-hidden="true" />
            </span>
            <span className="text-lg font-bold text-white">에이전트 오피스</span>
          </a>
          <nav aria-label="사무실 메뉴" className="flex flex-wrap items-center gap-6 text-sm">
            <a href="#workflow" className="hover:text-white">업무 흐름</a>
            <a href="#agents" className="hover:text-white">에이전트</a>
            <a
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#e6b450] px-4 py-2 font-semibold text-black hover:bg-[#f0c468]"
            >
              <House className="size-4" aria-hidden="true" />
              메인으로
            </a>
          </nav>
        </div>
      </header>

      <main id="office" className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-6 px-6 py-8 lg:grid-cols-[280px_auto_minmax(0,1fr)]">
        {/* 선택한 에이전트 */}
        <aside className="mx-auto flex w-full max-w-xs flex-col gap-4 lg:sticky lg:max-w-none lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-[#e6b450]/50 bg-black/60 shadow-[0_0_40px_-12px_#e6b450]">
            <div className="relative grid aspect-[4/5] place-items-center bg-[radial-gradient(circle_at_50%_40%,#5a4314_0%,#1a1408_60%,#000_100%)]">
              <AgentFigure agent={selected} large />
              <MessageCircle className={cn("absolute top-3 right-3 size-8 rounded-full border border-white/20 p-1.5", GOLD)} aria-hidden="true" />
            </div>
            <div className="border-t border-[#e6b450]/30 px-4 py-3">
              <p className={cn("text-xs font-bold tracking-widest", GOLD)}>
                {selected.department} · {selected.role}
              </p>
              <p className="mt-1 text-white">{selected.name}</p>
            </div>
          </div>
          <p aria-live="polite" className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-neutral-100">
            “{selected.greeting}”
          </p>
        </aside>

        {/* 부서 필터 */}
        <nav aria-label="부서 필터" className="flex flex-wrap gap-3 lg:flex-col">
          <FilterButton label="전체" icon={LayoutGrid} active={filter === "전체"} onClick={() => setFilter("전체")} />
          {DEPARTMENTS.map((department) => (
            <FilterButton
              key={department.id}
              label={department.id}
              icon={department.icon}
              active={filter === department.id}
              onClick={() => setFilter(department.id)}
            />
          ))}
        </nav>

        <div className="flex min-w-0 flex-col gap-6">
          <section id="workflow" className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className={cn("mb-5 font-bold", GOLD)}>업무 흐름</h2>
            <ol className="grid gap-4 md:grid-cols-3">
              {WORKFLOW.map((item, index) => (
                <li key={item.step} className="relative rounded-xl border border-white/10 bg-black/50 p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-lg bg-[#e6b450]/15">
                      <item.icon className={cn("size-5", GOLD)} aria-hidden="true" />
                    </span>
                    <span className="text-xs text-neutral-400">STEP {item.step}</span>
                  </div>
                  <p className="mt-4 font-semibold text-white">{item.title}</p>
                  <p className="mt-1 text-sm text-neutral-300">{item.text}</p>
                  {index < WORKFLOW.length - 1 ? (
                    <ArrowRight
                      className={cn("absolute top-1/2 -right-3.5 hidden size-5 -translate-y-1/2 md:block", GOLD)}
                      aria-hidden="true"
                    />
                  ) : null}
                </li>
              ))}
            </ol>
          </section>

          <section id="agents" className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className={cn("font-bold", GOLD)}>에이전트</h2>
              <span className="flex items-center gap-1.5 text-sm text-neutral-400">
                <Users className="size-4" aria-hidden="true" />
                {AGENTS.filter((agent) => filter === "전체" || agent.department === filter).length}명
              </span>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-6">
              {visibleDepartments.map((department) => (
                <div key={department.id}>
                  <h3 className="mb-2 text-sm text-neutral-400">{department.id}</h3>
                  <ul className="flex flex-wrap gap-3">
                    {AGENTS.filter((agent) => agent.department === department.id).map((agent) => (
                      <li key={agent.id}>
                        <AgentCard
                          agent={agent}
                          isSelected={agent.id === selected.id}
                          onSelect={() => setSelectedId(agent.id)}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function FilterButton({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition-colors",
        active
          ? "border-[#e6b450] bg-[#e6b450]/15 text-[#f0c468]"
          : "border-white/15 bg-black/40 text-neutral-200 hover:border-white/40",
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}

function AgentFigure({ agent, large = false }: { agent: Agent; large?: boolean }) {
  if (agent.image) {
    return <img src={agent.image} alt={agent.name} className="absolute inset-0 size-full object-cover" />;
  }
  return (
    <div className="flex flex-col items-center gap-2">
      <agent.icon
        className={cn(large ? "size-24" : "size-10", GOLD, "drop-shadow-[0_0_12px_#e6b450]")}
        strokeWidth={1.25}
        aria-hidden="true"
      />
      <span className={cn("text-neutral-400", large ? "text-xs" : "text-[11px]")}>이미지 준비 중</span>
    </div>
  );
}

function AgentCard({ agent, isSelected, onSelect }: { agent: Agent; isSelected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      className={cn(
        "w-32 overflow-hidden rounded-xl sm:w-36 border bg-black/60 text-left transition-all hover:-translate-y-0.5",
        isSelected ? "border-[#e6b450] shadow-[0_0_20px_-6px_#e6b450]" : "border-white/15 hover:border-white/40",
      )}
    >
      <div className="relative grid aspect-[4/5] place-items-center bg-[linear-gradient(160deg,#2b2418,#0e0c09)]">
        <AgentFigure agent={agent} />
      </div>
      <div className="px-3 py-2">
        <p className={cn("text-sm font-semibold", GOLD)}>{agent.name}</p>
        <p className="text-xs text-neutral-300">{agent.role}</p>
      </div>
    </button>
  );
}
