import Svg, { Circle, Defs, Ellipse, G, Image as SvgImage, Line, LinearGradient, Mask, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

// Logo: a small temple arch with ॐ inside.
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path d="M20 2 L22 7 L20 6 L18 7 Z" fill="#EA580C" />
      <Path d="M6 36 V22 Q6 10 20 7 Q34 10 34 22 V36 Z" fill="#EA580C" />
      <Path d="M10 36 V23 Q10 13 20 11 Q30 13 30 23 V36 Z" fill="#FFF8EE" />
      <SvgText x="20" y="31" fontSize="15" fontWeight="700" fill="#C2410C" textAnchor="middle">ॐ</SvgText>
      <Rect x="3" y="35" width="34" height="3" rx="1.5" fill="#7C2D12" />
    </Svg>
  );
}

// Hero picture: temple, bell, kalash with coconut, diya, marigolds and a book with ॐ.
export function HeroArt({ width = 190, height = 210 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 190 210">
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FDE7C8" stopOpacity="0" />
          <Stop offset="1" stopColor="#F9C98B" stopOpacity="0.55" />
        </LinearGradient>
        <LinearGradient id="stone" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#E9B98A" />
          <Stop offset="1" stopColor="#C98B5A" />
        </LinearGradient>
        <LinearGradient id="brass" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#B45309" />
          <Stop offset="0.45" stopColor="#F5B83D" />
          <Stop offset="1" stopColor="#92400E" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="190" height="210" fill="url(#sky)" />
      {/* sun glow */}
      <Circle cx="78" cy="70" r="46" fill="#FDE68A" opacity="0.45" />
      {/* side temples */}
      <Path d="M28 150 V118 Q34 96 40 92 Q46 96 52 118 V150 Z" fill="#E4B48A" opacity="0.8" />
      <Path d="M104 150 V114 Q110 94 116 90 Q122 94 128 114 V150 Z" fill="#E4B48A" opacity="0.8" />
      {/* main shikhara */}
      <Path d="M50 150 V104 Q58 60 78 30 Q98 60 106 104 V150 Z" fill="url(#stone)" />
      <Path d="M62 150 V108 Q68 74 78 52 Q88 74 94 108 V150 Z" fill="#D9A06E" opacity="0.7" />
      {[60, 72, 84, 96, 108, 120, 132].map((y) => (
        <Line key={y} x1={78 - (y - 30) * 0.24} y1={y} x2={78 + (y - 30) * 0.24} y2={y} stroke="#B9794A" strokeWidth="1.2" opacity="0.6" />
      ))}
      <Circle cx="78" cy="30" r="3" fill="#F5B83D" />
      <Line x1="78" y1="27" x2="78" y2="12" stroke="#7C2D12" strokeWidth="1.2" />
      <Path d="M78 12 L92 16 L78 20 Z" fill="#EA580C" />
      <Path d="M70 150 V132 Q78 122 86 132 V150 Z" fill="#7C2D12" opacity="0.8" />
      {/* pillar and bell on the right */}
      <Rect x="164" y="0" width="22" height="210" fill="#C98B5A" />
      <Rect x="160" y="0" width="30" height="12" fill="#A86A3D" />
      <Rect x="168" y="20" width="14" height="170" fill="#D9A06E" opacity="0.6" />
      <Line x1="150" y1="0" x2="150" y2="44" stroke="#92400E" strokeWidth="1.5" strokeDasharray="3 2" />
      <Path d="M140 66 Q140 48 150 46 Q160 48 160 66 Z" fill="url(#brass)" />
      <Rect x="138" y="65" width="24" height="4" rx="2" fill="#92400E" />
      <Circle cx="150" cy="72" r="3" fill="#92400E" />
      {/* ground */}
      <Ellipse cx="100" cy="196" rx="100" ry="18" fill="#F3C892" opacity="0.6" />
      {/* book with ॐ */}
      <Path d="M118 196 L176 190 L180 168 L124 174 Z" fill="#7C2D12" />
      <Path d="M124 174 L180 168 L178 160 L124 166 Z" fill="#FDE68A" />
      <SvgText x="152" y="187" fontSize="12" fontWeight="700" fill="#F5B83D" textAnchor="middle">ॐ</SvgText>
      {/* kalash with mango leaves and coconut */}
      <Path d="M82 192 Q66 176 76 156 L112 156 Q122 176 106 192 Z" fill="url(#brass)" />
      <Rect x="80" y="150" width="28" height="8" rx="3" fill="#B45309" />
      <Path d="M94 150 Q72 138 66 126 Q84 128 94 146 Z" fill="#4D7C0F" />
      <Path d="M94 150 Q116 138 122 126 Q104 128 94 146 Z" fill="#65A30D" />
      <Path d="M94 150 Q90 130 94 118 Q98 130 94 150 Z" fill="#3F6212" />
      <Ellipse cx="94" cy="128" rx="14" ry="16" fill="#A16207" />
      <Path d="M86 116 Q94 108 102 116" stroke="#78350F" strokeWidth="2" fill="none" />
      <Path d="M84 170 H104" stroke="#B91C1C" strokeWidth="2" />
      <Circle cx="94" cy="180" r="2.5" fill="#B91C1C" />
      {/* diya */}
      <Path d="M30 194 Q30 184 52 184 Q74 184 74 194 Q52 202 30 194 Z" fill="#B45309" />
      <Path d="M52 184 Q46 172 52 162 Q58 172 52 184 Z" fill="#F59E0B" />
      <Path d="M52 182 Q49 175 52 169 Q55 175 52 182 Z" fill="#FDE68A" />
      {/* marigolds */}
      {[[18, 196], [70, 202], [112, 204], [10, 182], [132, 200]].map(([x, y], i) => (
        <G key={i}>
          <Circle cx={x} cy={y} r="8" fill="#F97316" />
          <Circle cx={x} cy={y} r="5" fill="#FB923C" />
          <Circle cx={x} cy={y} r="2" fill="#FDBA74" />
        </G>
      ))}
    </Svg>
  );
}

// Service icon for Jyotish: a wheel of 12 rashis around a sun.
export function ZodiacIcon({ size = 54 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 54 54">
      <Circle cx="27" cy="27" r="25" fill="#F59E0B" />
      <Circle cx="27" cy="27" r="21" fill="#FDE68A" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return <Line key={i} x1={27 + 11 * Math.cos(a)} y1={27 + 11 * Math.sin(a)} x2={27 + 21 * Math.cos(a)} y2={27 + 21 * Math.sin(a)} stroke="#B45309" strokeWidth="1.2" />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6 + Math.PI / 12;
        return <Circle key={i} cx={27 + 16 * Math.cos(a)} cy={27 + 16 * Math.sin(a)} r="1.8" fill="#C2410C" />;
      })}
      <Circle cx="27" cy="27" r="11" fill="#F59E0B" stroke="#B45309" strokeWidth="1.2" />
      <Circle cx="27" cy="27" r="5" fill="#EA580C" />
    </Svg>
  );
}

// Banner picture: a family member watching a puja on a phone, with a "coming soon" feel.
export function LiveArt({ width = 132, height = 96 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 132 96">
      <Rect x="20" y="8" width="104" height="70" rx="8" fill="#1C1917" />
      <Rect x="25" y="13" width="94" height="60" rx="4" fill="#7C2D12" />
      <Circle cx="72" cy="44" r="26" fill="#F59E0B" opacity="0.35" />
      <Path d="M58 72 Q58 50 72 48 Q86 50 86 72 Z" fill="#F97316" />
      <Circle cx="72" cy="38" r="9" fill="#E8B48A" />
      <Path d="M63 36 Q72 26 81 36" stroke="#F3F4F6" strokeWidth="3" fill="none" />
      <Rect x="70" y="32" width="4" height="7" rx="1" fill="#DC2626" />
      <Path d="M40 72 Q40 64 46 64 Q52 64 52 72 Z" fill="#B45309" />
      <Path d="M46 63 Q43 57 46 52 Q49 57 46 63 Z" fill="#FCD34D" />
      <Path d="M92 72 Q92 64 98 64 Q104 64 104 72 Z" fill="#B45309" />
      <Path d="M98 63 Q95 57 98 52 Q101 57 98 63 Z" fill="#FCD34D" />
      <Rect x="14" y="78" width="116" height="5" rx="2.5" fill="#44403C" />
      {/* person with folded hands in front */}
      <Path d="M0 96 Q0 66 16 62 Q30 66 30 96 Z" fill="#9A3412" />
      <Circle cx="15" cy="52" r="10" fill="#C68A5E" />
      <Path d="M5 50 Q15 38 25 50" fill="#292524" />
      <Path d="M22 76 L30 62 L32 78 Z" fill="#C68A5E" />
    </Svg>
  );
}

// Home background: a golden Kashi-style temple on the ghats at sunset, with the river below.
// Background only: no puja items. Follows the hero prompt (sunset, golden shikhara, ghats, river, open left sky).
// To use a generated image instead: save it as assets/home-bg.jpg and swap this for <Image source={require('../../assets/home-bg.jpg')} resizeMode="cover" />. The left side is lighter so the heading stays readable.
export function KashiBackdrop() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 400 380" preserveAspectRatio="xMaxYMax slice">
      <Defs>
        <LinearGradient id="ksky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#EBA3A0" />
          <Stop offset="0.35" stopColor="#F5B48E" />
          <Stop offset="0.65" stopColor="#FAC994" />
          <Stop offset="0.85" stopColor="#FFE3B5" />
        </LinearGradient>
        <LinearGradient id="kgold" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#B45309" />
          <Stop offset="0.4" stopColor="#FCD34D" />
          <Stop offset="0.7" stopColor="#F59E0B" />
          <Stop offset="1" stopColor="#92400E" />
        </LinearGradient>
        <LinearGradient id="kriver" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F7B27A" />
          <Stop offset="1" stopColor="#C2410C" />
        </LinearGradient>
        <LinearGradient id="kfade" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFF8EE" stopOpacity="0.92" />
          <Stop offset="0.45" stopColor="#FFF8EE" stopOpacity="0.55" />
          <Stop offset="0.7" stopColor="#FFF8EE" stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="400" height="380" fill="url(#ksky)" />
      <Circle cx="300" cy="236" r="110" fill="#FFE8A3" opacity="0.35" />
      <Circle cx="300" cy="236" r="60" fill="#FFEFC0" opacity="0.55" />
      <Circle cx="300" cy="236" r="26" fill="#FFF7DA" opacity="0.95" />
      {/* wispy clouds */}
      <Path d="M20 70 Q90 58 170 66 Q120 74 20 70 Z" fill="#FFF1E6" opacity="0.55" />
      <Path d="M60 96 Q130 88 200 94 Q140 100 60 96 Z" fill="#FFE9DC" opacity="0.45" />
      <Path d="M250 34 Q320 24 395 32 Q330 40 250 34 Z" fill="#FFF1E6" opacity="0.5" />
      <Path d="M300 70 Q350 64 400 68 Q360 74 300 70 Z" fill="#FFE9DC" opacity="0.4" />

      {/* buildings along the ghats, right side */}
      <Rect x="340" y="150" width="60" height="150" fill="#B9643A" />
      <Rect x="360" y="120" width="40" height="40" fill="#A8552E" />
      <Rect x="315" y="190" width="30" height="110" fill="#C97A48" />
      {[[348, 170], [366, 170], [384, 170], [348, 200], [366, 200], [384, 200], [348, 230], [384, 230], [322, 210], [322, 240], [372, 135]].map(([x, y], i) => (
        <Rect key={i} x={x} y={y} width="7" height="10" rx="2" fill="#FDE68A" opacity="0.9" />
      ))}
      <Rect x="170" y="236" width="30" height="64" fill="#C97A48" opacity="0.45" />
      <Rect x="0" y="276" width="400" height="26" fill="#E9B48A" opacity="0.35" />

      {/* temple: platform, side domes, main golden shikhara and flag */}
      <Rect x="190" y="250" width="150" height="50" fill="#D9925A" />
      <Rect x="186" y="244" width="158" height="8" fill="#A8552E" />
      {[200, 222, 296, 318].map((x) => <Rect key={x} x={x} y={262} width="8" height="30" rx="4" fill="#7C2D12" opacity="0.7" />)}
      <Path d="M206 244 Q206 210 226 200 Q246 210 246 244 Z" fill="url(#kgold)" />
      <Path d="M226 200 V186" stroke="#92400E" strokeWidth="2" />
      <Circle cx="226" cy="184" r="3" fill="#FCD34D" />
      <Path d="M290 244 Q290 214 306 206 Q322 214 322 244 Z" fill="url(#kgold)" />
      <Path d="M306 206 V194" stroke="#92400E" strokeWidth="2" />
      {/* side spires around the main tower */}
      <Path d="M232 244 Q232 196 246 170 Q260 196 260 244 Z" fill="url(#kgold)" stroke="#B45309" strokeWidth="0.8" />
      <Path d="M272 244 Q272 196 286 170 Q300 196 300 244 Z" fill="url(#kgold)" stroke="#B45309" strokeWidth="0.8" />
      {/* main curved shikhara */}
      <Path d="M240 244 Q238 160 256 108 Q262 86 266 74 Q270 86 276 108 Q294 160 292 244 Z" fill="url(#kgold)" stroke="#B45309" strokeWidth="1" />
      {[220, 196, 172, 148, 126, 106].map((y, i) => {
        const w = 25 - i * 2.6;
        return <Path key={y} d={`M${266 - w} ${y} Q266 ${y - 5} ${266 + w} ${y}`} stroke="#B45309" strokeWidth="1.2" fill="none" opacity="0.8" />;
      })}
      <Path d="M266 236 V110" stroke="#FEF3C7" strokeWidth="2" opacity="0.45" />
      <Ellipse cx="266" cy="72" rx="9" ry="4" fill="#F59E0B" stroke="#B45309" strokeWidth="1" />
      <Circle cx="266" cy="64" r="5" fill="#FCD34D" stroke="#B45309" strokeWidth="1" />
      <Path d="M266 59 V34" stroke="#7C2D12" strokeWidth="2" />
      <Path d="M266 35 L290 42 L266 50 Z" fill="#EA580C" />

      <Rect x="0" y="250" width="400" height="52" fill="#FFE3C2" opacity="0.25" />
      {/* ghat steps */}
      <Path d="M0 300 H400 V322 H0 Z" fill="#D9A06E" />
      {[302, 308, 314, 320].map((y) => <Path key={y} d={`M0 ${y} H400`} stroke="#B9794A" strokeWidth="1" opacity="0.7" />)}
      {[40, 90, 150, 330, 370].map((x) => (
        <Path key={x} d={`M${x - 12} 300 L${x} 286 L${x + 12} 300 Z`} fill="#F97316" opacity="0.8" />
      ))}

      {/* river with the sun's reflection and floating lamps */}
      <Rect x="0" y="322" width="400" height="58" fill="url(#kriver)" />
      {[328, 336, 344, 352, 360, 370].map((y, i) => <Path key={y} d={`M${286 - i * 6} ${y} H${314 + i * 6}`} stroke="#FFF1C1" strokeWidth={2.4 - i * 0.2} opacity={0.85 - i * 0.08} strokeLinecap="round" />)}
      {[[60, 340], [110, 356], [180, 346], [230, 364], [360, 350], [390, 368]].map(([x, y], i) => (
        <G key={i}><Circle cx={x} cy={y} r="5" fill="#FDE68A" opacity="0.35" /><Path d={`M${x - 3.5} ${y + 1} Q${x} ${y + 4} ${x + 3.5} ${y + 1} Z`} fill="#92400E" /><Circle cx={x} cy={y - 0.5} r="1.6" fill="#FFF7DA" /></G>
      ))}

      {/* lighter left side for the heading */}
      <Rect x="0" y="0" width="400" height="300" fill="url(#kfade)" />
    </Svg>
  );
}

// Home background from the user's image: the temple part only, faded into a matching sky on the left
// (where the heading goes) and into the page colour at the bottom.
export function KashiPhotoBackdrop() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 400 380" preserveAspectRatio="xMaxYMin slice">
      <Defs>
        <LinearGradient id="psky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F8D6C9" />
          <Stop offset="0.3" stopColor="#F4CEBB" />
          <Stop offset="0.55" stopColor="#FDCFA6" />
          <Stop offset="0.78" stopColor="#FCE2C6" />
          <Stop offset="1" stopColor="#FFF8EE" />
        </LinearGradient>
        <LinearGradient id="pfadeX" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#000" />
          <Stop offset="0.08" stopColor="#000" />
          <Stop offset="0.45" stopColor="#FFF" />
          <Stop offset="1" stopColor="#FFF" />
        </LinearGradient>
        <LinearGradient id="pfadeY" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#000" stopOpacity="0" />
          <Stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <Stop offset="1" stopColor="#000" stopOpacity="1" />
        </LinearGradient>
        <Mask id="pmask" x="0" y="0" width="400" height="380" maskUnits="userSpaceOnUse">
          <Rect x="90" y="0" width="310" height="278" fill="url(#pfadeX)" />
          <Rect x="90" y="0" width="310" height="278" fill="url(#pfadeY)" />
        </Mask>
      </Defs>
      <Rect x="0" y="0" width="400" height="380" fill="url(#psky)" />
      <SvgImage href={require('../../assets/home-temple.jpg')} x="90" y="0" width="310" height="278" preserveAspectRatio="xMidYMid slice" mask="url(#pmask)" />
    </Svg>
  );
}
