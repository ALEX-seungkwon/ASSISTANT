import type { LucideIcon } from "lucide-react";
import { ArrowDown, Folder, GitFork, Layers, ListChecks, SlidersHorizontal } from "lucide-react";

const FOLDERS: { name: string; files: string[] }[] = [
  { name: "builder", files: ["allocation_builder.py"] },
  {
    name: "strategy",
    files: [
      "allocation_strategy.py",
      "equal_strategy.py",
      "proportional_strategy.py",
      "weighted_strategy.py",
      "greedy_strategy.py",
      "integer_programming_strategy.py",
    ],
  },
  {
    name: "handler",
    files: ["allocation_handler.py", "budget_handler.py", "constraint_handler.py", "fairness_handler.py"],
  },
  { name: "model", files: ["seoul_model.py", "allocation_request.py", "allocation_result.py"] },
  { name: "service", files: ["analysis_service.py", "allocation_service.py", "seoul_service.py"] },
  { name: "controller", files: ["seoul_controller.py"] },
];

const PATTERNS: { icon: LucideIcon; name: string; role: string; description: string }[] = [
  {
    icon: SlidersHorizontal,
    name: "Builder",
    role: "배분 조건 구성",
    description: "05의 치안 수요 점수와 총 1,000대, 구별 10~150대 조건을 묶습니다.",
  },
  {
    icon: GitFork,
    name: "Strategy",
    role: "배분 알고리즘 실행",
    description: "균등 배분이나 인구 비례 배분 등 선택한 방식으로 구별 대수를 계산합니다.",
  },
  {
    icon: ListChecks,
    name: "Handler",
    role: "제약조건 검증",
    description: "배분안이 예산과 자치구별 제한, 형평성 기준을 충족하는지 확인합니다.",
  },
];

const ADAPTER_TREE = `backend/seoul/
├── adapter/
│   ├── geocoding_adapter.py
│   └── google_maps_adapter.py
└── service/
    ├── extract_service.py
    ├── preprocessing_service.py
    ├── geocoding_service.py
    ├── aggregation_service.py
    └── visualization_service.py`;

/** 06 프로젝트 아키텍처: 폴더 설계안과 호출 흐름 */
export function ArchitectureSection() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border bg-background p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold">
            <Folder className="size-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            백엔드 폴더 설계안
          </h3>
          <div className="mt-4 font-mono text-xs">
            <p className="font-bold">backend/seoul/</p>
            <ul className="mt-2 ml-1 flex flex-col gap-2 border-l pl-3">
              {FOLDERS.map((folder) => (
                <li key={folder.name}>
                  <p className="font-bold">
                    <span className="mr-2 text-teal-700 dark:text-teal-400" aria-hidden="true">
                      ▾
                    </span>
                    {folder.name}/
                  </p>
                  <ul className="mt-1 ml-1 border-l pl-4 text-muted-foreground">
                    {folder.files.map((file) => (
                      <li key={file} className="py-0.5">
                        {file}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl border bg-background p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold">
            <Layers className="size-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            호출 흐름
          </h3>
          <div className="mt-4 flex flex-col items-center gap-2 text-center">
            <div className="w-full rounded-lg bg-muted px-4 py-3 text-sm font-bold">Next.js</div>
            <ArrowDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <div className="w-full rounded-lg border px-4 py-3">
              <p className="text-sm font-bold">SeoulController</p>
              <p className="text-xs text-muted-foreground">API 요청 및 응답</p>
            </div>
            <ArrowDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <div className="w-full rounded-lg bg-teal-50 px-4 py-3 dark:bg-teal-950/40">
              <p className="text-sm font-bold text-teal-800 dark:text-teal-300">SeoulService · Facade</p>
              <p className="text-xs">하나의 요청을 받아 조건 구성부터 결과 검증까지 조율합니다.</p>
            </div>
          </div>
          <ul className="ml-4 flex flex-col gap-3 border-l pt-3 pb-1">
            {PATTERNS.map(({ icon: Icon, name, role, description }) => (
              <li key={name} className="relative ml-6 rounded-lg border p-3 text-left">
                <span className="absolute top-1/2 -left-6 h-px w-6 bg-foreground" aria-hidden="true" />
                <p className="flex items-center gap-1.5 text-sm">
                  <Icon className="size-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <span className="font-bold">{name}</span>
                  <span>{role}</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl border bg-background p-5">
        <h3 className="text-sm font-bold">03 선택 실습을 연결할 때 · Adapter</h3>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <pre className="overflow-x-auto rounded-xl bg-neutral-900 p-4 text-xs leading-relaxed text-neutral-100">
            {ADAPTER_TREE}
          </pre>
          <p className="text-sm text-muted-foreground">
            경찰서 이름으로 위치를 조회할 때만 이 파일들을 추가합니다. GeocodingService는 GeocodingAdapter에 조회를
            요청하고, GoogleMapsAdapter는 결과를 주소·위도·경도로 정리합니다. 카카오맵이나 네이버 지도로 바꿀 때도
            어댑터만 교체하면 집계와 배분 로직을 유지할 수 있습니다.
          </p>
        </div>
      </div>
    </div>
  );
}
