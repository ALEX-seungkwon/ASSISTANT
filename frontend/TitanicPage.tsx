import { useEffect, useState } from "react";
import titanicHero from "./assets/titanic-hero.jpg";
import { PANEL_STYLE } from "./Layout";

type TitanicSummary = {
  training_count: number;
  test_count: number;
  survivor_count: number;
  survival_rate: number;
};

type TitanicPageProps = {
  onBackToChat: () => void;
};

const INITIAL_SUMMARY: TitanicSummary = {
  training_count: 0,
  test_count: 0,
  survivor_count: 0,
  survival_rate: 0,
};

/** 타이타닉 버튼 클릭 시 표시되는 타이타닉 요약 페이지 */
export function TitanicPage({ onBackToChat }: TitanicPageProps) {
  const [summary, setSummary] = useState<TitanicSummary>(INITIAL_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSummary() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("http://127.0.0.1:8080/titanic", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("요청 실패");

        const data: TitanicSummary = await response.json();
        setSummary(data);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("백엔드(/titanic)에 연결할 수 없습니다.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadSummary();
    return () => controller.abort();
  }, [reloadKey]);

  const metrics = [
    { label: "학습 데이터 수", value: `${summary.training_count}명` },
    { label: "테스트 데이터 수", value: `${summary.test_count}명` },
    { label: "생존자 수", value: `${summary.survivor_count}명` },
    { label: "생존율", value: `${summary.survival_rate}%` },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <section
        aria-label="타이타닉 페이지 배너"
        style={{
          ...PANEL_STYLE,
          position: "relative",
          height: 190,
        }}
      >
        <img
          src={titanicHero}
          alt="타이타닉 선박 야경"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 30%",
            display: "block",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(15, 23, 42, 0.88) 0%, rgba(15, 23, 42, 0.35) 60%, rgba(15, 23, 42, 0.1) 100%)",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 16,
            padding: "18px 24px",
            color: "#ffffff",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: "1.4rem" }}>타이타닉 데이터 요약</h1>
            <p style={{ margin: "6px 0 0", color: "#e2e8f0", fontSize: "0.95rem" }}>
              백엔드 `/titanic` API에서 받아온 승객 및 생존 지표입니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToChat}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: "1px solid rgba(255, 255, 255, 0.45)",
              background: "rgba(15, 23, 42, 0.72)",
              color: "#ffffff",
              font: "inherit",
              fontSize: "0.9rem",
              cursor: "pointer",
            }}
          >
            내비서 대화로 돌아가기
          </button>
        </div>
      </section>

      <section aria-label="타이타닉 지표" style={{ ...PANEL_STYLE, padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: "1.05rem", color: "var(--tone-800)" }}>데이터 현황</h2>
          <button
            type="button"
            onClick={() => setReloadKey((previous) => previous + 1)}
            disabled={loading}
            style={{
              padding: "6px 12px",
              border: "1px solid var(--tone-300)",
              borderRadius: 8,
              background: "var(--tone-50)",
              color: "var(--tone-900)",
              font: "inherit",
              fontSize: "0.88rem",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "불러오는 중..." : "새로고침"}
          </button>
        </div>

        {error && (
          <p role="alert" style={{ margin: "0 0 16px", padding: "10px 12px", borderRadius: 8, background: "#fef2f2", color: "#b91c1c", fontSize: "0.9rem" }}>
            {error}
          </p>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: 12,
          }}
        >
          {metrics.map((metric) => (
            <div
              key={metric.label}
              style={{
                padding: 16,
                border: "1px solid var(--tone-200)",
                borderRadius: 10,
                background: "var(--tone-50)",
              }}
            >
              <div style={{ fontSize: "0.85rem", color: "var(--tone-500)", marginBottom: 6 }}>
                {metric.label}
              </div>
              <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "var(--tone-900)" }}>
                {metric.value}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
