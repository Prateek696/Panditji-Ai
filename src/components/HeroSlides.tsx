import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Image, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

// Home top background: the user's 5 temple pictures, one at a time, with a soft fade between them.
// Change SLIDE_SECONDS to make it faster or slower.
export const SLIDE_SECONDS = 3;
const FADE_MS = 1000;

// Where to centre each picture when it is cut to the box: focusY 0 = top … 1 = bottom, focusX 0 = left … 1 = right (default middle).
const SLIDES: { src: number; focusY: number; focusX?: number }[] = [
  { src: require('../../assets/hero/1.jpg'), focusY: 0.5 }, // Kashi temple at dusk with bells
  { src: require('../../assets/hero/2.jpg'), focusY: 0.35 }, // South Indian gopuram
  { src: require('../../assets/hero/3.jpg'), focusY: 0.35 }, // golden temple on the Ganga at sunrise
  { src: require('../../assets/hero/4.jpg'), focusY: 0.45 }, // Ganga aarti
  { src: require('../../assets/hero/5.jpg'), focusY: 0.4 }, // temple seen through a carved arch
  { src: require('../../assets/hero/6.jpg'), focusY: 0.5, focusX: 0.34 }, // white temple lit purple at dusk, with fountains
  { src: require('../../assets/hero/7.jpg'), focusY: 0.5, focusX: 0.33 }, // Shivling abhishek with diyas
];

export default function HeroSlides({ height }: { height: number }) {
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState(0);
  // one fade value per picture, made once
  const [fades] = useState(() => SLIDES.map((_, i) => new Animated.Value(i === 0 ? 1 : 0)));

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    let alive = true;
    // People who turn on "reduce motion" see the first picture only.
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!alive || reduce) return;
      timer = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), SLIDE_SECONDS * 1000);
    });
    return () => { alive = false; if (timer) clearInterval(timer); };
  }, []);

  useEffect(() => {
    Animated.parallel(
      fades.map((v, i) => Animated.timing(v, { toValue: i === index ? 1 : 0, duration: FADE_MS, useNativeDriver: true })),
    ).start();
  }, [index, fades]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 &&
        SLIDES.map((s, i) => {
          // Cut the picture to fill the box, centred on its focus point.
          const r = Image.resolveAssetSource(s.src);
          const meta = { width: r?.width || width, height: r?.height || height };
          const scale = Math.max(width / meta.width, height / meta.height);
          const w = meta.width * scale;
          const h = meta.height * scale;
          const top = Math.min(0, Math.max(height - h, height / 2 - h * s.focusY));
          return (
            <Animated.Image
              key={i}
              source={s.src}
              accessible={false}
              style={{ position: 'absolute', width: w, height: h, left: Math.min(0, Math.max(width - w, width / 2 - w * (s.focusX ?? 0.5))), top, opacity: fades[i] }}
            />
          );
        })}

      {/* darker at the top and left so white text reads on any picture; fades into the page at the bottom */}
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="hsTop" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1C0A06" stopOpacity="0.55" />
            <Stop offset="0.3" stopColor="#1C0A06" stopOpacity="0.1" />
            <Stop offset="0.82" stopColor="#FFF8EE" stopOpacity="0" />
            <Stop offset="1" stopColor="#FFF8EE" stopOpacity="1" />
          </LinearGradient>
          <LinearGradient id="hsLeft" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#2A0E08" stopOpacity="0.7" />
            <Stop offset="0.55" stopColor="#2A0E08" stopOpacity="0.25" />
            <Stop offset="0.8" stopColor="#2A0E08" stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#hsLeft)" />
        <Rect x="0" y="0" width="100" height="100" fill="url(#hsTop)" />
      </Svg>

      {/* which picture is showing */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => <View key={i} style={[styles.dot, i === index && styles.dotOn]} />)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { position: 'absolute', bottom: 18, alignSelf: 'center', flexDirection: 'row', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#7A1F1F', opacity: 0.25 },
  dotOn: { width: 20, opacity: 0.85 },
});
