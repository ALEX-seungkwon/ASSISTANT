import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

const TEXT_SEARCH_URL = "https://developers.google.com/maps/documentation/places/web-service/text-search";
const GEOCODING_URL = "https://developers.google.com/maps/documentation/geocoding/overview";
const PRICING_URL = "https://developers.google.com/maps/billing-and-pricing/pricing";
const SEOUL_OPEN_DATA_URL = "https://data.seoul.go.kr/";

const DATA_EXAMPLES: [string, string][] = [
  ["경찰서 명칭", "서울종로경찰서"],
  ["주소", "API 조회 결과"],
  ["위도", "API 조회 결과"],
  ["경도", "API 조회 결과"],
  ["자치구", "종로구"],
];

const TOOLS: [string, string][] = [
  ["Google Places API", "경찰서 이름으로 주소와 위치 검색"],
  ["Google Geocoding API", "주소를 위도·경도로 변환"],
  ["Pandas", "경찰서별 자료를 자치구별로 집계"],
  ["Folium", "분석 결과를 지도에 시각화"],
];

/** highlight: 경찰서별 자료일 때만 추가되는 단계 */
const FLOW: { step: string; description: string; highlight?: boolean }[] = [
  { step: "Extract", description: "범죄·CCTV·인구 자료 수집" },
  { step: "Preprocessing", description: "원본 데이터 전처리" },
  { step: "Geocoding", description: "Google Maps API로 경찰서 위치 조회", highlight: true },
  { step: "Aggregation", description: "경찰서별 데이터를 자치구별로 집계", highlight: true },
  { step: "Integration", description: "자치구명으로 세 자료 병합" },
  { step: "Analysis", description: "통계 및 상관관계 분석" },
  { step: "Optimization", description: "2027년 CCTV 신규 배분" },
  { step: "Visualization", description: "Folium 지도와 분석 결과 출력" },
];

/** 03 Geocoding API 실습(선택): 경찰서 이름만 있을 때 위치를 찾는 방법 */
export function GeocodingSection() {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">
        경찰서별 범죄 자료에 경찰서 이름만 있다면 먼저 주소를 찾고 자치구를 붙여야 합니다. 주소를 위도와 경도로 바꾸는
        과정을 <strong className="text-foreground">지오코딩(Geocoding)</strong>이라고 합니다. 이번 자료에는 이미 자치구가
        있으므로 위치 조회를 건너뛰고 바로 전처리를 진행해도 됩니다.
      </p>

      <div>
        <h3 className="font-bold">1. Google Maps API의 역할</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          이름만 알 때는 <ExternalLink href={TEXT_SEARCH_URL}>Places API의 Text Search</ExternalLink>로 주소와 좌표를
          찾습니다. 주소가 있고 좌표가 필요할 때는 <ExternalLink href={GEOCODING_URL}>Geocoding API</ExternalLink>를
          사용합니다. 검색 결과에 좌표가 있으면 다시 변환할 필요가 없습니다.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <SimpleTable headers={["데이터", "예시"]} rows={DATA_EXAMPLES} />
          <SimpleTable headers={["기술", "역할"]} rows={TOOLS} />
        </div>
      </div>

      <div>
        <h3 className="font-bold">2. 경찰서별 자료의 분석 흐름</h3>
        <ol className="mt-3 flex flex-col items-stretch gap-1 rounded-xl border p-4">
          {FLOW.map((item, index) => (
            <li key={item.step} className="flex flex-col items-center gap-1">
              {index > 0 && <ArrowDown className="size-3.5 text-muted-foreground" aria-hidden="true" />}
              <div
                className={cn(
                  "grid w-full grid-cols-[8rem_1fr] gap-4 rounded-lg px-4 py-2 text-sm sm:grid-cols-[12rem_1fr]",
                  item.highlight && "bg-teal-50 text-teal-900 dark:bg-teal-950/40 dark:text-teal-200",
                )}
              >
                <span className="font-bold">{item.step}</span>
                <span className={item.highlight ? undefined : "text-muted-foreground"}>{item.description}</span>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-muted-foreground">색으로 표시한 두 단계는 경찰서별 자료를 쓸 때만 필요합니다.</p>
      </div>

      <div className="rounded-xl border p-5 text-sm">
        <h3 className="font-bold">3. 실습 전 확인할 사항</h3>
        <p className="mt-3 text-muted-foreground">
          <strong className="text-foreground">집계 기준</strong> -{" "}
          <ExternalLink href={SEOUL_OPEN_DATA_URL}>서울시 5대 범죄 통계</ExternalLink>는 경찰관서 주소지 기준으로
          자치구를 분류합니다. 경찰서 좌표를 실제 사건 발생 위치로 해석하지 마세요. 외부 API를 연결하는 방법은 06의
          Adapter 설계에서 살펴봅니다.
        </p>
        <p className="mt-2 text-muted-foreground">
          <strong className="text-foreground">학생 결제 금지</strong> - 이 화면은 API를 호출하지 않습니다. 학생은 결제
          수단을 등록하지 않고 예시로 학습합니다.
        </p>
        <p className="mt-2 text-muted-foreground">
          실제 연동에는 결제 설정이 필요합니다. Google 표준 등급의 월 무료 한도는 Geocoding 10,000건, Text Search Pro
          5,000건입니다. 요청 필드에 따라 요금 등급이 달라지고 한도를 넘으면 비용이 발생하므로, 강사는 실습 전에{" "}
          <ExternalLink href={PRICING_URL}>공식 요금표</ExternalLink>와 남은 사용량을 확인하세요.
        </p>
      </div>
    </div>
  );
}

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="font-medium text-foreground underline underline-offset-4">
      {children}
    </a>
  );
}

function SimpleTable({ headers, rows }: { headers: [string, string]; rows: [string, string][] }) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted text-muted-foreground">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-4 py-2 font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, second]) => (
            <tr key={first} className="border-t">
              <td className="px-4 py-2">{first}</td>
              <td className="px-4 py-2 text-muted-foreground">{second}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
