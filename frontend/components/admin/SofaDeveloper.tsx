/** 사무실 평면도(1344x756)의 라운지 소파 위에 겹쳐 그리는, 노트북으로 코딩하는 개발자 */
export function SofaDeveloper() {
  return (
    <svg viewBox="0 0 280 460" className="block w-full overflow-visible" aria-hidden="true">
      <ellipse cx="85" cy="438" rx="75" ry="18" fill="#1e2b45" opacity="0.35" />
      <g stroke="#2b1d22" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
        {/* 다리와 신발 */}
        <path d="M52 296 L44 392 L78 398 L92 318 Z" fill="#46536f" />
        <path d="M46 386 Q14 394 12 412 Q36 424 76 410 L78 394 Z" fill="#f4f1ea" />
        <path d="M150 262 L66 296 Q54 306 60 324 L72 334 L176 316 Z" fill="#56658a" />
        <path d="M196 286 L112 324 Q98 332 98 350 L94 418 L132 424 L142 362 L208 330 Z" fill="#4d5b7d" />
        <path d="M96 412 Q62 420 60 438 Q86 450 128 436 L132 420 Z" fill="#f4f1ea" />
        {/* 후드티 */}
        <path d="M118 162 Q90 190 96 290 Q150 334 212 306 Q226 200 188 164 Z" fill="#e9a23b" />
        <path d="M176 186 Q200 230 188 310 Q208 312 212 304 Q222 204 188 166 Z" fill="#c97f27" stroke="none" />
        <path d="M112 166 Q142 200 196 166 Q180 148 148 150 Z" fill="#c97f27" />
        {/* 노트북 자판 */}
        <path d="M30 278 L104 320 L166 288 L92 246 Z" fill="#c3ccd8" />
        <path d="M58 274 L104 300 L140 282 L94 256 Z" fill="#59667c" strokeWidth="3" />
        {/* 팔과 손 */}
        <path d="M108 188 Q82 214 84 250 L104 260 Q112 236 126 220 Z" fill="#e9a23b" />
        <path className="motion-safe:animate-pulse" d="M80 246 Q70 262 84 270 Q100 270 104 256 Z" fill="#f6c79c" />
        <path d="M196 190 Q222 224 198 272 L136 296 L126 276 L170 250 Q168 216 176 196 Z" fill="#e9a23b" />
        <path d="M130 272 Q108 276 110 292 Q122 304 140 294 Z" fill="#f6c79c" />
        {/* 노트북 화면 뒷면 */}
        <path d="M16 206 L92 250 L104 320 L30 278 Z" fill="#aab5c5" />
        <circle cx="61" cy="264" r="7" fill="#eef3f8" stroke="none" />
        {/* 머리 */}
        <path d="M84 96 Q80 156 126 168 Q186 172 206 120 L200 60 L96 56 Z" fill="#f6c79c" />
        <path
          d="M82 104 Q66 40 116 22 Q168 0 206 38 Q236 72 212 134 Q204 158 184 160 Q190 130 178 104 Q168 104 164 84 Q132 92 112 72 Q104 92 82 104 Z"
          fill="#4b3329"
        />
        <path d="M112 42 Q138 24 166 32" fill="none" stroke="#7a5643" strokeWidth="8" />
        {/* 안경 */}
        <rect x="82" y="104" width="28" height="26" rx="9" fill="#e9f7fb" strokeWidth="5" />
        <rect x="122" y="106" width="32" height="27" rx="9" fill="#e9f7fb" strokeWidth="5" />
        <path d="M110 115 L122 116 M154 116 L178 112" fill="none" strokeWidth="5" />
        <path d="M97 113 L97 123 M137 115 L137 126" strokeWidth="7" />
        <path d="M106 148 Q116 154 126 149" fill="none" strokeWidth="4" />
        {/* 헤드폰 */}
        <path d="M188 100 Q206 26 140 10" fill="none" strokeWidth="18" />
        <path d="M188 100 Q206 26 140 10" fill="none" stroke="#24b3a2" strokeWidth="8" />
        <ellipse cx="188" cy="118" rx="17" ry="24" fill="#24b3a2" />
      </g>
    </svg>
  );
}
