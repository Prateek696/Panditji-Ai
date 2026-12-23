import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

// One drawn symbol per puja, on a tile in that puja's colour.
// Symbols, not pictures of deities: kalash, modak, lotus, shivling, house, havan kund, diya, cradle, book, gada.
export type PujaIconId =
  | 'satyanarayan'
  | 'ganesh'
  | 'lakshmi'
  | 'rudrabhishek'
  | 'griha_pravesh'
  | 'havan'
  | 'diya'
  | 'namkaran'
  | 'saraswati'
  | 'sundarkand'
  | 'navgrah'
  | 'shani'
  | 'kaalsarp';

const GOLD = '#FFD36B';
const WHITE = '#FFFFFF';

export const PUJA_ICON_COLORS: Record<PujaIconId, string> = {
  satyanarayan: '#F59E0B',
  ganesh: '#EA580C',
  lakshmi: '#DB2777',
  rudrabhishek: '#2563EB',
  griha_pravesh: '#16A34A',
  havan: '#B91C1C',
  diya: '#C2410C',
  namkaran: '#0EA5E9',
  saraswati: '#7C3AED',
  sundarkand: '#DC2626',
  navgrah: '#5F3DC4',
  shani: '#1E2A4A',
  kaalsarp: '#364FC7',
};

function Glyph({ id, c }: { id: PujaIconId; c: string }) {
  switch (id) {
    case 'satyanarayan': // kalash with mango leaves and coconut
      return (
        <>
          <Path d="M17 15 C15 11 12 10 9 11 C11 14 14 15 17 15 Z" fill="#BBF7D0" />
          <Path d="M31 15 C33 11 36 10 39 11 C37 14 34 15 31 15 Z" fill="#BBF7D0" />
          <Circle cx={24} cy={11} r={5} fill="#8B4A1C" />
          <Path d="M21.5 8.5 C23 7.4 25 7.4 26.5 8.5" stroke="#C98A4E" strokeWidth={1.2} fill="none" strokeLinecap="round" />
          <Rect x={15} y={14.5} width={18} height={3.5} rx={1.75} fill={WHITE} />
          <Rect x={19} y={17.5} width={10} height={4} fill={WHITE} />
          <Path d="M13 29 C13 22 18 20.5 24 20.5 C30 20.5 35 22 35 29 C35 36 30 39 24 39 C18 39 13 36 13 29 Z" fill={WHITE} />
          <Path d="M14 28 H34" stroke={c} strokeWidth={1.6} />
          <Circle cx={24} cy={32.5} r={2} fill={c} />
        </>
      );
    case 'ganesh': // modak on a plate
      return (
        <>
          <Ellipse cx={24} cy={39.5} rx={15} ry={2.8} fill={GOLD} />
          <Path d="M24 9 C26 15 34 21 34 29 C34 35 29 38 24 38 C19 38 14 35 14 29 C14 21 22 15 24 9 Z" fill={WHITE} />
          <Path d="M24 13 V37 M20 19 C18 25 18 31 19.5 36.5 M28 19 C30 25 30 31 28.5 36.5" stroke={c} strokeWidth={1.4} fill="none" strokeLinecap="round" />
        </>
      );
    case 'lakshmi': // lotus
      return (
        <>
          <Path d="M24 34 C16 33 10 27 10 19 C17 20 22 25 24 34 Z" fill="#FCE7F3" />
          <Path d="M24 34 C32 33 38 27 38 19 C31 20 26 25 24 34 Z" fill="#FCE7F3" />
          <Path d="M24 10 C30 16 30 28 24 34 C18 28 18 16 24 10 Z" fill={WHITE} />
          <Path d="M11 36.5 C18 40 30 40 37 36.5" stroke={GOLD} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        </>
      );
    case 'rudrabhishek': // shivling with a drop of water
      return (
        <>
          <Path d="M24 5 C26 8.5 27.2 10.4 27.2 12.2 C27.2 14 25.8 15.4 24 15.4 C22.2 15.4 20.8 14 20.8 12.2 C20.8 10.4 22 8.5 24 5 Z" fill="#CDE7FF" />
          <Ellipse cx={23} cy={35} rx={14} ry={4.5} fill={WHITE} />
          <Rect x={34} y={33} width={8} height={3.4} rx={1.7} fill={WHITE} />
          <Path d="M17.5 35 V24 C17.5 16.5 28.5 16.5 28.5 24 V35 Z" fill={WHITE} />
          <Path d="M19.5 23.5 H26.5 M19.5 26.5 H26.5 M19.5 29.5 H26.5" stroke={c} strokeWidth={1.3} strokeLinecap="round" />
          <Circle cx={23} cy={26.5} r={1.3} fill="#DC2626" />
        </>
      );
    case 'griha_pravesh': // house with a toran over the door
      return (
        <>
          <Path d="M9 24 L24 11 L39 24 Z" fill={WHITE} />
          <Rect x={13} y={23} width={22} height={16} fill={WHITE} />
          <Path d="M13.5 25 Q16 28.5 18.5 25 Q21 28.5 23.5 25 Q26 28.5 28.5 25 Q31 28.5 34.5 25" stroke={GOLD} strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <Path d="M21 39 V32 C21 28.5 27 28.5 27 32 V39 Z" fill={c} />
          <Circle cx={24} cy={18.5} r={2} fill={c} />
        </>
      );
    case 'havan': // havan kund with fire
      return (
        <>
          <Path d="M24 7 C28.5 13 31.5 16.5 31.5 21.5 C31.5 26 28.5 28.5 24 28.5 C19.5 28.5 16.5 26 16.5 21.5 C16.5 17 20.5 14 24 7 Z" fill={GOLD} />
          <Path d="M24 15 C26 18 27.2 20 27.2 22.8 C27.2 25.2 25.8 26.8 24 26.8 C22.2 26.8 20.8 25.2 20.8 22.8 C20.8 20 22.3 18 24 15 Z" fill={WHITE} />
          <Rect x={9.5} y={28} width={29} height={3.6} rx={1.2} fill={WHITE} />
          <Path d="M12 31 H36 L33 39.5 H15 Z" fill={WHITE} />
          <Path d="M17 34.5 H31" stroke={c} strokeWidth={1.4} strokeLinecap="round" />
        </>
      );
    case 'diya': // diya with flame
      return (
        <>
          <Path d="M24 11 C27 16 28.5 18.5 28.5 21.5 C28.5 24.3 26.5 26 24 26 C21.5 26 19.5 24.3 19.5 21.5 C19.5 18.5 21 16 24 11 Z" fill={GOLD} />
          <Path d="M24 17 C25.3 19 26 20.3 26 21.8 C26 23.2 25.1 24.2 24 24.2 C22.9 24.2 22 23.2 22 21.8 C22 20.3 22.7 19 24 17 Z" fill={WHITE} />
          <Path d="M9 29 H39 C38 36 32 39 24 39 C16 39 10 36 9 29 Z" fill={WHITE} />
          <Path d="M37 29.5 L42.5 26.5 L39.5 32 Z" fill={WHITE} />
          <Path d="M14 32.5 H34" stroke={c} strokeWidth={1.4} strokeLinecap="round" />
        </>
      );
    case 'namkaran': // cradle
      return (
        <>
          <Path d="M12 24 C12 16 17.5 11.5 24 11.5 V24 Z" fill="#E0F2FE" />
          <Path d="M11 24 H37 C37 32 31.5 36 24 36 C16.5 36 11 32 11 24 Z" fill={WHITE} />
          <Path d="M15 28 H33" stroke={c} strokeWidth={1.4} strokeLinecap="round" />
          <Path d="M9 40 Q24 45 39 40" stroke={WHITE} strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <Circle cx={33} cy={14} r={2.2} fill={GOLD} />
        </>
      );
    case 'saraswati': // open book
      return (
        <>
          <Path d="M24 15 C19 12 13.5 12 9 13 V35 C13.5 34 19 34.5 24 37.5 Z" fill={WHITE} />
          <Path d="M24 15 C29 12 34.5 12 39 13 V35 C34.5 34 29 34.5 24 37.5 Z" fill="#EDE9FE" />
          <Path d="M12.5 19 C15.5 18.5 18.5 19 21 20.5 M12.5 24 C15.5 23.5 18.5 24 21 25.5 M27 20.5 C29.5 19 32.5 18.5 35.5 19 M27 25.5 C29.5 24 32.5 23.5 35.5 24" stroke={c} strokeWidth={1.3} fill="none" strokeLinecap="round" />
          <Circle cx={24} cy={9} r={2.4} fill={GOLD} />
        </>
      );
    case 'sundarkand': // gada (mace)
      return (
        <>
          <Path d="M21 25 L11.5 38.5" stroke={WHITE} strokeWidth={4} strokeLinecap="round" />
          <Circle cx={10.5} cy={39.5} r={2.6} fill={WHITE} />
          <Circle cx={27} cy={18} r={9.5} fill={GOLD} />
          <Path d="M19 14 C24 17 30 17 35 14 M18 20 C24 23.5 30 23.5 36 20" stroke={c} strokeWidth={1.4} fill="none" strokeLinecap="round" />
          <Circle cx={33.5} cy={9.5} r={2.2} fill={GOLD} />
        </>
      );
    case 'navgrah': // the sun in the middle, eight grahas around it
      return (
        <>
          <Circle cx={24} cy={24} r={6.5} fill={GOLD} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i / 8) * Math.PI * 2;
            return <Circle key={i} cx={24 + 14 * Math.cos(a)} cy={24 + 14 * Math.sin(a)} r={3} fill={WHITE} />;
          })}
          <Circle cx={24} cy={24} r={14} stroke={WHITE} strokeOpacity={0.45} strokeWidth={1} fill="none" />
        </>
      );
    case 'shani': // a ringed planet
      return (
        <>
          <Circle cx={24} cy={24} r={9.5} fill="#93C5FD" />
          <Ellipse cx={24} cy={24} rx={18} ry={5.5} stroke={GOLD} strokeWidth={2.4} fill="none" transform="rotate(-18 24 24)" />
          <Path d="M15 21.5 A9.5 9.5 0 0 1 33 21.5" fill="#93C5FD" />
          <Circle cx={37} cy={11} r={1.6} fill={WHITE} />
        </>
      );
    case 'kaalsarp': // a coiled snake with a raised hood
      return (
        <>
          <Path d="M12 38 C12 32 36 33 36 27 C36 21 14 23 14 17" stroke={WHITE} strokeWidth={4.2} fill="none" strokeLinecap="round" />
          <Ellipse cx={15} cy={12.5} rx={5} ry={5.5} fill={WHITE} />
          <Circle cx={13.5} cy={11.5} r={1} fill={c} />
          <Circle cx={16.5} cy={11.5} r={1} fill={c} />
          <Path d="M15 18 V21" stroke="#F87171" strokeWidth={1.2} strokeLinecap="round" />
          <Circle cx={36} cy={39} r={2} fill={GOLD} />
        </>
      );
  }
}

type Props = { id: PujaIconId; size?: number };

export default function PujaIcon({ id, size = 56 }: Props) {
  const c = PUJA_ICON_COLORS[id];
  const gid = `g-${id}`;
  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Defs>
          <LinearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={c} stopOpacity={0.72} />
            <Stop offset="1" stopColor={c} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={48} height={48} rx={14} fill={`url(#${gid})`} />
        <Glyph id={id} c={c} />
      </Svg>
    </View>
  );
}
