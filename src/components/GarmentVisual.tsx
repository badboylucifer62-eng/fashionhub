import React from 'react';
import type { GarmentSilhouette } from '../types/store';

interface GarmentVisualProps {
  silhouette: GarmentSilhouette;
  colorHex: string;
  accentHex: string;
  viewMode?: 'front' | 'detail' | 'fabric';
  className?: string;
}

function adjustShade(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export const GarmentVisual: React.FC<GarmentVisualProps> = ({
  silhouette,
  colorHex,
  accentHex,
  viewMode = 'front',
  className = '',
}) => {
  const darkShade = adjustShade(colorHex, -26);
  const lightShade = adjustShade(colorHex, 18);
  const stitchStroke = adjustShade(colorHex, 38);
  const uid = React.useId().replace(/:/g, '');

  if (viewMode === 'fabric') {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center overflow-hidden ${className}`}
        style={{ backgroundColor: colorHex }}
      >
        <svg className="w-full h-full opacity-35" viewBox="0 0 200 200" preserveAspectRatio="none">
          <defs>
            <pattern id={`weave-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M 0 4 L 8 4 M 4 0 L 4 8" stroke={stitchStroke} strokeWidth="0.8" />
              <rect x="0" y="0" width="4" height="4" fill={darkShade} fillOpacity="0.25" />
            </pattern>
          </defs>
          <rect width="200" height="200" fill={`url(#weave-${uid})`} />
        </svg>
        <div className="absolute bottom-5 left-5 right-5 bg-white/90 backdrop-blur-sm px-4 py-2.5 border border-neutral-200/80">
          <p className="text-[11px] font-medium text-neutral-700 tracking-wide">
            Macro Textile Weave &middot; Natural Finish
          </p>
        </div>
      </div>
    );
  }

  const scaleTransform = viewMode === 'detail' ? 'scale(1.38) translateY(-10px)' : 'scale(1)';

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden bg-[#F4F4F2] ${className}`}
    >
      <div
        className="w-full h-full flex items-center justify-center transition-transform duration-300 ease-out"
        style={{ transform: scaleTransform }}
      >
        <svg
          viewBox="0 0 240 280"
          className="w-[78%] h-[78%] drop-shadow-[0_14px_20px_rgba(17,17,17,0.12)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`grad-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={lightShade} />
              <stop offset="55%" stopColor={colorHex} />
              <stop offset="100%" stopColor={darkShade} />
            </linearGradient>
          </defs>

          {(silhouette === 'tee' || silhouette === 'top') && (
            <g>
              <path
                d="M72 46 C96 58 144 58 168 46 L206 78 L188 112 L166 96 L166 232 L74 232 L74 96 L52 112 L34 78 Z"
                fill={`url(#grad-${uid})`}
                stroke={darkShade}
                strokeWidth="1.4"
              />
              <path
                d="M90 47 C106 66 134 66 150 47"
                fill="none"
                stroke={stitchStroke}
                strokeWidth="2.5"
              />
              <path
                d="M74 224 L166 224"
                fill="none"
                stroke={stitchStroke}
                strokeWidth="1"
                strokeDasharray="3 2"
              />
              {silhouette === 'top' && (
                <path
                  d="M120 58 L120 120"
                  stroke={accentHex}
                  strokeWidth="1.5"
                />
              )}
            </g>
          )}

          {silhouette === 'shirt' && (
            <g>
              <path
                d="M84 40 L156 40 L204 72 L192 172 L168 170 L168 110 L166 236 L74 236 L72 110 L48 170 L24 172 L36 72 Z"
                fill={`url(#grad-${uid})`}
                stroke={darkShade}
                strokeWidth="1.4"
              />
              <path d="M84 40 L106 66 L120 50 L134 66 L156 40" fill={lightShade} stroke={darkShade} strokeWidth="1.2" />
              <line x1="120" y1="50" x2="120" y2="236" stroke={darkShade} strokeWidth="1" opacity="0.6" />
              {[78, 106, 134, 162, 190].map((y) => (
                <circle key={y} cx="120" cy={y} r="2" fill={accentHex} />
              ))}
              <rect x="132" y="96" width="22" height="26" rx="1" fill="none" stroke={darkShade} strokeWidth="1" opacity="0.55" />
            </g>
          )}

          {silhouette === 'jacket' && (
            <g>
              <path
                d="M80 38 L160 38 L206 72 L198 186 L174 186 L168 106 L168 238 L72 238 L72 106 L66 186 L42 186 L34 72 Z"
                fill={`url(#grad-${uid})`}
                stroke={darkShade}
                strokeWidth="1.5"
              />
              <path d="M84 38 L108 112 L120 100 L96 42 Z" fill={darkShade} opacity="0.7" />
              <path d="M156 38 L132 112 L120 100 L144 42 Z" fill={darkShade} opacity="0.7" />
              <line x1="120" y1="102" x2="120" y2="238" stroke={darkShade} strokeWidth="1.3" />
              {[124, 156, 188].map((y) => (
                <circle key={y} cx="115" cy={y} r="2.8" fill={accentHex} />
              ))}
              <rect x="78" y="168" width="26" height="5" fill={darkShade} opacity="0.6" />
              <rect x="136" y="168" width="26" height="5" fill={darkShade} opacity="0.6" />
            </g>
          )}

          {(silhouette === 'jeans' || silhouette === 'trousers') && (
            <g>
              <path
                d="M72 38 L168 38 L176 244 L132 244 L120 112 L108 244 L64 244 Z"
                fill={`url(#grad-${uid})`}
                stroke={darkShade}
                strokeWidth="1.5"
              />
              <rect x="72" y="38" width="96" height="14" fill={darkShade} opacity="0.55" />
              <circle cx="120" cy="45" r="2.5" fill={accentHex} />
              <line x1="120" y1="52" x2="120" y2="92" stroke={stitchStroke} strokeWidth="1.2" />
              {silhouette === 'trousers' ? (
                <>
                  <line x1="94" y1="54" x2="88" y2="238" stroke={darkShade} strokeWidth="1.1" opacity="0.5" />
                  <line x1="146" y1="54" x2="152" y2="238" stroke={darkShade} strokeWidth="1.1" opacity="0.5" />
                </>
              ) : (
                <>
                  <path d="M74 66 Q88 76 92 52" fill="none" stroke={stitchStroke} strokeWidth="1.2" />
                  <path d="M166 66 Q152 76 148 52" fill="none" stroke={stitchStroke} strokeWidth="1.2" />
                </>
              )}
            </g>
          )}

          {silhouette === 'dress' && (
            <g>
              <path
                d="M88 38 L104 38 L108 66 Q120 74 132 66 L136 38 L152 38 L160 96 L192 238 Q120 250 48 238 L80 96 Z"
                fill={`url(#grad-${uid})`}
                stroke={darkShade}
                strokeWidth="1.4"
              />
              <path d="M84 106 Q120 118 156 106" fill="none" stroke={accentHex} strokeWidth="1.8" />
              <path d="M108 114 L92 238 M132 114 L150 238" stroke={darkShade} strokeWidth="1" opacity="0.35" />
            </g>
          )}

          {silhouette === 'saree' && (
            <g>
              <path
                d="M66 42 L152 42 L178 236 L58 236 Z"
                fill={`url(#grad-${uid})`}
                stroke={darkShade}
                strokeWidth="1.4"
              />
              <path
                d="M66 42 L170 156 L178 236 L142 236 L66 86 Z"
                fill={accentHex}
                opacity="0.88"
              />
              <line x1="58" y1="224" x2="178" y2="224" stroke={accentHex} strokeWidth="8" />
              <path d="M98 114 L92 230 M112 128 L108 230 M126 144 L124 230" stroke={darkShade} strokeWidth="1" opacity="0.4" />
            </g>
          )}

          {silhouette === 'kurti' && (
            <g>
              <path
                d="M84 40 L156 40 L198 76 L186 146 L166 140 L176 236 L64 236 L74 140 L54 146 L42 76 Z"
                fill={`url(#grad-${uid})`}
                stroke={darkShade}
                strokeWidth="1.4"
              />
              <path d="M104 40 L120 74 L136 40" fill="none" stroke={accentHex} strokeWidth="2.2" />
              <rect x="112" y="74" width="16" height="46" rx="2" fill="none" stroke={accentHex} strokeWidth="1.3" strokeDasharray="2 2" />
            </g>
          )}

          {(silhouette === 'shoes' || silhouette === 'kids-shoes') && (
            <g>
              <path
                d="M36 168 Q44 128 84 126 L124 146 Q158 156 202 162 Q212 168 206 184 L36 184 Z"
                fill={`url(#grad-${uid})`}
                stroke={darkShade}
                strokeWidth="1.5"
              />
              <rect x="34" y="182" width="174" height="14" rx="4" fill={silhouette === 'kids-shoes' ? '#E4E2DC' : '#261D19'} />
              <path d="M88 130 L126 148" stroke={accentHex} strokeWidth="2.2" strokeLinecap="round" />
            </g>
          )}

          {silhouette === 'heels' && (
            <g>
              <path
                d="M46 132 L78 132 L92 168 Q128 184 196 178 Q206 184 198 194 L126 196 L84 166 L68 204 L52 204 Z"
                fill={`url(#grad-${uid})`}
                stroke={darkShade}
                strokeWidth="1.4"
              />
              <path d="M82 134 L122 146" stroke={accentHex} strokeWidth="3" strokeLinecap="round" />
            </g>
          )}

          {silhouette === 'bag' && (
            <g>
              <path d="M88 94 C88 58 152 58 152 94" fill="none" stroke={darkShade} strokeWidth="4" />
              <rect x="52" y="94" width="136" height="106" rx="8" fill={`url(#grad-${uid})`} stroke={darkShade} strokeWidth="1.5" />
              <path d="M52 104 L120 150 L188 104" fill={lightShade} opacity="0.45" stroke={darkShade} strokeWidth="1.2" />
              <rect x="112" y="144" width="16" height="10" rx="2" fill={accentHex} />
            </g>
          )}

          {silhouette === 'watch' && (
            <g>
              <rect x="100" y="34" width="40" height="212" rx="6" fill={colorHex} stroke={darkShade} strokeWidth="1.4" />
              <circle cx="120" cy="140" r="46" fill="#D5D7DB" stroke="#8C9096" strokeWidth="3" />
              <circle cx="120" cy="140" r="38" fill={accentHex} />
              <line x1="120" y1="140" x2="120" y2="114" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="120" y1="140" x2="140" y2="146" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}

          {silhouette === 'sunglasses' && (
            <g>
              <rect x="34" y="114" width="74" height="54" rx="16" fill={accentHex} stroke={colorHex} strokeWidth="6" />
              <rect x="132" y="114" width="74" height="54" rx="16" fill={accentHex} stroke={colorHex} strokeWidth="6" />
              <path d="M108 132 Q120 124 132 132" fill="none" stroke={colorHex} strokeWidth="5" />
            </g>
          )}

          {silhouette === 'kids-boys' && (
            <g>
              <path
                d="M78 44 L162 44 L196 72 L182 106 L162 94 L162 152 L78 152 L78 94 L58 106 L44 72 Z"
                fill={`url(#grad-${uid})`}
                stroke={darkShade}
                strokeWidth="1.4"
              />
              {[68, 88, 108, 128].map((y) => (
                <line key={y} x1="78" y1={y} x2="162" y2={y} stroke={accentHex} strokeWidth="4" />
              ))}
              <path
                d="M80 158 L160 158 L164 238 L128 238 L120 192 L112 238 L76 238 Z"
                fill={accentHex}
                stroke={darkShade}
                strokeWidth="1.3"
              />
            </g>
          )}

          {silhouette === 'kids-girls' && (
            <g>
              <path
                d="M88 46 L104 46 L104 92 L136 92 L136 46 L152 46 L156 128 L174 236 L128 236 L120 186 L112 236 L66 236 L84 128 Z"
                fill={`url(#grad-${uid})`}
                stroke={darkShade}
                strokeWidth="1.4"
              />
              <rect x="102" y="102" width="36" height="30" rx="2" fill="none" stroke={accentHex} strokeWidth="1.5" />
              <circle cx="96" cy="96" r="3" fill={accentHex} />
              <circle cx="144" cy="96" r="3" fill={accentHex} />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
