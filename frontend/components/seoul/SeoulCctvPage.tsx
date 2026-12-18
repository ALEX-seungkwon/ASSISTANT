import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Bell, Cctv, ChartNoAxesCombined, ChevronRight, HandHeart, HardHat, List, X } from "lucide-react";
import { cn } from "@/lib/utils";
import seoulCctvHero from "@/assets/seoul-cctv-hero.png";
import { ArchitectureSection } from "./ArchitectureSection";
import { ComparisonSection } from "./ComparisonSection";
import { OptimizationSection } from "./OptimizationSection";
import { DataExplorationSection } from "./DataExplorationSection";
import { DesignPatternSection } from "./DesignPatternSection";
import { GeocodingSection } from "./GeocodingSection";
import { PreprocessingSection } from "./PreprocessingSection";
import { VisualizationSection } from "./VisualizationSection";

/** 데이터 원본을 내려받는 서울 열린데이터광장 */
const SEOUL_OPEN_DATA_URL = "https://data.seoul.go.kr/";

type Dataset = {
  icon: LucideIcon;
  category: string;
  title: string;
  description: string;
  tags: string[];
};

const DATASETS: Dataset[] = [
  {
    icon: HardHat,
    category: "안전",
    title: "서울시 5대 범죄 발생현황 통계",
    description: "서울시 자치구별로 살인·강도·강간·절도·폭력의 발생 건수와 검거 건수를 연도별로 비교할 수 있습니다.",
    tags: ["5대 범죄", "발생·검거", "연도별"],
  },
  {
    icon: ChartNoAxesCombined,
    category: "일반행정",
    title: "서울시 자치구별 CCTV 설치현황",
    description: "서울시 각 자치구에 범죄 예방과 수사를 위해 설치한 방범용 CCTV 대수를 확인할 수 있습니다.",
    tags: ["방범용 CCTV", "자치구별", "설치 대수"],
  },
  {
    icon: HandHeart,
    category: "인구/가구",
    title: "서울시 주민등록 세대 및 인구 통계",
    description: "자치구별 세대 수와 성별 인구를 연도별로 확인하고, 인구 대비 CCTV 설치 대수를 계산해 보세요.",
    tags: ["세대 수", "성별 인구", "자치구별"],
  },
];

const SOURCES = [
  { data: "범죄", basis: "2021년", file: "crime.csv" },
  { data: "CCTV", basis: "2021년 누적", file: "cctv.xlsx" },
  { data: "인구", basis: "2021년", file: "population.csv" },
];

type TocItem = { no: string; label: string; ready?: boolean };

/** 목차. ready가 아닌 항목은 아직 내용이 없다. */
const TOC_GROUPS: { title: string; items: TocItem[] }[] = [
  {
    title: "데이터 준비",
    items: [
      { no: "01", label: "데이터 수집", ready: true },
      { no: "02", label: "데이터 탐색", ready: true },
      { no: "03", label: "Geocoding API 실습 (선택)", ready: true },
    ],
  },
  {
    title: "데이터 분석 및 설계",
    items: [
      { no: "04", label: "데이터 진단 및 전처리", ready: true },
      { no: "05", label: "자치구별 지표 비교", ready: true },
      { no: "06", label: "프로젝트 아키텍처", ready: true },
    ],
  },
  {
    title: "최적화 및 시각화",
    items: [
      { no: "07", label: "추천 디자인 패턴", ready: true },
      { no: "08", label: "Strategy 패턴에 추가할 최적화 알고리즘", ready: true },
      { no: "09", label: "Folium 지도 시각화", ready: true },
    ],
  },
];

const TOC_ITEMS = TOC_GROUPS.flatMap((group) => group.items);
const CONTENT_ID = "seoul-cctv-content";

type SeoulCctvPageProps = {
  onHome: () => void;
};

/** 서울 CCTV 배분 실습 프로젝트 소개 페이지 */
export function SeoulCctvPage({ onHome }: SeoulCctvPageProps) {
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [activeNo, setActiveNo] = useState("01");
  const activeItem = TOC_ITEMS.find((item) => item.no === activeNo) ?? TOC_ITEMS[0];

  function selectSection(no: string) {
    setActiveNo(no);
    document.getElementById(CONTENT_ID)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="현재 위치" className="flex items-center gap-1 text-xs text-muted-foreground">
        <button type="button" onClick={onHome} className="cursor-pointer hover:text-foreground hover:underline">
          홈
        </button>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span className="font-semibold text-foreground">서울 CCTV</span>
      </nav>

      <img
        src={seoulCctvHero}
        alt="서울 야경을 바라보는 경찰관과 CCTV 카메라"
        className="aspect-[3/1] w-full rounded-2xl object-cover"
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsTocOpen((open) => !open)}
          aria-expanded={isTocOpen}
          aria-controls="seoul-cctv-toc"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-xs font-semibold text-background"
        >
          {isTocOpen ? <X className="size-4" aria-hidden="true" /> : <List className="size-4" aria-hidden="true" />}
          {isTocOpen ? "목차 닫기" : "목차 보기"}
        </button>
      </div>

      {isTocOpen && (
        <nav id="seoul-cctv-toc" aria-label="목차" className="grid gap-6 rounded-2xl border bg-card p-4 md:grid-cols-3">
          {TOC_GROUPS.map((group) => (
            <div key={group.title}>
              <h2 className="mb-2 px-3 text-sm font-bold">{group.title}</h2>
              <ul className="flex flex-col gap-1">
                {group.items.map((item) => (
                  <li key={item.no}>
                    <TocButton item={item} isCurrent={item.no === activeNo} onSelect={selectSection} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      )}

      <section id={CONTENT_ID} className="flex scroll-mt-24 flex-col gap-6 rounded-2xl border bg-card p-6">
        <header className="flex items-center gap-3 border-b pb-5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted">
            <Cctv className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold">내가 서울시장이라면 CCTV 1,000대를 어디에 배분할까?</h1>
            <p className="text-xs text-muted-foreground">Seoul CCTV · Data Analysis Project</p>
          </div>
          <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
            실습 프로젝트 02
          </span>
        </header>

        <h2 className="text-lg font-bold">
          {activeItem.no} {activeItem.label}
        </h2>
        {activeNo === "02" ? (
          <DataExplorationSection />
        ) : activeNo === "03" ? (
          <GeocodingSection />
        ) : activeNo === "04" ? (
          <PreprocessingSection />
        ) : activeNo === "05" ? (
          <ComparisonSection />
        ) : activeNo === "06" ? (
          <ArchitectureSection />
        ) : activeNo === "07" ? (
          <DesignPatternSection />
        ) : activeNo === "08" ? (
          <OptimizationSection />
        ) : activeNo === "09" ? (
          <VisualizationSection />
        ) : (
          <DataCollectionSection />
        )}
      </section>
    </div>
  );
}

/** 01 데이터 수집: 원본 데이터 3종과 알림 */
function DataCollectionSection() {
  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        {DATASETS.map((dataset) => (
          <DatasetCard key={dataset.title} dataset={dataset} />
        ))}
      </div>

      <section className="rounded-xl border p-5">
        <h3 className="flex items-center gap-2 font-bold">
          <Bell className="size-4" aria-hidden="true" />
          알림
        </h3>
        <p className="mt-3 text-sm font-semibold">2021년 자료로 2027년의 가상 배분안을 설계합니다.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          세 자료의 공통 기준은 2021년입니다. 당시의 수요가 유지된다고 가정하고 서울 25개 구에 신규 CCTV
          1,000대를 배분해 보세요.
        </p>
        <table className="mt-4 w-full text-left text-sm">
          <thead className="text-muted-foreground">
            <tr className="border-b">
              <th className="py-2 font-medium">데이터</th>
              <th className="py-2 font-medium">적용 기준</th>
              <th className="py-2 font-medium">추천 파일명</th>
            </tr>
          </thead>
          <tbody>
            {SOURCES.map((source) => (
              <tr key={source.file} className="border-b last:border-0">
                <td className="py-2">{source.data}</td>
                <td className="py-2">{source.basis}</td>
                <td className="py-2">
                  <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{source.file}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

type TocButtonProps = { item: TocItem; isCurrent: boolean; onSelect: (no: string) => void };

function TocButton({ item, isCurrent, onSelect }: TocButtonProps) {
  return (
    <button
      type="button"
      disabled={!item.ready}
      onClick={() => onSelect(item.no)}
      aria-current={isCurrent ? "location" : undefined}
      title={item.ready ? undefined : "준비 중입니다"}
      className={cn(
        "flex w-full gap-3 rounded-full px-3 py-2 text-left text-sm",
        isCurrent ? "bg-muted font-bold" : "text-muted-foreground",
        item.ready ? "cursor-pointer hover:bg-muted" : "cursor-default opacity-60",
      )}
    >
      <span>{item.no}</span>
      <span>{item.label}</span>
    </button>
  );
}

function DatasetCard({ dataset }: { dataset: Dataset }) {
  const Icon = dataset.icon;
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex h-36 items-center justify-center bg-muted/50">
        <span className="flex size-20 items-center justify-center rounded-full border bg-card">
          <Icon className="size-9 text-muted-foreground" aria-hidden="true" />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="text-center text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">{dataset.category}</span> · 서울 데이터 허브
        </p>
        <h3 className="text-center font-bold">{dataset.title}</h3>
        <p className="text-sm text-muted-foreground">{dataset.description}</p>
        <ul className="flex flex-wrap gap-1.5">
          {dataset.tags.map((tag) => (
            <li key={tag} className="rounded bg-muted px-2 py-0.5 text-xs">
              {tag}
            </li>
          ))}
        </ul>
        <a
          href={SEOUL_OPEN_DATA_URL}
          target="_blank"
          rel="noreferrer"
          className="group mt-auto inline-flex w-fit items-center gap-1.5 pt-4 text-sm font-semibold underline underline-offset-4"
        >
          데이터 원본 보기
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
