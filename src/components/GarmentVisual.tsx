import React from 'react';
import type { GarmentPattern, GarmentSilhouette } from '../types/store';

interface GarmentVisualProps {
  silhouette: GarmentSilhouette;
  colorHex: string;
  accentHex: string;
  pattern?: GarmentPattern;
  backdropTint?: string;
  imageUrl?: string;
  viewMode?: 'front' | 'detail' | 'fabric' | 'back';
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
  pattern = 'solid',
  backdropTint = '#F4F4F2',
  imageUrl,
  viewMode = 'front',
  className = '',
}) => {
  const darkShade = adjustShade(colorHex, -28);
  const lightShade = adjustShade(colorHex, 20);
  const stitchStroke = adjustShade(colorHex, 42);
  const uid = React.useId().replace(/:/g, '');

  if (imageUrl && imageUrl.trim().length > 0 && viewMode === 'front') {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center overflow-hidden ${className}`}
        style={{ backgroundColor: backdropTint }}
      >
        <img
          src={imageUrl}
          alt="Garment studio view"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  if (viewMode === 'fabric') {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center overflow-hidden ${className}`}
        style={{ backgroundColor: colorHex }}
      >
        <svg className="w-full h-full opacity-45" viewBox="0 0 200 200" preserveAspectRatio="none">
          <defs>
            <pattern id={`weave-${uid}`} width="12" height="12" patternUnits="userSpaceOnUse">
              <path d="M 0 6 L 12 6 M 6 0 L 6 12" stroke={stitchStroke} strokeWidth="0.9" />
              <rect x="0" y="0" width="6" height="6" fill={darkShade} fillOpacity="0.24" />
              {pattern === 'checked' || pattern === 'plaid' ? (
                <path d="M 0 0 L 12 12 M 12 0 L 0 12" stroke={accentHex} strokeWidth="0.8" opacity="0.6" />
              ) : null}
              {pattern === 'zari' ? (
                <circle cx="6" cy="6" r="1.4" fill={accentHex} opacity="0.8" />
              ) : null}
            </pattern>
          </defs>
          <rect width="200" height="200" fill={`url(#weave-${uid})`} />
        </svg>
        <div className="absolute bottom-5 left-5 right-5 bg-white/90 px-4 py-2.5 border border-neutral-200/80">
          <p className="text-[11px] font-medium text-neutral-700 tracking-wide capitalize">
            Macro Textile Weave &middot; {pattern.replace('-', ' ')} Finish
          </p>
        </div>
      </div>
    );
  }

  const fillId = pattern === 'solid' ? `grad-${uid}` : `pat-${uid}`;
  const scaleTransform =
    viewMode === 'detail'
      ? 'scale(1.38) translateY(-10px)'
      : viewMode === 'back'
      ? 'scaleX(-1)'
      : 'scale(1)';

  const renderShape = () => {
    switch (silhouette) {
      case 'tee':
      case 'oversized-tee':
      case 'top': {
        const wide = silhouette === 'oversized-tee';
        const d = wide
          ? 'M64 46 C96 60 144 60 176 46 L216 84 L196 126 L174 108 L174 236 L66 236 L66 108 L44 126 L24 84 Z'
          : 'M72 46 C96 58 144 58 168 46 L206 78 L188 112 L166 96 L166 232 L74 232 L74 96 L52 112 L34 78 Z';
        return (
          <g>
            <path d={d} fill={`url(#${fillId})`} stroke={darkShade} strokeWidth="1.4" />
            <path d="M90 47 C106 66 134 66 150 47" fill="none" stroke={stitchStroke} strokeWidth="2.5" />
            {silhouette === 'top' && (
              <path d="M120 58 L120 120" stroke={accentHex} strokeWidth="1.8" />
            )}
            {pattern === 'graphic' && (
              <g opacity="0.85">
                <rect x="94" y="96" width="52" height="58" rx="2" fill="none" stroke={accentHex} strokeWidth="2" />
                <circle cx="120" cy="122" r="14" fill={accentHex} opacity="0.7" />
                <line x1="100" y1="146" x2="140" y2="146" stroke={accentHex} strokeWidth="2" />
              </g>
            )}
          </g>
        );
      }

      case 'polo':
        return (
          <g>
            <path
              d="M72 46 L168 46 L206 78 L188 114 L166 98 L166 232 L74 232 L74 98 L52 114 L34 78 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.4"
            />
            <path d="M88 46 L108 68 L120 54 L132 68 L152 46" fill={accentHex} stroke={darkShade} strokeWidth="1.2" />
            <rect x="116" y="54" width="8" height="44" fill={lightShade} stroke={darkShade} strokeWidth="1" />
            <circle cx="120" cy="68" r="1.8" fill={darkShade} />
            <circle cx="120" cy="84" r="1.8" fill={darkShade} />
          </g>
        );

      case 'shirt':
      case 'blouse':
        return (
          <g>
            <path
              d="M84 40 L156 40 L204 72 L192 172 L168 170 L168 110 L166 236 L74 236 L72 110 L48 170 L24 172 L36 72 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.4"
            />
            <path d="M84 40 L106 66 L120 50 L134 66 L156 40" fill={lightShade} stroke={darkShade} strokeWidth="1.2" />
            <line x1="120" y1="50" x2="120" y2="236" stroke={darkShade} strokeWidth="1" opacity="0.6" />
            {[78, 106, 134, 162, 190].map((y) => (
              <circle key={y} cx="120" cy={y} r="2" fill={accentHex} />
            ))}
            {silhouette === 'shirt' && (
              <rect x="132" y="96" width="22" height="26" rx="1" fill="none" stroke={darkShade} strokeWidth="1" opacity="0.55" />
            )}
          </g>
        );

      case 'hoodie':
        return (
          <g>
            <path
              d="M82 44 C102 24 138 24 158 44 L204 74 L194 188 L170 188 L168 106 L168 232 L72 232 L72 106 L70 188 L46 188 L36 74 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.5"
            />
            <path d="M92 46 Q120 72 148 46 Q120 34 92 46 Z" fill={darkShade} opacity="0.65" />
            <line x1="112" y1="62" x2="110" y2="96" stroke={accentHex} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="128" y1="62" x2="130" y2="96" stroke={accentHex} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M88 168 L152 168 L160 212 L80 212 Z" fill={darkShade} opacity="0.35" stroke={stitchStroke} strokeWidth="1" />
          </g>
        );

      case 'sweater':
        return (
          <g>
            <path
              d="M78 44 C102 58 138 58 162 44 L202 76 L192 184 L168 184 L166 104 L166 232 L74 232 L74 104 L72 184 L48 184 L38 76 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.5"
            />
            <path d="M90 45 C106 66 134 66 150 45" fill="none" stroke={accentHex} strokeWidth="4" />
            <rect x="74" y="218" width="92" height="14" fill={darkShade} opacity="0.45" />
          </g>
        );

      case 'jacket':
      case 'blazer':
        return (
          <g>
            <path
              d="M80 38 L160 38 L206 72 L198 186 L174 186 L168 106 L168 238 L72 238 L72 106 L66 186 L42 186 L34 72 Z"
              fill={`url(#${fillId})`}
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
        );

      case 'nehru-jacket':
        return (
          <g>
            <path
              d="M86 38 L154 38 L168 74 L168 232 L72 232 L72 74 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.5"
            />
            <rect x="98" y="30" width="44" height="12" rx="2" fill={darkShade} stroke={accentHex} strokeWidth="1" />
            <line x1="120" y1="42" x2="120" y2="232" stroke={darkShade} strokeWidth="1.2" />
            {[64, 92, 120, 148, 176].map((y) => (
              <circle key={y} cx="120" cy={y} r="2.6" fill={accentHex} />
            ))}
            <rect x="134" y="84" width="20" height="8" fill={accentHex} opacity="0.85" />
          </g>
        );

      case 'kurta':
      case 'sherwani':
        return (
          <g>
            <path
              d="M84 36 L156 36 L202 72 L192 178 L168 176 L168 106 L172 246 L68 246 L72 106 L48 176 L28 178 L38 72 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.4"
            />
            <rect x="98" y="28" width="44" height="12" rx="2" fill={darkShade} stroke={accentHex} strokeWidth="1.2" />
            <rect x="115" y="40" width="10" height="62" fill={accentHex} opacity="0.78" />
            {silhouette === 'sherwani' && (
              <path d="M84 52 Q120 82 156 52" fill="none" stroke={accentHex} strokeWidth="2.5" strokeDasharray="3 2" />
            )}
          </g>
        );

      case 'jeans':
      case 'trousers':
      case 'chinos':
      case 'cargo':
      case 'joggers':
        return (
          <g>
            <path
              d="M72 38 L168 38 L176 244 L132 244 L120 112 L108 244 L64 244 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.5"
            />
            <rect x="72" y="38" width="96" height="14" fill={darkShade} opacity="0.55" />
            <circle cx="120" cy="45" r="2.5" fill={accentHex} />
            <line x1="120" y1="52" x2="120" y2="92" stroke={stitchStroke} strokeWidth="1.2" />
            {silhouette === 'cargo' && (
              <>
                <rect x="68" y="128" width="24" height="34" rx="2" fill={darkShade} opacity="0.5" stroke={accentHex} strokeWidth="1" />
                <rect x="148" y="128" width="24" height="34" rx="2" fill={darkShade} opacity="0.5" stroke={accentHex} strokeWidth="1" />
              </>
            )}
            {silhouette === 'joggers' && (
              <>
                <rect x="64" y="230" width="44" height="14" rx="2" fill={darkShade} />
                <rect x="132" y="230" width="44" height="14" rx="2" fill={darkShade} />
              </>
            )}
            {(silhouette === 'trousers' || silhouette === 'chinos') && (
              <>
                <line x1="94" y1="54" x2="88" y2="238" stroke={darkShade} strokeWidth="1.1" opacity="0.5" />
                <line x1="146" y1="54" x2="152" y2="238" stroke={darkShade} strokeWidth="1.1" opacity="0.5" />
              </>
            )}
          </g>
        );

      case 'shorts':
        return (
          <g>
            <path
              d="M70 60 L170 60 L182 184 L132 184 L120 124 L108 184 L58 184 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.5"
            />
            <rect x="70" y="60" width="100" height="14" fill={darkShade} opacity="0.6" />
            <line x1="112" y1="74" x2="108" y2="92" stroke={accentHex} strokeWidth="2" />
            <line x1="128" y1="74" x2="132" y2="92" stroke={accentHex} strokeWidth="2" />
          </g>
        );

      case 'dress':
      case 'maxi-dress':
      case 'midi-dress':
      case 'mini-dress':
      case 'frock': {
        const hemY =
          silhouette === 'mini-dress' ? 186 : silhouette === 'maxi-dress' ? 256 : 232;
        return (
          <g>
            <path
              d={`M88 38 L104 38 L108 66 Q120 74 132 66 L136 38 L152 38 L160 96 L196 ${hemY} Q120 ${hemY + 12} 44 ${hemY} L80 96 Z`}
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.4"
            />
            <path d="M84 106 Q120 118 156 106" fill="none" stroke={accentHex} strokeWidth="2" />
            <path d={`M108 114 L92 ${hemY} M132 114 L150 ${hemY}`} stroke={darkShade} strokeWidth="1" opacity="0.35" />
          </g>
        );
      }

      case 'skirt':
        return (
          <g>
            <path
              d="M84 62 L156 62 L192 224 Q120 236 48 224 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.4"
            />
            <rect x="84" y="62" width="72" height="12" fill={darkShade} opacity="0.6" />
            <line x1="104" y1="74" x2="88" y2="224" stroke={darkShade} strokeWidth="1" opacity="0.35" />
            <line x1="120" y1="74" x2="120" y2="226" stroke={darkShade} strokeWidth="1" opacity="0.35" />
            <line x1="136" y1="74" x2="152" y2="224" stroke={darkShade} strokeWidth="1" opacity="0.35" />
          </g>
        );

      case 'saree':
        return (
          <g>
            <path d="M66 42 L152 42 L178 236 L58 236 Z" fill={`url(#${fillId})`} stroke={darkShade} strokeWidth="1.4" />
            <path d="M66 42 L170 156 L178 236 L142 236 L66 86 Z" fill={accentHex} opacity="0.88" />
            <line x1="58" y1="224" x2="178" y2="224" stroke={accentHex} strokeWidth="8" />
            <path d="M98 114 L92 230 M112 128 L108 230 M126 144 L124 230" stroke={darkShade} strokeWidth="1" opacity="0.4" />
          </g>
        );

      case 'lehenga':
      case 'anarkali':
        return (
          <g>
            <path d="M88 36 L152 36 L160 88 L80 88 Z" fill={`url(#${fillId})`} stroke={darkShade} strokeWidth="1.4" />
            <path d="M82 96 L158 96 L206 246 Q120 258 34 246 Z" fill={`url(#${fillId})`} stroke={darkShade} strokeWidth="1.5" />
            <path d="M52 232 Q120 244 188 232" fill="none" stroke={accentHex} strokeWidth="6" />
            <path d="M104 96 L88 242 M120 96 L120 246 M136 96 L152 242" stroke={accentHex} strokeWidth="1.1" opacity="0.55" />
          </g>
        );

      case 'kurti':
        return (
          <g>
            <path
              d="M84 40 L156 40 L198 76 L186 146 L166 140 L176 236 L64 236 L74 140 L54 146 L42 76 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.4"
            />
            <path d="M104 40 L120 74 L136 40" fill="none" stroke={accentHex} strokeWidth="2.2" />
            <rect x="112" y="74" width="16" height="46" rx="2" fill="none" stroke={accentHex} strokeWidth="1.3" strokeDasharray="2 2" />
          </g>
        );

      case 'activewear':
      case 'nightwear':
      case 'school-uniform':
        return (
          <g>
            <path
              d="M80 42 L160 42 L192 70 L178 102 L160 92 L160 154 L80 154 L80 92 L62 102 L48 70 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.4"
            />
            <path d="M80 160 L160 160 L168 238 L128 238 L120 184 L112 238 L72 238 Z" fill={accentHex} stroke={darkShade} strokeWidth="1.3" />
          </g>
        );

      case 'shoes':
      case 'loafers':
      case 'sandals':
      case 'kids-shoes':
        return (
          <g>
            <path
              d="M36 168 Q44 128 84 126 L124 146 Q158 156 202 162 Q212 168 206 184 L36 184 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.5"
            />
            <rect x="34" y="182" width="174" height="14" rx="4" fill={silhouette === 'kids-shoes' ? '#E4E2DC' : '#261D19'} />
            <path d="M88 130 L126 148" stroke={accentHex} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'heels':
        return (
          <g>
            <path
              d="M46 132 L78 132 L92 168 Q128 184 196 178 Q206 184 198 194 L126 196 L84 166 L68 204 L52 204 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.4"
            />
            <path d="M82 134 L122 146" stroke={accentHex} strokeWidth="3" strokeLinecap="round" />
          </g>
        );

      case 'bag':
        return (
          <g>
            <path d="M88 94 C88 58 152 58 152 94" fill="none" stroke={darkShade} strokeWidth="4" />
            <rect x="52" y="94" width="136" height="106" rx="8" fill={`url(#${fillId})`} stroke={darkShade} strokeWidth="1.5" />
            <path d="M52 104 L120 150 L188 104" fill={lightShade} opacity="0.45" stroke={darkShade} strokeWidth="1.2" />
            <rect x="112" y="144" width="16" height="10" rx="2" fill={accentHex} />
          </g>
        );

      case 'watch':
        return (
          <g>
            <rect x="100" y="34" width="40" height="212" rx="6" fill={colorHex} stroke={darkShade} strokeWidth="1.4" />
            <circle cx="120" cy="140" r="46" fill="#D5D7DB" stroke="#8C9096" strokeWidth="3" />
            <circle cx="120" cy="140" r="38" fill={accentHex} />
            <line x1="120" y1="140" x2="120" y2="114" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="120" y1="140" x2="140" y2="146" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />
          </g>
        );

      case 'belt':
        return (
          <g>
            <ellipse cx="120" cy="142" rx="74" ry="42" fill="none" stroke={colorHex} strokeWidth="16" />
            <ellipse cx="120" cy="142" rx="74" ry="42" fill="none" stroke={darkShade} strokeWidth="2" />
            <rect x="100" y="168" width="40" height="26" rx="3" fill="none" stroke={accentHex} strokeWidth="5" />
          </g>
        );

      case 'wallet':
        return (
          <g>
            <rect x="46" y="88" width="148" height="104" rx="8" fill={`url(#${fillId})`} stroke={darkShade} strokeWidth="1.6" />
            <line x1="46" y1="114" x2="194" y2="114" stroke={accentHex} strokeWidth="1.4" strokeDasharray="4 3" />
            <rect x="150" y="130" width="46" height="20" rx="4" fill={darkShade} stroke={accentHex} strokeWidth="1" />
          </g>
        );

      case 'cap':
        return (
          <g>
            <path d="M52 152 C52 94 188 94 188 152 Z" fill={`url(#${fillId})`} stroke={darkShade} strokeWidth="1.6" />
            <path d="M50 152 Q120 176 206 164 Q188 144 134 148 Z" fill={darkShade} stroke={accentHex} strokeWidth="1.2" />
            <circle cx="120" cy="108" r="4" fill={accentHex} />
          </g>
        );

      case 'sunglasses':
        return (
          <g>
            <rect x="34" y="114" width="74" height="54" rx="16" fill={accentHex} stroke={colorHex} strokeWidth="6" />
            <rect x="132" y="114" width="74" height="54" rx="16" fill={accentHex} stroke={colorHex} strokeWidth="6" />
            <path d="M108 132 Q120 124 132 132" fill="none" stroke={colorHex} strokeWidth="5" />
          </g>
        );

      case 'jewellery':
        return (
          <g>
            <path d="M56 76 C56 176 184 176 184 76" fill="none" stroke={colorHex} strokeWidth="5" />
            <circle cx="120" cy="162" r="14" fill={accentHex} stroke={colorHex} strokeWidth="3" />
            <circle cx="94" cy="152" r="7" fill={accentHex} stroke={colorHex} strokeWidth="2" />
            <circle cx="146" cy="152" r="7" fill={accentHex} stroke={colorHex} strokeWidth="2" />
            <circle cx="62" cy="198" r="11" fill="none" stroke={colorHex} strokeWidth="3.5" />
            <circle cx="178" cy="198" r="11" fill="none" stroke={colorHex} strokeWidth="3.5" />
          </g>
        );

      case 'baby-romper':
        return (
          <g>
            <path
              d="M84 54 L156 54 L182 84 L166 108 L154 98 L154 184 L132 204 L108 204 L86 184 L86 98 L74 108 L58 84 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.4"
            />
            <circle cx="120" cy="192" r="2.5" fill={accentHex} />
            <circle cx="108" cy="186" r="2.5" fill={accentHex} />
            <circle cx="132" cy="186" r="2.5" fill={accentHex} />
          </g>
        );

      case 'kids-boys':
        return (
          <g>
            <path
              d="M78 44 L162 44 L196 72 L182 106 L162 94 L162 152 L78 152 L78 94 L58 106 L44 72 Z"
              fill={`url(#${fillId})`}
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
        );

      case 'kids-girls':
      default:
        return (
          <g>
            <path
              d="M88 46 L104 46 L104 92 L136 92 L136 46 L152 46 L156 128 L174 236 L128 236 L120 186 L112 236 L66 236 L84 128 Z"
              fill={`url(#${fillId})`}
              stroke={darkShade}
              strokeWidth="1.4"
            />
            <rect x="102" y="102" width="36" height="30" rx="2" fill="none" stroke={accentHex} strokeWidth="1.5" />
            <circle cx="96" cy="96" r="3" fill={accentHex} />
            <circle cx="144" cy="96" r="3" fill={accentHex} />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor: backdropTint }}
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

            <pattern id={`pat-${uid}`} width="18" height="18" patternUnits="userSpaceOnUse">
              <rect width="18" height="18" fill={colorHex} />
              {pattern === 'striped' && (
                <line x1="0" y1="0" x2="0" y2="18" stroke={accentHex} strokeWidth="4" opacity="0.65" />
              )}
              {(pattern === 'checked' || pattern === 'plaid') && (
                <>
                  <line x1="0" y1="0" x2="0" y2="18" stroke={accentHex} strokeWidth="2.5" opacity="0.55" />
                  <line x1="0" y1="0" x2="18" y2="0" stroke={accentHex} strokeWidth="2.5" opacity="0.55" />
                </>
              )}
              {pattern === 'floral' && (
                <g opacity="0.72">
                  <circle cx="9" cy="9" r="3.2" fill={accentHex} />
                  <circle cx="5" cy="9" r="2" fill={lightShade} />
                  <circle cx="13" cy="9" r="2" fill={lightShade} />
                  <circle cx="9" cy="5" r="2" fill={lightShade} />
                </g>
              )}
              {pattern === 'zari' && (
                <>
                  <polygon points="9,2 11,9 9,16 7,9" fill={accentHex} opacity="0.6" />
                  <circle cx="2" cy="2" r="1" fill={accentHex} opacity="0.5" />
                </>
              )}
              {pattern === 'quilted' && (
                <path d="M0 9 L9 0 L18 9 L9 18 Z" fill="none" stroke={darkShade} strokeWidth="1.2" opacity="0.55" />
              )}
              {pattern === 'herringbone' && (
                <path d="M0 9 L9 0 L18 9" fill="none" stroke={lightShade} strokeWidth="1.4" opacity="0.45" />
              )}
              {pattern === 'ribbed' && (
                <line x1="0" y1="0" x2="0" y2="18" stroke={darkShade} strokeWidth="2" opacity="0.35" />
              )}
              {pattern === 'denim-wash' && (
                <path d="M0 4 L18 2 M0 12 L18 14" stroke={lightShade} strokeWidth="0.9" opacity="0.32" />
              )}
              {pattern === 'polka' && (
                <circle cx="9" cy="9" r="2.2" fill={accentHex} opacity="0.75" />
              )}
              {pattern === 'colorblock' && (
                <rect x="0" y="0" width="9" height="18" fill={accentHex} opacity="0.45" />
              )}
              {pattern === 'graphic' && (
                <rect x="0" y="0" width="18" height="18" fill={colorHex} />
              )}
            </pattern>
          </defs>

          {renderShape()}
        </svg>
      </div>
    </div>
  );
};
