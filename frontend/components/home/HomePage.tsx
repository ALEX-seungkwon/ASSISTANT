import { ArrowRight, MessageCircle } from "lucide-react";
import titanicHero from "@/assets/titanic-hero.jpg";
import seoulCctvCard from "@/assets/seoul-cctv-card.png";

type HomePageProps = {
  onTitanic: () => void;
  onChat: () => void;
  onSeoulCctv: () => void;
};

const CARD_CLASS =
  "group flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-card text-left transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

/** 앱을 열면 처음 표시되는 메인 페이지 */
export function HomePage({ onTitanic, onChat, onSeoulCctv }: HomePageProps) {
  return (
    <div className="flex flex-col gap-5">
      <header className="rounded-xl border bg-card p-6">
        <h1 className="text-2xl font-bold">내비서</h1>
        <p className="mt-1 text-sm text-muted-foreground">이용할 메뉴를 선택하세요.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <button type="button" onClick={onTitanic} className={CARD_CLASS}>
          <img src={titanicHero} alt="" className="h-40 w-full object-cover object-[center_30%]" />
          <CardText title="타이타닉" description="승객 데이터 요약과 생존자 예측 모델을 살펴봅니다." />
        </button>

        <button type="button" onClick={onChat} className={CARD_CLASS}>
          <span className="flex h-40 w-full items-center justify-center bg-muted">
            <MessageCircle className="size-12 text-muted-foreground" aria-hidden="true" />
          </span>
          <CardText title="대화" description="태양계 행성 위치 등 궁금한 내용을 질문합니다." />
        </button>

        <button type="button" onClick={onSeoulCctv} className={CARD_CLASS}>
          <img src={seoulCctvCard} alt="" className="h-40 w-full object-cover" />
          <span className="flex w-full flex-col gap-3 p-5">
            <span className="text-center text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">데이터 분석</span> · 실습 프로젝트
            </span>
            <span className="text-center text-lg font-bold">
              내가 서울시장이라면 CCTV 1,000대를 어디에 배분할까?
            </span>
            <span className="text-sm text-muted-foreground">
              서울시 자치구별 범죄 발생 현황과 경찰서별 검거 지표를 분석하고, Folium으로 지도에 시각화해 보세요.
            </span>
            <span className="flex flex-wrap gap-1.5">
              {["Python", "Folium", "공공데이터"].map((tag) => (
                <span key={tag} className="rounded bg-muted px-2 py-0.5 text-xs">
                  {tag}
                </span>
              ))}
            </span>
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold">
              <span className="underline underline-offset-4">프로젝트 상세보기</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}

function CardText({ title, description }: { title: string; description: string }) {
  return (
    <span className="flex w-full items-center justify-between gap-3 p-4">
      <span>
        <span className="block text-lg font-bold">{title}</span>
        <span className="mt-1 block text-sm text-muted-foreground">{description}</span>
      </span>
      <ArrowRight
        className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1"
        aria-hidden="true"
      />
    </span>
  );
}
