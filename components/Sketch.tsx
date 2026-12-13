import type { GalleryItem } from "@/lib/content";

/** Placeholder hand-drawn designs from the mockup. Swap for real photos via `image` in lib/content.ts. */
export default function Sketch({ kind, id }: { kind: NonNullable<GalleryItem["sketch"]>; id: string }) {
  const a = `url(#${id}-a)`;
  const b = `url(#${id}-b)`;
  const defs = (
    <defs>
      <radialGradient id={`${id}-a`} cx="40%" cy="35%" r="75%">
        <stop offset="0" stopColor="#bdbdbd" />
        <stop offset=".6" stopColor="#5a5a5a" />
        <stop offset="1" stopColor="#1a1a1a" />
      </radialGradient>
      <radialGradient id={`${id}-b`} cx="45%" cy="40%" r="70%">
        <stop offset="0" stopColor="#e6e6e6" />
        <stop offset="1" stopColor="#7a7a7a" />
      </radialGradient>
    </defs>
  );
  const g = { fill: "none", stroke: "#111", strokeWidth: 3.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const thin = { ...g, strokeWidth: 2.4 };

  let body: React.ReactNode = null;
  switch (kind) {
    case "rose":
      body = (
        <g {...g}>
          <path d="M100 150 C 98 170 92 182 84 192" />
          <path d="M97 168 C 80 160 66 166 60 176 C 76 180 88 176 97 168Z" fill="#1a1a1a" />
          <path d="M95 158 C 112 150 128 154 136 164 C 120 170 106 168 95 158Z" fill="#1a1a1a" />
          <path d="M100 150 C 62 150 46 118 56 90 C 62 72 80 62 100 62 C 120 62 138 72 144 90 C 154 118 138 150 100 150Z" fill={a} />
          <path d="M70 92 C 72 74 88 68 100 72 C 114 68 130 76 130 94 C 130 112 116 124 100 124 C 84 124 70 112 70 92Z" fill={b} />
          <path d="M84 96 C 84 84 96 80 104 84 C 114 86 118 98 112 106 C 106 114 92 112 88 104" />
          <path d="M96 98 C 98 92 106 94 104 100" />
          <path d="M58 104 C 70 126 84 136 100 136 C 118 136 132 126 142 104" />
          <path d="M62 84 C 70 96 78 98 84 96" />
          <path d="M138 84 C 130 96 122 98 112 106" />
        </g>
      );
      break;
    case "dagger":
      body = (
        <g {...g}>
          <path d="M100 168 C 60 140 34 112 34 82 C 34 60 50 46 68 46 C 84 46 94 56 100 68 C 106 56 116 46 132 46 C 150 46 166 60 166 82 C 166 112 140 140 100 168Z" fill={a} />
          <path d="M52 72 C 54 62 62 56 70 56" />
          <path d="M142 22 L 150 30 L 72 146 L 60 152 L 64 138 Z" fill="#f2f2f2" />
          <path d="M146 26 L 68 142" />
          <path d="M132 22 L 160 42" strokeWidth="5" />
          <path d="M148 30 L 162 12 L 172 18 L 158 38" fill="#1a1a1a" />
          <circle cx="171" cy="10" r="5" fill="#1a1a1a" />
          <path d="M58 154 C 50 160 50 170 56 176 C 60 168 58 160 58 154Z" fill={a} />
        </g>
      );
      break;
    case "swallow":
      body = (
        <g {...thin}>
          <path d="M58 112 C 74 100 92 98 108 100 C 124 102 136 96 146 86 C 150 82 158 82 160 86 C 156 88 154 92 154 96 C 150 108 138 118 120 122 C 104 126 84 124 58 112Z" />
          <path d="M156 85 L 172 86 L 158 92" fill="#111" />
          <circle cx="150" cy="88" r="1.8" fill="#111" />
          <path d="M104 102 C 92 76 70 52 34 36 C 52 60 64 84 72 104" />
          <path d="M98 101 C 84 82 64 66 40 56" />
          <path d="M90 100 C 78 86 62 76 46 72" />
          <path d="M120 121 C 126 138 122 156 110 172 C 108 154 104 140 96 126" />
          <path d="M60 112 C 44 118 26 132 14 152 C 32 142 46 136 62 132 C 52 144 48 156 48 168 C 60 150 72 136 86 124" />
          <path d="M124 112 C 132 112 140 108 146 102" stroke={a} />
        </g>
      );
      break;
    case "serpent": {
      const d = "M150 46 C 168 40 176 58 164 68 C 150 80 122 70 100 74 C 66 80 52 102 62 122 C 72 142 110 144 134 132 C 158 120 162 98 146 92 C 128 86 108 104 96 116 C 80 132 52 150 36 176";
      body = (
        <g {...g}>
          <path d={d} strokeWidth="13" />
          <path d={d} strokeWidth="4" stroke="#f7f4ef" strokeDasharray="2 9" />
          <path d="M140 40 C 148 30 166 30 172 40 C 176 48 168 56 158 56 C 150 56 142 50 140 40Z" fill="#111" />
          <circle cx="162" cy="42" r="2.6" fill={a} stroke="none" />
          <path d="M140 44 L 124 40 M 124 40 L 116 34 M 124 40 L 116 46" stroke={a} strokeWidth="2.4" />
        </g>
      );
      break;
    }
    case "moon":
      body = (
        <g {...thin}>
          <path d="M118 30 C 76 34 48 66 48 104 C 48 144 80 172 120 172 C 136 172 150 166 160 158 C 116 160 86 132 86 98 C 86 66 106 40 118 30Z" />
          <path d="M76 92 C 80 88 86 88 90 92" />
          <path d="M78 102 C 82 98 86 98 88 100" />
          <path d="M70 126 C 76 132 86 132 92 128" />
          <path d="M140 62 L 144 74 L 156 78 L 144 82 L 140 94 L 136 82 L 124 78 L 136 74Z" fill={a} />
          <path d="M156 112 L 158 118 L 164 120 L 158 122 L 156 128 L 154 122 L 148 120 L 154 118Z" fill="#111" />
          <circle cx="126" cy="122" r="2" fill="#111" />
          <circle cx="168" cy="50" r="2" fill="#111" />
          <circle cx="110" cy="150" r="1.6" fill="#111" />
          <path d="M30 160 L 170 160" strokeDasharray="1 8" />
        </g>
      );
      break;
    case "banner":
      body = (
        <>
          <g {...g}>
            <path d="M18 112 L 40 106 L 34 122 L 44 136 L 20 140 Z" fill={a} />
            <path d="M182 112 L 160 106 L 166 122 L 156 136 L 180 140 Z" fill={a} />
            <path d="M36 92 C 80 80 120 80 164 92 L 164 128 C 120 116 80 116 36 128 Z" fill="#fff" />
            <path d="M36 128 L 44 136 M 164 128 L 156 136" />
            <path d="M100 24 L 106 50 L 100 76 L 94 50 Z" fill="#111" />
            <path d="M76 50 L 124 50" />
            <path d="M70 160 C 84 170 116 170 130 160" />
            <circle cx="100" cy="176" r="3" fill={a} />
          </g>
          <text x="100" y="114" textAnchor="middle" className="blackletter" fontWeight="700" fontSize="34" fill="#111">Familia</text>
        </>
      );
      break;
  }

  return (
    <svg viewBox="0 0 200 200" role="img" aria-hidden="true">
      {defs}
      {body}
    </svg>
  );
}
