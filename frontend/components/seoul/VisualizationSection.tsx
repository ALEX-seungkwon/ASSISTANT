import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowDown, Bot, ChartBarStacked, RotateCcw, SlidersHorizontal, Waypoints } from "lucide-react";
import seoulCctvHero from "@/assets/seoul-cctv-hero.png";
import demandMap from "@/assets/seoul-09/demand-map.png";

const DISTRICT_COUNT = 25;

const STRATEGIES = ["균등 배분", "인구·지표 비례 배분", "복합 가중치 배분", "탐욕 알고리즘", "정수계획법", "유전 알고리즘"];

type Settings = { year: string; total: string; minimum: string; maximum: string; strategy: string };

const DEFAULT_SETTINGS: Settings = {
  year: "2027",
  total: "1000",
  minimum: "10",
  maximum: "150",
  strategy: "정수계획법",
};

type Check = { ok: boolean; message: string };

/** 입력값이 배분 가능한 조건인지 확인한다. 실제 배분은 계산하지 않는다. */
function checkSettings(settings: Settings): Check {
  const [year, total, minimum, maximum] = [settings.year, settings.total, settings.minimum, settings.maximum].map(
    Number,
  );
  if (![year, total, minimum, maximum].every(Number.isInteger)) {
    return { ok: false, message: "연도와 대수는 정수로 입력하세요." };
  }
  if (year < 2022) return { ok: false, message: "배분 연도는 자료 기준연도인 2021년 이후여야 합니다." };
  if (total <= 0 || minimum < 0) return { ok: false, message: "설치 목표는 1대 이상, 최소 대수는 0대 이상이어야 합니다." };
  if (minimum > maximum) return { ok: false, message: "자치구별 최소 대수가 최대 대수보다 클 수 없습니다." };
  if (total < minimum * DISTRICT_COUNT) {
    return { ok: false, message: `25개 구에 최소 ${minimum}대씩 주려면 ${minimum * DISTRICT_COUNT}대 이상이 필요합니다.` };
  }
  if (total > maximum * DISTRICT_COUNT) {
    return { ok: false, message: `구별 최대 ${maximum}대로는 ${maximum * DISTRICT_COUNT}대까지만 배분할 수 있습니다.` };
  }
  const rest = total - minimum * DISTRICT_COUNT;
  return {
    ok: true,
    message: `배분할 수 있는 조건입니다. ${settings.year}년 25개 구에 ${minimum}대씩 먼저 주고 남은 ${rest.toLocaleString()}대를 ${settings.strategy}(으)로 나눕니다.`,
  };
}

/** 09 Folium 지도 시각화 */
export function VisualizationSection() {
  return (
    <div className="flex flex-col gap-6">
      <SimulationSettings />

      <div>
        <div className="rounded-2xl bg-neutral-900 p-4 text-neutral-100">
          <p className="font-bold">2027 서울시 CCTV 배분 시뮬레이션</p>
          <dl className="mt-3 grid grid-cols-3 gap-2">
            {[
              ["분석 대상", "25개 구"],
              ["신규 설치 목표", "1,000대"],
              ["배분 전략", "6종"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-black p-3">
                <dt className="text-xs text-neutral-400">{label}</dt>
                <dd className="text-lg font-bold">{value}</dd>
              </div>
            ))}
          </dl>
          <a href={demandMap} target="_blank" rel="noreferrer" className="mt-3 block rounded-lg bg-white p-2">
            <img
              src={demandMap}
              alt="05 기본 가중치로 계산한 서울 25개 구의 치안 수요 점수 지도"
              className="mx-auto w-full max-w-xl"
            />
          </a>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <PreviewCard icon={ChartBarStacked} title="자치구별 배분 결과" description="기존 설치 대수와 신규 설치 대수 비교" />
            <PreviewCard icon={Waypoints} title="정책별 비교" description="6가지 배분 전략 및 형평성 분석" />
          </div>
          <p className="mt-3 text-xs text-neutral-300">
            지도 색은 05 기본 가중치로 계산한 치안 수요 점수이고, 아래 두 카드는 최종 화면의 구성 예시입니다.
          </p>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          2027년 배분안의 화면 예시입니다. 지도를 선택하면 새 탭에서 크게 볼 수 있습니다.
        </p>
      </div>

      <div>
        <h3 className="font-bold">서울 CCTV 배분에서 AI 의사결정 에이전트까지</h3>
        <div className="mt-3 flex flex-col items-center gap-2 rounded-xl border p-4">
          <StageCard
            image={<img src={seoulCctvHero} alt="" className="size-16 rounded-lg object-cover object-[70%_50%]" />}
            title="Seoul — 자원 배분 최적화"
            patterns="Strategy · Builder · Chain of Responsibility · Facade"
            description="총량과 자치구별 한도를 지키면서 배분 목표에 가장 잘 맞는 안을 찾습니다."
          />
          <ArrowDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <StageCard
            image={
              <span className="flex size-16 items-center justify-center rounded-lg bg-muted">
                <Bot className="size-8 text-muted-foreground" aria-hidden="true" />
              </span>
            }
            title="AI Agent — 자연어 기반 의사결정"
            patterns="Command · Builder · Strategy · Facade"
            description="사용자의 자연어 질문을 실행 가능한 분석 요청으로 바꿉니다."
          />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          "2027년에 CCTV 1,000대를 구별로 10~150대씩, 치안 수요에 맞춰 배분해 줘." 향후 LLM을 연결해 AI 에이전트로
          확장하면 Builder가 요청 조건을 묶고, Strategy가 배분안을 계산하고, Handler가 제약조건을 검증한 뒤 Folium
          지도에 결과를 표시할 수 있습니다.
        </p>
      </div>
    </div>
  );
}

function SimulationSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [check, setCheck] = useState<Check | null>(null);

  function update(key: keyof Settings, value: string) {
    setSettings((previous) => ({ ...previous, [key]: value }));
    setCheck(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCheck(checkSettings(settings));
  }

  function reset() {
    setSettings(DEFAULT_SETTINGS);
    setCheck(null);
  }

  const numberFields: { key: keyof Settings; label: string }[] = [
    { key: "year", label: "배분 연도" },
    { key: "total", label: "신규 설치 목표(대)" },
    { key: "minimum", label: "자치구별 최소(대)" },
    { key: "maximum", label: "자치구별 최대(대)" },
  ];

  return (
    <form onSubmit={submit} className="rounded-xl border bg-background p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-bold">
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          시뮬레이션 설정
        </h3>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">입력 예시</span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {numberFields.map(({ key, label }) => (
          <label key={key} className="flex flex-col gap-1 text-sm font-semibold">
            {label}
            <input
              type="number"
              inputMode="numeric"
              value={settings[key]}
              onChange={(event) => update(key, event.target.value)}
              className="rounded-lg border bg-card px-3 py-2 font-normal"
            />
          </label>
        ))}
        <label className="flex flex-col gap-1 text-sm font-semibold sm:col-span-2">
          배분 전략
          <select
            value={settings.strategy}
            onChange={(event) => update("strategy", event.target.value)}
            className="rounded-lg border bg-card px-3 py-2 font-normal"
          >
            {STRATEGIES.map((strategy) => (
              <option key={strategy}>{strategy}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="text-xs text-muted-foreground">서울 25개 구 · 입력값만 확인하며 아래 지도는 바뀌지 않습니다.</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            초기화
          </button>
          <button type="submit" className="cursor-pointer rounded-lg bg-teal-800 px-4 py-2 text-sm font-semibold text-white">
            조건 확인
          </button>
        </div>
      </div>
      {check && (
        <p role="status" className={check.ok ? "mt-3 text-sm text-teal-700 dark:text-teal-400" : "mt-3 text-sm text-red-600"}>
          {check.message}
        </p>
      )}
    </form>
  );
}

function PreviewCard({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <div className="rounded-lg border border-neutral-700 p-3">
      <Icon className="size-5 text-blue-400" aria-hidden="true" />
      <p className="mt-2 text-sm font-bold">{title}</p>
      <p className="text-xs text-neutral-300">{description}</p>
    </div>
  );
}

type StageCardProps = { image: ReactNode; title: string; patterns: string; description: string };

function StageCard({ image, title, patterns, description }: StageCardProps) {
  return (
    <div className="flex w-full items-center gap-4">
      {image}
      <div>
        <p className="font-bold">{title}</p>
        <p className="text-xs text-muted-foreground">{patterns}</p>
        <p className="mt-1 text-sm">{description}</p>
      </div>
    </div>
  );
}
