import { useEffect, useRef, useState } from "react";
import { Building2, Laptop } from "lucide-react";
import { Button } from "@/components/ui/button";

type Facing = "front" | "back" | "left" | "right";
type Point = { x: number; y: number };
type WalkStep = Point & { facing: Facing; ms: number };
type Room = Point & { name: string; floor: string; seats: Point[]; doorSide: "left" | "right" };

const FRONT = [
  "....oooooo....",
  "..oohhhhhhoo..",
  ".ohhHHHhhhhho.",
  ".ohhhhhhhhhho.",
  "tohhhhhhhhhhot",
  "tohsshsshsshot",
  "tosggssssggsot",
  ".ossossssosso.",
  "..osssssssso..",
  "...oyyssyyo...",
  "..oyyyyyyyyo..",
  ".osyyyyyyyyso.",
  ".osyYYYYYYyso.",
  "..oyyyyyyyyo..",
  "...oppppppo...",
  "...oppooppo...",
  "...oppooppo...",
  "...owwoowwo...",
];

const BACK = [
  "....oooooo....",
  "..oohhhhhhoo..",
  ".ohhHHHhhhhho.",
  ".ohhhhhhhhhho.",
  "tohhhhhhhhhhot",
  "tohhhhhhhhhhot",
  "tohhhhhhhhhhot",
  ".ohhhhhhhhhho.",
  "..ohhhhhhhho..",
  "...oYYYYYYo...",
  "..oyyYYYYyyo..",
  ".osyyyyyyyyso.",
  ".osyyyyyyyyso.",
  "..oyyyyyyyyo..",
  "...oppppppo...",
  "...oppooppo...",
  "...oppooppo...",
  "...owwoowwo...",
];

const SIDE = [
  "....oooooo....",
  "..oohhhhhhoo..",
  ".ohhHHHhhhhho.",
  ".ohhhhhhhhhho.",
  ".ohhhhhtthhho.",
  ".osshhhtthhho.",
  ".ogogshtthhho.",
  ".osssssshhho..",
  "..ossssshho...",
  "....oyyyyo....",
  "...oyyyyyyo...",
  "...oyyssyyo...",
  "...oyyyyyyo...",
  "...oYYYYYYo...",
  "....oppppo....",
  "....oppppo....",
  "....oppppo....",
  "...owwwwwo....",
];

const PIXEL_COLORS: Record<string, string> = {
  o: "#2b1d22",
  h: "#4b3329",
  H: "#7a5643",
  s: "#f6c79c",
  g: "#2f6f8f",
  t: "#24b3a2",
  y: "#e9a23b",
  Y: "#c97f27",
  p: "#4d5b7d",
  w: "#f4f1ea",
};

const PIXEL = 3;

const ROOMS: Room[] = [
  {
    name: "프론트엔드 작업실",
    floor: "#c9dfb4",
    x: 34,
    y: 22,
    doorSide: "right",
    seats: [{ x: 118, y: 124 }, { x: 264, y: 124 }, { x: 118, y: 234 }, { x: 264, y: 234 }],
  },
  {
    name: "백엔드 작업실",
    floor: "#bcdcee",
    x: 846,
    y: 22,
    doorSide: "left",
    seats: [{ x: 118, y: 124 }, { x: 264, y: 124 }, { x: 118, y: 234 }, { x: 264, y: 234 }],
  },
  {
    name: "데이터 작업실",
    floor: "#f6d49c",
    x: 34,
    y: 302,
    doorSide: "right",
    seats: [{ x: 90, y: 124 }, { x: 204, y: 124 }, { x: 318, y: 124 }, { x: 118, y: 234 }, { x: 264, y: 234 }],
  },
  {
    name: "테스트 작업실",
    floor: "#d9c8ee",
    x: 846,
    y: 302,
    doorSide: "left",
    seats: [{ x: 118, y: 124 }, { x: 264, y: 124 }, { x: 118, y: 234 }, { x: 264, y: 234 }],
  },
];

const TOTAL_SEATS = ROOMS.reduce((sum, room) => sum + room.seats.length, 1);

const DOOR: Point = { x: 636, y: 704 };

/** 출입문 → 로비 → 왼쪽 복도 → 개발자 작업석. 좌표는 캐릭터 발 위치 */
const WALK_STEPS: WalkStep[] = [
  { x: 636, y: 616, facing: "back", ms: 700 },
  { x: 450, y: 616, facing: "left", ms: 1000 },
  { x: 450, y: 232, facing: "back", ms: 1700 },
  { x: 534, y: 232, facing: "right", ms: 500 },
  { x: 534, y: 126, facing: "back", ms: 600 },
  { x: 652, y: 126, facing: "right", ms: 700 },
];

function PixelDeveloper({ facing }: { facing: Facing }) {
  const rows = facing === "front" ? FRONT : facing === "back" ? BACK : SIDE;
  return (
    <g transform={facing === "right" ? "scale(-1 1)" : undefined} shapeRendering="crispEdges">
      {rows.flatMap((row, y) =>
        [...row].map((code, x) =>
          code === "." ? null : (
            <rect
              key={`${x}-${y}`}
              x={(x - 7) * PIXEL}
              y={(y - rows.length) * PIXEL}
              width={PIXEL}
              height={PIXEL}
              fill={PIXEL_COLORS[code]}
            />
          ),
        ),
      )}
    </g>
  );
}

function Sign({ x, y, width, children }: Point & { width: number; children: string }) {
  return (
    <g>
      <rect x={x - width / 2} y={y} width={width} height="31" rx="3" fill="#2f4034" stroke="#7a5038" strokeWidth="2.5" />
      <text x={x} y={y + 21} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff3d6">
        {children}
      </text>
    </g>
  );
}

function NameTag({ x, y, active = false, children }: Point & { active?: boolean; children: string }) {
  return (
    <g>
      <rect
        x={x - 33}
        y={y}
        width="66"
        height="22"
        rx="5"
        fill={active ? "#e3fbf1" : "#fffaf0"}
        stroke={active ? "#17806b" : "#d9c6a5"}
        strokeWidth={active ? 2 : 1}
      />
      <circle cx={x - 22} cy={y + 11} r="4" fill={active ? "#10a57c" : "#9a9ca5"} />
      <text x={x + 6} y={y + 15.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#3b2c2c">
        {children}
      </text>
    </g>
  );
}

function Plant({ x, y }: Point) {
  return (
    <g transform={`translate(${x} ${y})`} shapeRendering="crispEdges">
      <path d="M-6 -46h12v8h12v12h-9v8H-9v-8h-9v-12h12z" fill="#3f7a35" />
      <path d="M-3 -43h6v11h9v4H3v8h-6v-14h-9v-4h9z" fill="#76b04c" />
      <path d="M-12 -18h24v6h-3V0H-9v-12h-3z" fill="#7a5038" />
      <path d="M-9 -15H9v3H6v9H-6v-9h-3z" fill="#fbe0b5" />
    </g>
  );
}

function Bookshelf({ x, y }: Point) {
  return (
    <g transform={`translate(${x} ${y})`} shapeRendering="crispEdges">
      <rect width="36" height="69" fill="#6b4433" />
      {[4, 26, 48].map((top) => (
        <g key={top}>
          <rect x="4" y={top} width="28" height="17" fill="#3c2a2c" />
          <rect x="5" y={top + 3} width="6" height="14" fill="#e9a23b" />
          <rect x="12" y={top + 1} width="5" height="16" fill="#4f9bb5" />
          <rect x="18" y={top + 4} width="6" height="13" fill="#f3d9a4" />
          <rect x="25" y={top + 2} width="5" height="15" fill="#c9604f" />
        </g>
      ))}
    </g>
  );
}

function WindowPane({ x, y }: Point) {
  return (
    <g transform={`translate(${x} ${y})`} shapeRendering="crispEdges">
      <rect width="72" height="26" fill="#fff3d6" />
      <rect x="2" y="2" width="32" height="20" fill="#7cc9dc" />
      <rect x="38" y="2" width="32" height="20" fill="#7cc9dc" />
      <path d="M8 22 20 2h7L15 22zM44 22 56 2h7L51 22z" fill="#c5ecf2" />
    </g>
  );
}

function Chair({ x, y }: Point) {
  return (
    <g shapeRendering="crispEdges">
      <rect x={x} y={y - 32} width="32" height="32" fill="#5b4a58" />
      <rect x={x + 3} y={y - 29} width="26" height="24" fill="#7d6a79" />
    </g>
  );
}

/** x, y는 책상 상판의 중앙 위쪽 */
function Desk({ x, y, active = false }: Point & { active?: boolean }) {
  return (
    <g transform={`translate(${x - 52} ${y})`} shapeRendering="crispEdges">
      <rect x="4" y="30" width="12" height="10" fill="#6b4433" />
      <rect x="88" y="30" width="12" height="10" fill="#6b4433" />
      <rect width="104" height="33" fill="#7a5038" />
      <rect x="2" y="2" width="100" height="20" fill="#f7bd75" />
      <rect x="2" y="22" width="100" height="8" fill="#c98549" />
      <rect x="84" y="6" width="12" height="12" fill="#fff3d6" />
      <rect x="22" y="6" width="8" height="10" fill="#2c3b4d" />
      <rect x="15" y="14" width="22" height="4" fill="#2c3b4d" />
      <rect x="10" y="-18" width="33" height="26" fill="#2c3b4d" />
      <rect x="13" y="-15" width="27" height="19" fill={active ? "#174a5e" : "#4a5a68"} />
      {active && (
        <g className="motion-safe:animate-pulse">
          <rect x="16" y="-12" width="14" height="2" fill="#7be3d0" />
          <rect x="19" y="-7" width="17" height="2" fill="#f5c76a" />
          <rect x="16" y="-2" width="11" height="2" fill="#7be3d0" />
        </g>
      )}
    </g>
  );
}

function ProjectRoom({ room }: { room: Room }) {
  const doorX = room.doorSide === "right" ? 384 : 0;
  const shelfX = room.doorSide === "right" ? 8 : 350;
  const plantX = room.doorSide === "right" ? 28 : 364;
  return (
    <g transform={`translate(${room.x} ${room.y})`}>
      <rect width="393" height="266" fill="#a9714f" />
      <rect width="393" height="257" fill="#fff0cc" />
      <rect x="8" y="8" width="377" height="241" fill={room.floor} />
      <rect x="8" y="8" width="377" height="241" fill="url(#workshop-tile)" />
      <rect x="8" y="8" width="377" height="14" fill="#000" opacity="0.12" />
      <rect x={doorX} y="112" width="9" height="58" fill="#efbd80" />
      <WindowPane x={42} y={0} />
      <WindowPane x={282} y={0} />
      <Plant x={plantX} y={80} />
      <Bookshelf x={shelfX} y={135} />
      <Sign x={196} y={20} width={150}>{room.name}</Sign>
      {room.seats.map((seat) => (
        <g key={`${seat.x}-${seat.y}`}>
          <Chair x={seat.x} y={seat.y - 24} />
          <Desk x={seat.x} y={seat.y - 38} />
          <NameTag x={seat.x + 15} y={seat.y - 7}>빈 자리</NameTag>
        </g>
      ))}
    </g>
  );
}

function Sofa({ x, y }: Point) {
  return (
    <g transform={`translate(${x} ${y})`} shapeRendering="crispEdges">
      <rect width="116" height="42" fill="#2d4a5c" />
      <rect x="4" y="4" width="108" height="16" fill="#6f9cab" />
      <rect x="12" y="18" width="45" height="14" fill="#5b8797" />
      <rect x="59" y="18" width="45" height="14" fill="#5b8797" />
      <rect x="16" y="8" width="14" height="14" fill="#f7d39a" />
      <rect x="86" y="8" width="14" height="14" fill="#f7d39a" />
    </g>
  );
}

function MeetingArea() {
  return (
    <g>
      <rect x="474" y="240" width="326" height="304" rx="24" fill="#b295ba" stroke="#6d4a6e" strokeWidth="3" />
      <rect x="480" y="246" width="314" height="292" rx="19" fill="none" stroke="#f7d9a0" strokeWidth="3" />
      <rect x="494" y="260" width="286" height="264" rx="14" fill="#a47fab" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
        const radians = (angle * Math.PI) / 180;
        return (
          <rect
            key={angle}
            x={637 + Math.cos(radians) * 108 - 21}
            y={412 + Math.sin(radians) * 86 - 20}
            width="42"
            height="40"
            rx="7"
            fill="#54365c"
            stroke="#7d5386"
            strokeWidth="5"
          />
        );
      })}
      <ellipse cx="637" cy="418" rx="98" ry="78" fill="#8a5a3c" />
      <ellipse cx="637" cy="410" rx="97" ry="77" fill="#ffe3b3" stroke="#a9714f" strokeWidth="4" />
      <Plant x={637} y={432} />
      <Sign x={637} y={254} width={104}>중앙 회의실</Sign>
    </g>
  );
}

type WorkshopPageProps = {
  onBack: () => void;
};

export function WorkshopPage({ onBack }: WorkshopPageProps) {
  // -1: 출입문 앞, 0 이상: 해당 구간 이동 중, WALK_STEPS.length: 착석
  const [step, setStep] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? WALK_STEPS.length : -1,
  );
  const seated = step >= WALK_STEPS.length;
  const mapRef = useRef<HTMLElement>(null);

  // 좁은 화면에서는 출입문과 개발자 작업석이 있는 가운데부터 보여준다
  useEffect(() => {
    const map = mapRef.current;
    if (map) {
      map.scrollLeft = (map.scrollWidth - map.clientWidth) / 2;
    }
  }, []);

  useEffect(() => {
    if (seated) {
      return;
    }
    const delay = step < 0 ? 400 : WALK_STEPS[step].ms;
    const timer = window.setTimeout(() => setStep(step + 1), delay);
    return () => window.clearTimeout(timer);
  }, [step, seated]);

  const current = step < 0 ? null : WALK_STEPS[Math.min(step, WALK_STEPS.length - 1)];
  const position = current ?? DOOR;
  const facing: Facing = seated ? "front" : (current?.facing ?? "back");
  const walking = !seated && step >= 0;

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Laptop className="size-6 text-teal-700" aria-hidden="true" />
          <h1 className="text-[22px] font-bold tracking-tight text-slate-900">작업장</h1>
          <span role="status" className="rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800">
            {seated ? `작업 중 1 / ${TOTAL_SEATS}` : "개발자 입장 중"}
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="cursor-pointer border-slate-300 bg-white text-slate-800 hover:bg-slate-100 hover:text-slate-900"
        >
          <Building2 aria-hidden="true" />
          사무실로 이동
        </Button>
      </div>

      <section ref={mapRef} aria-label="작업장 평면도" className="overflow-x-auto">
        <svg
          viewBox="0 0 1272 718"
          role="img"
          aria-label="개발자 작업석, 작업실 4곳, 중앙 회의실, 공용 로비가 있는 픽셀아트 작업장"
          className="block w-full min-w-[820px] select-none"
        >
          <defs>
            <pattern id="workshop-wood" width="120" height="36" patternUnits="userSpaceOnUse">
              <rect width="120" height="36" fill="#efbd80" />
              <path d="M0 17.5h120M0 35.5h120M30 0v18M90 18v18" stroke="#dda263" strokeWidth="1.5" />
              <path d="M48 9h34M8 27h28" stroke="#f8d09b" strokeWidth="2" />
            </pattern>
            <pattern id="workshop-tile" width="27" height="27" patternUnits="userSpaceOnUse">
              <path d="M0 .5h27M.5 0v27" stroke="#fff" strokeOpacity="0.35" />
            </pattern>
          </defs>

          <rect width="1272" height="718" rx="12" fill="#8a5a45" />
          <rect x="4" y="4" width="1264" height="702" rx="10" fill="#ffe6b8" />
          <rect x="16" y="16" width="1240" height="678" fill="url(#workshop-wood)" />

          {ROOMS.map((room) => (
            <ProjectRoom key={room.name} room={room} />
          ))}

          {/* 개발자 작업석: 아래쪽 벽 왼편이 출입구 */}
          <rect x="468" y="20" width="338" height="172" fill="#8a5a45" />
          <rect x="468" y="20" width="338" height="164" fill="#fff0cc" />
          <rect x="476" y="28" width="322" height="148" fill="#7ba898" />
          <rect x="528" y="28" width="218" height="38" fill="#1f5a4f" />
          <rect x="504" y="176" width="60" height="16" fill="#efbd80" />
          <Bookshelf x={478} y={26} />
          <Bookshelf x={760} y={26} />
          <Plant x={770} y={166} />
          <Sign x={637} y={31} width={124}>개발자 작업석</Sign>

          <MeetingArea />

          <Plant x={58} y={656} />
          <Sofa x={107} y={619} />
          <Plant x={267} y={656} />
          <Plant x={1003} y={656} />
          <Sofa x={1050} y={619} />
          <Plant x={1210} y={656} />
          <Sign x={756} y={622} width={92}>공용 로비</Sign>

          <rect x="562" y="692" width="150" height="26" fill="#5f4540" />
          <rect x="572" y="692" width="130" height="16" fill="#b98a60" />

          <Chair x={636} y={116} />
          <g
            style={{
              transform: `translate(${position.x}px, ${position.y}px)`,
              transition: walking ? `transform ${current?.ms ?? 0}ms linear` : undefined,
            }}
          >
            <g className={walking ? "workshop-walk" : undefined}>
              <PixelDeveloper facing={facing} />
            </g>
            {!seated && <NameTag x={0} y={-80} active>개발자</NameTag>}
          </g>
          <Desk x={637} y={114} active={seated} />
          {seated && <NameTag x={652} y={146} active>개발자</NameTag>}
        </svg>
      </section>

      <div className="mt-3 flex gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#10a57c]" aria-hidden="true" />
          작업 중
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#9a9ca5]" aria-hidden="true" />
          빈 자리
        </span>
      </div>
    </>
  );
}
