import { useState } from "react";
import { Send } from "lucide-react";

const ALLOCATION_URL = "http://127.0.0.1:8080/seoul/allocation";

type WeightKey = "crime_rate_weight" | "cctv_shortage_weight" | "population_weight" | "arrest_gap_weight";
type Weights = Record<WeightKey, number>;
type DistrictAllocation = { district: string; score: number; cctv: number };

const SLIDERS: { key: WeightKey; label: string }[] = [
  { key: "crime_rate_weight", label: "인구 대비 발생률" },
  { key: "cctv_shortage_weight", label: "CCTV 부족도" },
  { key: "population_weight", label: "인구수" },
  { key: "arrest_gap_weight", label: "검거율 보완 필요도" },
];

const DEFAULT_WEIGHTS: Weights = {
  crime_rate_weight: 40,
  cctv_shortage_weight: 30,
  population_weight: 20,
  arrest_gap_weight: 10,
};

/** 가중치 슬라이더를 움직이고 전송하면 백엔드가 계산한 구별 배분안을 보여준다. */
export function AllocationSimulator() {
  const [weights, setWeights] = useState<Weights>(DEFAULT_WEIGHTS);
  const [result, setResult] = useState<DistrictAllocation[] | null>(null);
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const total = Object.values(weights).reduce((sum, value) => sum + value, 0);

  async function send() {
    setIsSending(true);
    setError("");
    try {
      const response = await fetch(ALLOCATION_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(weights),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        const detail = (body as { detail?: unknown }).detail;
        throw new Error(typeof detail === "string" ? detail : `요청이 실패했습니다. (${response.status})`);
      }
      setResult(body as DistrictAllocation[]);
    } catch (caught) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "서버에 연결하지 못했습니다.");
    } finally {
      setIsSending(false);
    }
  }

  const extra = result?.filter((row) => row.cctv > 10) ?? [];
  const baseCount = (result?.length ?? 0) - extra.length;

  return (
    <div className="mt-4 rounded-lg border bg-card p-4">
      <div className="flex flex-col gap-3">
        {SLIDERS.map(({ key, label }) => (
          <label key={key} className="grid grid-cols-[9rem_1fr_3.5rem] items-center gap-3 text-sm">
            <span>{label}</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={weights[key]}
              onChange={(event) => setWeights((previous) => ({ ...previous, [key]: Number(event.target.value) }))}
              className="accent-teal-700"
            />
            <span className="text-right tabular-nums">
              {total > 0 ? Math.round((weights[key] / total) * 100) : 0}%
            </span>
          </label>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">오른쪽 비율은 네 값의 합을 100%로 환산한 값입니다.</p>
        <button
          type="button"
          onClick={send}
          disabled={isSending || total === 0}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="size-4" aria-hidden="true" />
          {isSending ? "계산 중…" : "전송"}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th className="py-2 font-medium">순위</th>
                <th className="py-2 font-medium">자치구</th>
                <th className="py-2 text-right font-medium">수요 점수</th>
                <th className="py-2 text-right font-medium">배분 대수</th>
              </tr>
            </thead>
            <tbody>
              {extra.map((row, index) => (
                <tr key={row.district} className="border-b">
                  <td className="py-2">{index + 1}</td>
                  <td className="py-2">{row.district}</td>
                  <td className="py-2 text-right tabular-nums">{row.score.toFixed(3)}</td>
                  <td className="py-2 text-right font-semibold tabular-nums">{row.cctv}대</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted-foreground">나머지 {baseCount}개 구는 최소 기준인 10대씩 받습니다.</p>
        </div>
      )}
    </div>
  );
}
