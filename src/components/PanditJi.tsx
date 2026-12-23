import { useEffect, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

// 2D placeholder for the 3D Pandit ji. His clothes, tilak, mala and the item beside him
// change with the puja. Swap this component for the 3D model / video later; the props stay.

export type Tilak = 'vaishnav' | 'red' | 'kumkum' | 'tripundra' | 'chandan';
export type Mala = 'tulsi' | 'rudraksha' | 'lotus_seed' | 'red_sandal';
export type Item = 'kalash' | 'modak' | 'lotus' | 'lota' | 'kalash_leaves' | 'fire';

export type PanditLook = {
  kurta: string; // main garment
  kurtaShade: string; // darker fold colour
  shawl: string; // angavastram over the shoulder
  border: string; // shawl border
  tilak: Tilak;
  mala: Mala;
  item: Item;
  glow: string; // halo colour behind him
};

const SKIN = '#D99A6C';
const SKIN_SHADE = '#C4835A';
const BEARD = '#EDEDED';

function TilakMark({ t }: { t: Tilak }) {
  switch (t) {
    case 'vaishnav':
      return (
        <G>
          <Path d="M113 84 L116 102 M127 84 L124 102" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
          <Path d="M113 102 Q120 108 127 102" stroke="#FFFFFF" strokeWidth={3} fill="none" strokeLinecap="round" />
          <Line x1={120} y1={86} x2={120} y2={103} stroke="#DC2626" strokeWidth={2.4} strokeLinecap="round" />
        </G>
      );
    case 'red':
      return (
        <G>
          <Line x1={120} y1={84} x2={120} y2={104} stroke="#DC2626" strokeWidth={4} strokeLinecap="round" />
          <Circle cx={120} cy={80} r={1.8} fill="#FFFFFF" />
        </G>
      );
    case 'kumkum':
      return (
        <G>
          <Ellipse cx={120} cy={96} rx={4.5} ry={6} fill="#DC2626" />
          <Circle cx={120} cy={86} r={2} fill="#FACC15" />
        </G>
      );
    case 'tripundra':
      return (
        <G>
          <Path d="M104 86 Q120 82 136 86 M103 92 Q120 88 137 92 M104 98 Q120 94 136 98" stroke="#F3F4F6" strokeWidth={2.8} fill="none" strokeLinecap="round" />
          <Circle cx={120} cy={92} r={2.6} fill="#DC2626" />
        </G>
      );
    case 'chandan':
      return (
        <G>
          <Ellipse cx={120} cy={93} rx={6} ry={9} fill="#FCD34D" />
          <Line x1={120} y1={88} x2={120} y2={99} stroke="#DC2626" strokeWidth={2.4} strokeLinecap="round" />
        </G>
      );
  }
}

function MalaBeads({ m }: { m: Mala }) {
  const color = { tulsi: '#7C9A4A', rudraksha: '#7C2D12', lotus_seed: '#F5F0E6', red_sandal: '#B91C1C' }[m];
  const r = m === 'rudraksha' ? 3.6 : 2.6;
  const beads = [];
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (0.08 + (0.84 * i) / (n - 1)); // U shape under the neck
    beads.push(<Circle key={i} cx={120 - Math.cos(a) * 26} cy={176 + Math.sin(a) * 52} r={r} fill={color} stroke="#00000022" strokeWidth={0.6} />);
  }
  return <G>{beads}</G>;
}

function SideItem({ item }: { item: Item }) {
  // drawn at bottom right, on the floor beside him
  switch (item) {
    case 'kalash':
    case 'kalash_leaves':
      return (
        <G>
          {item === 'kalash_leaves' && (
            <>
              <Path d="M195 228 C186 220 180 220 175 224 C181 230 188 231 195 228 Z" fill="#16A34A" />
              <Path d="M205 228 C214 220 220 220 225 224 C219 230 212 231 205 228 Z" fill="#16A34A" />
            </>
          )}
          <Circle cx={200} cy={222} r={8} fill="#8B4A1C" />
          <Rect x={188} y={228} width={24} height={5} rx={2.5} fill="#D97706" />
          <Path d="M184 252 C184 240 191 234 200 234 C209 234 216 240 216 252 C216 263 209 268 200 268 C191 268 184 263 184 252 Z" fill="#F59E0B" />
          <Path d="M186 248 H214" stroke="#B91C1C" strokeWidth={2} />
          <Path d="M196 254 h8 M200 250 v8" stroke="#B91C1C" strokeWidth={1.6} strokeLinecap="round" />
        </G>
      );
    case 'modak':
      return (
        <G>
          <Ellipse cx={200} cy={266} rx={28} ry={5} fill="#D97706" />
          {[184, 200, 216].map((x, i) => (
            <Path key={x} d={`M${x} ${246 - (i === 1 ? 6 : 0)} C${x + 2} ${252 - (i === 1 ? 6 : 0)} ${x + 9} ${256} ${x + 9} ${261} C${x + 9} ${264} ${x + 5} ${265} ${x} ${265} C${x - 5} ${265} ${x - 9} ${264} ${x - 9} ${261} C${x - 9} ${256} ${x - 2} ${252 - (i === 1 ? 6 : 0)} ${x} ${246 - (i === 1 ? 6 : 0)} Z`} fill="#FFF7E6" stroke="#E7C9A0" strokeWidth={1} />
          ))}
        </G>
      );
    case 'lotus':
      return (
        <G>
          <Path d="M200 266 C190 264 182 257 182 248 C190 249 197 255 200 266 Z" fill="#F9A8D4" />
          <Path d="M200 266 C210 264 218 257 218 248 C210 249 203 255 200 266 Z" fill="#F9A8D4" />
          <Path d="M200 236 C208 244 208 258 200 266 C192 258 192 244 200 236 Z" fill="#EC4899" />
          <Ellipse cx={200} cy={268} rx={22} ry={4} fill="#16A34A" />
          <Path d="M222 260 C224 256 226 256 228 260 L227 266 H223 Z" fill="#D97706" />
          <Path d="M225 250 C227 253 227.5 255 225 256.5 C222.5 255 223 253 225 250 Z" fill="#FBBF24" />
        </G>
      );
    case 'lota':
      return (
        <G>
          <Path d="M202 226 C206 231 207 233.5 207 235.5 C207 238 205 239.5 202 239.5 C199 239.5 197 238 197 235.5 C197 233.5 198 231 202 226 Z" fill="#93C5FD" />
          <Rect x={190} y={242} width={24} height={4} rx={2} fill="#B45309" />
          <Path d="M186 258 C186 249 193 245 202 245 C211 245 218 249 218 258 C218 265 211 269 202 269 C193 269 186 265 186 258 Z" fill="#C2410C" />
          <Path d="M189 256 H215" stroke="#FDBA74" strokeWidth={1.6} />
        </G>
      );
    case 'fire':
      return (
        <G>
          <Path d="M200 222 C208 233 213 240 213 248 C213 255 207 259 200 259 C193 259 187 255 187 248 C187 240 193 234 200 222 Z" fill="#F97316" />
          <Path d="M200 234 C204 240 206 244 206 249 C206 253 203 256 200 256 C197 256 194 253 194 249 C194 244 196 240 200 234 Z" fill="#FDE047" />
          <Rect x={178} y={257} width={44} height={5} rx={1.5} fill="#78350F" />
          <Path d="M181 262 H219 L215 272 H185 Z" fill="#92400E" />
        </G>
      );
  }
}

type Props = { look: PanditLook; talking: boolean; size?: number };

// The earlier drawn Pandit ji, kept for later use (his look changes per puja).
export function PanditJiDrawn({ look, talking, size = 260 }: Props) {
  const [blink, setBlink] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!talking) { setMouthOpen(false); return; }
    const id = setInterval(() => setMouthOpen((o) => !o), 170);
    return () => clearInterval(id);
  }, [talking]);

  return (
    <View style={{ width: size, height: size * 1.15 }} accessibilityRole="image" accessibilityLabel="पंडित जी">
      <Svg width={size} height={size * 1.15} viewBox="0 0 240 276">
        <Defs>
          <RadialGradient id="halo" cx="50%" cy="40%" r="55%">
            <Stop offset="0" stopColor={look.glow} stopOpacity={0.85} />
            <Stop offset="1" stopColor={look.glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={120} cy={118} r={112} fill="url(#halo)" />

        {/* body / kurta */}
        <Path d="M48 276 C48 222 62 182 98 170 L142 170 C178 182 192 222 192 276 Z" fill={look.kurta} />
        <Path d="M70 276 C72 240 80 206 98 186 L104 276 Z" fill={look.kurtaShade} opacity={0.55} />
        {/* janeu (sacred thread) */}
        <Path d="M96 174 C116 210 142 240 170 276" stroke="#FFF7E6" strokeWidth={2} fill="none" />
        {/* angavastram over left shoulder */}
        <Path d="M60 205 C70 180 88 170 104 170 C112 200 132 240 156 276 L112 276 C96 250 76 228 60 205 Z" fill={look.shawl} />
        <Path d="M104 170 C112 200 132 240 156 276" stroke={look.border} strokeWidth={5} fill="none" />
        <Path d="M60 205 C76 228 96 250 112 276" stroke={look.border} strokeWidth={4} fill="none" />

        {/* neck */}
        <Rect x={108} y={140} width={24} height={34} rx={8} fill={SKIN_SHADE} />
        <MalaBeads m={look.mala} />

        {/* namaste hands */}
        <Path d="M104 264 C100 246 104 226 112 214 C115 209 118 205 120 203 C122 205 125 209 128 214 C136 226 140 246 136 264 Z" fill={SKIN} stroke={SKIN_SHADE} strokeWidth={1.4} />
        <Line x1={120} y1={206} x2={120} y2={262} stroke={SKIN_SHADE} strokeWidth={1.4} />
        <Path d="M112 222 C110 232 110 244 111 256 M128 222 C130 232 130 244 129 256" stroke={SKIN_SHADE} strokeWidth={1} fill="none" opacity={0.7} />
        <Path d="M96 276 C98 264 106 258 114 258 L126 258 C134 258 142 264 144 276 Z" fill={look.kurta} />

        {/* ears */}
        <Ellipse cx={82} cy={110} rx={7} ry={11} fill={SKIN_SHADE} />
        <Ellipse cx={158} cy={110} rx={7} ry={11} fill={SKIN_SHADE} />
        {/* head */}
        <Ellipse cx={120} cy={104} rx={38} ry={45} fill={SKIN} />
        {/* side hair and shikha */}
        <Path d="M83 98 C82 84 86 74 92 70 C88 82 88 92 90 100 Z" fill={BEARD} />
        <Path d="M157 98 C158 84 154 74 148 70 C152 82 152 92 150 100 Z" fill={BEARD} />
        <Path d="M120 60 C124 52 130 50 133 52 C128 54 125 58 122 62 Z" fill="#3F3F46" />

        <TilakMark t={look.tilak} />

        {/* eyebrows */}
        <Path d="M100 104 Q107 100 114 103 M126 103 Q133 100 140 104" stroke={BEARD} strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* eyes */}
        {blink ? (
          <Path d="M101 113 H113 M127 113 H139" stroke="#3F2A1D" strokeWidth={2.2} strokeLinecap="round" />
        ) : (
          <G>
            <Ellipse cx={107} cy={113} rx={5} ry={4.2} fill="#FFFFFF" />
            <Ellipse cx={133} cy={113} rx={5} ry={4.2} fill="#FFFFFF" />
            <Circle cx={107.5} cy={113.5} r={2.6} fill="#3F2A1D" />
            <Circle cx={133.5} cy={113.5} r={2.6} fill="#3F2A1D" />
          </G>
        )}
        {/* nose */}
        <Path d="M120 114 C118 122 117 126 121 127" stroke={SKIN_SHADE} strokeWidth={2} fill="none" strokeLinecap="round" />
        {/* clean-shaven face: soft cheeks and chin */}
        <Ellipse cx={100} cy={127} rx={6} ry={3.5} fill="#E8A07A" opacity={0.55} />
        <Ellipse cx={140} cy={127} rx={6} ry={3.5} fill="#E8A07A" opacity={0.55} />
        <Path d="M112 147 Q120 151 128 147" stroke={SKIN_SHADE} strokeWidth={1.4} fill="none" strokeLinecap="round" />
        {/* mouth */}
        {mouthOpen ? (
          <Ellipse cx={120} cy={141} rx={5.5} ry={4} fill="#7F1D1D" />
        ) : (
          <Path d="M114 140 Q120 144 126 140" stroke="#7F1D1D" strokeWidth={2} fill="none" strokeLinecap="round" />
        )}

        <SideItem item={look.item} />
      </Svg>
    </View>
  );
}

// Pandit ji as shown in the app now: the user's photo in a gold frame.
// A photo can't move its lips, so while he speaks a soft gold glow pulses around it.
// The "AI" badge stays on the photo: the person seen is the app's AI guide, not a real pandit on a call.
// `look` is kept so callers don't change; the photo is the same for every puja.
const PHOTO = require('../../assets/pandit-ji.jpg');

export default function PanditJi({ talking, size = 260 }: Props) {
  const w = size;
  const h = size * 1.15;
  const [glow] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!talking) { glow.stopAnimation(); Animated.timing(glow, { toValue: 0, duration: 200, useNativeDriver: true }).start(); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0.35, duration: 450, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [talking, glow]);

  const r = Math.max(14, size * 0.12);
  const badge = Math.max(9, Math.round(size * 0.06));
  return (
    <View style={{ width: w, height: h, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="image" accessibilityLabel={talking ? 'AI पंडित जी बोल रहे हैं' : 'AI पंडित जी'}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: r + 4, backgroundColor: '#F5B841', opacity: glow, transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.03] }) }] }]} />
      <View style={{ width: w - 8, height: h - 8, borderRadius: r, borderWidth: Math.max(2, size * 0.015), borderColor: '#D89B2B', overflow: 'hidden', backgroundColor: '#3B1510' }}>
        <Image source={PHOTO} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        <View style={{ position: 'absolute', right: 6, bottom: 6, backgroundColor: 'rgba(59,21,16,0.85)', borderRadius: 8, paddingHorizontal: badge * 0.6, paddingVertical: 1, borderWidth: 1, borderColor: '#F5B841' }}>
          <Text style={{ color: '#F5B841', fontSize: badge, fontWeight: '800' }}>AI</Text>
        </View>
      </View>
    </View>
  );
}
