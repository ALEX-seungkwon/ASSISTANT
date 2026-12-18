import type { LucideIcon } from "lucide-react";
import { ArrowDown, Cctv, ShieldAlert, Users } from "lucide-react";

type Source = { icon: LucideIcon; name: string; label: string };

const SOURCES: Source[] = [
  { icon: ShieldAlert, name: "Crime", label: "범죄 현황" },
  { icon: Cctv, name: "CCTV", label: "설치 현황" },
  { icon: Users, name: "Population", label: "등록인구" },
];

const ANALYSES = ["범죄 발생률", "범죄 검거율", "인구 대비 CCTV 비율", "CCTV와 범죄의 상관관계"];

type Profile = {
  icon: LucideIcon;
  title: string;
  rows: [string, string][];
  note: string;
  total: string;
};

/** backend/seoul/data의 원본 파일(crime.csv, cctv.xlsx, population.csv)을 확인한 값 */
const PROFILES: Profile[] = [
  {
    icon: ShieldAlert,
    title: "Crime · 범죄 현황",
    rows: [
      ["기간", "2014~2021년"],
      ["크기", "1,000행 × 5열"],
      ["행 구분 기준", "기준년 · 시군구 · 범죄별"],
      ["주요 수치", "발생(건), 검거(건)"],
      ["결측값", "발생 1개 · 검거 2개"],
      ["중복 행", "0행"],
    ],
    note: "2021년 125행을 자치구별로 묶어 5대 범죄 유형의 발생 건수와 검거 건수를 각각 더합니다.",
    total: "발생 80,445건 · 검거 58,012건",
  },
  {
    icon: Cctv,
    title: "CCTV · 설치 현황",
    rows: [
      ["기간", "2015~2025년"],
      ["크기", "25행 × 13열"],
      ["행 구분 기준", "구분(자치구)"],
      ["주요 수치", "연도별 누적 설치 대수"],
      ["결측값", "없음"],
      ["중복 행", "0행"],
    ],
    note: "서울시 합계인 '계' 행을 제외한 25개 구의 자료입니다. 해마다 누적된 값이므로 2021년 열만 사용합니다.",
    total: "누적 74,408대",
  },
  {
    icon: Users,
    title: "Population · 등록인구",
    rows: [
      ["기간", "1991~2025년"],
      ["크기", "898행 × 7열"],
      ["행 구분 기준", "통계연도 · 구명"],
      ["주요 수치", "세대수, 인구수, 남녀 인구수"],
      ["결측값", "없음"],
      ["중복 행", "0행"],
    ],
    note: "2021년 26행에서 서울시 합계인 '계'를 빼고 25개 구의 인구수를 사용합니다. 남녀 인구수의 합과 비교해 보세요.",
    total: "등록인구 9,736,027명",
  },
];

const MERGE_CODE = 'pd.merge(crime, cctv, on="district").merge(population, on="district")';

/** 02 데이터 탐색: 분석 구조와 데이터별 프로파일링 */
export function DataExplorationSection() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="mb-3 font-bold">최종 프로젝트 데이터 분석 구조</h3>
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-muted/30 p-5 text-center">
          <div className="grid w-full gap-3 sm:grid-cols-3">
            {SOURCES.map(({ icon: Icon, name, label }) => (
              <div key={name} className="rounded-lg bg-blue-50 p-4 dark:bg-blue-950/40">
                <Icon className="mx-auto size-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <p className="mt-1 text-sm font-bold">{name}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
          <FlowArrow />
          <div>
            <p className="text-sm font-bold">Data Preprocessing</p>
            <p className="text-xs text-muted-foreground">컬럼 정리 · 자치구 이름 통일 · 결측치 처리</p>
          </div>
          <FlowArrow />
          <div className="w-full rounded-lg bg-muted p-4">
            <p className="text-sm font-bold">Data Merge</p>
            <p className="text-xs text-muted-foreground">자치구를 공통 키로 병합</p>
            <code className="mt-2 inline-block max-w-full overflow-x-auto rounded bg-card px-2 py-1 text-xs">
              {MERGE_CODE}
            </code>
          </div>
          <FlowArrow />
          <div className="w-full rounded-lg bg-green-50 p-4 dark:bg-green-950/40">
            <p className="text-sm font-bold">서울시 범죄 데이터 분석</p>
            <p className="text-xs text-muted-foreground">25개 자치구 통합 데이터</p>
          </div>
          <ul className="grid w-full gap-2 sm:grid-cols-2">
            {ANALYSES.map((analysis) => (
              <li key={analysis} className="rounded-full border bg-card px-3 py-1.5 text-xs">
                {analysis}
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          같은 연도의 자료를 고른 뒤 자치구 이름을 맞추고 각 자료를 자치구당 한 행으로 정리합니다. 자치구명(district)으로
          병합한 뒤 25개 구가 한 번씩 나오는지 확인하세요.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          <strong className="text-foreground">해석할 때 주의하세요.</strong> 공식 범죄 통계는 경찰관서 주소지를 기준으로
          자치구를 분류하므로 실제 사건 발생지와 다를 수 있습니다. CCTV 설치 대수와 범죄 발생률 사이에 상관관계가 있어도
          인과관계를 단정할 수 없습니다.
        </p>
      </div>

      <div className="border-t pt-6">
        <h3 className="font-bold">데이터별 프로파일링</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          범죄 자료는 2021년까지 있어 세 파일의 공통 기간 중 가장 최근인 2021년을 사용합니다. 자치구 열에 서울시 합계가
          섞여 있으면 분석 전에 제외하세요.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {PROFILES.map((profile) => (
            <ProfileCard key={profile.title} profile={profile} />
          ))}
        </div>
      </div>
    </div>
  );
}

function FlowArrow() {
  return <ArrowDown className="size-4 text-muted-foreground" aria-hidden="true" />;
}

function ProfileCard({ profile }: { profile: Profile }) {
  const Icon = profile.icon;
  return (
    <article className="flex flex-col rounded-xl border bg-background p-4">
      <h4 className="flex items-center gap-2 text-sm font-bold">
        <Icon className="size-4" aria-hidden="true" />
        {profile.title}
      </h4>
      <dl className="mt-3 text-xs">
        {profile.rows.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-3 border-b py-2">
            <dt className="shrink-0 text-muted-foreground">{term}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">{profile.note}</p>
      <div className="mt-auto pt-4">
        <div className="rounded-lg bg-muted p-3 text-xs">
          <p className="text-muted-foreground">2021년 서울시 합계</p>
          <p className="mt-0.5 font-bold">{profile.total}</p>
        </div>
      </div>
    </article>
  );
}
