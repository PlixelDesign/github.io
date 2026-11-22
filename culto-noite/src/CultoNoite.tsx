import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// Textos editáveis
const IGREJA = 'AD Industrial São Luiz';
const HORARIO = '18h';

const GOLD = '#F5C46B';
const FONT = "'Inter Display', 'Inter', sans-serif";

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Fundo: céu de fim de tarde escurecendo, com brilho dourado pulsando
const Fundo: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;
  const glowY = interpolate(t, [0, 1], [70, 55]);
  const pulse = 0.85 + Math.sin(frame / 25) * 0.15;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 90% 70% at 50% ${glowY}%, rgba(245,150,70,${0.45 * pulse}) 0%, rgba(120,50,90,0.35) 35%, transparent 70%), linear-gradient(180deg, #070A1C 0%, #10163A 55%, #2A1638 100%)`,
      }}
    />
  );
};

// Partículas de luz subindo devagar
const Particulas: React.FC = () => {
  const frame = useCurrentFrame();
  const dots = new Array(60).fill(0).map((_, i) => {
    const seed = (i * 9301 + 49297) % 233280;
    const r = seed / 233280;
    const x = (i * 137.5) % 100;
    const speed = 0.4 + r * 1.2;
    const size = 2 + r * 5;
    const y = 110 - ((frame * speed * 0.25 + r * 120) % 120);
    const op = 0.25 + Math.sin(frame / 15 + i) * 0.2 + r * 0.3;
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: `${x}%`,
          top: `${y}%`,
          width: size,
          height: size,
          borderRadius: '50%',
          background: GOLD,
          opacity: Math.max(0, op),
          boxShadow: `0 0 ${size * 4}px ${GOLD}`,
        }}
      />
    );
  });
  return <AbsoluteFill>{dots}</AbsoluteFill>;
};

// Linha de texto que entra subindo com blur e sai suavemente
const Linha: React.FC<{
  children: React.ReactNode;
  delay?: number;
  dur: number;
  style?: React.CSSProperties;
}> = ({children, delay = 0, dur, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - delay, fps, config: {damping: 200}, durationInFrames: 25});
  const out = interpolate(frame, [dur - 12, dur], [1, 0], clamp);
  return (
    <div
      style={{
        opacity: s * out,
        transform: `translateY(${(1 - s) * 60}px)`,
        filter: `blur(${(1 - s) * 12}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Centro: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill
    style={{
      justifyContent: 'center',
      alignItems: 'center',
      textAlign: 'center',
      fontFamily: FONT,
      color: 'white',
    }}
  >
    {children}
  </AbsoluteFill>
);

const Cena1: React.FC = () => (
  <Centro>
    <Linha dur={90} style={{fontSize: 64, fontWeight: 500, letterSpacing: 2, opacity: 0.9}}>
      O culto de hoje
    </Linha>
    <Linha dur={90} delay={12} style={{fontSize: 150, fontWeight: 900, letterSpacing: -4, lineHeight: 1}}>
      não termina <span style={{color: GOLD}}>aqui.</span>
    </Linha>
  </Centro>
);

const Cena2: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scale = interpolate(
    spring({frame, fps, config: {damping: 14, mass: 0.8}}),
    [0, 1],
    [1.4, 1]
  );
  const spacing = interpolate(frame, [0, 120], [40, 10], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const out = interpolate(frame, [108, 120], [1, 0], clamp);
  const lineW = interpolate(frame, [10, 40], [0, 520], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <Centro>
      <div style={{opacity: out, transform: `scale(${scale})`}}>
        <Linha dur={200} style={{fontSize: 56, fontWeight: 600, letterSpacing: 18, color: GOLD}}>
          HOJE À NOITE
        </Linha>
        <div
          style={{
            fontSize: 240,
            fontWeight: 900,
            letterSpacing: spacing,
            lineHeight: 0.95,
            textShadow: `0 0 60px rgba(245,196,107,0.45)`,
            opacity: interpolate(frame, [0, 10], [0, 1], clamp),
          }}
        >
          CULTO
          <br />
          DA NOITE
        </div>
        <div style={{height: 6, width: lineW, background: GOLD, margin: '30px auto 0', borderRadius: 3}} />
      </div>
    </Centro>
  );
};

const Cena3: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: frame - 8, fps, config: {damping: 10, mass: 0.7}});
  const out = interpolate(frame, [108, 120], [1, 0], clamp);
  return (
    <Centro>
      <div style={{opacity: out, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Linha dur={200} style={{fontSize: 70, fontWeight: 600, letterSpacing: 6}}>
          DOMINGO · HOJE
        </Linha>
        <div
          style={{
            fontSize: 360,
            fontWeight: 900,
            color: GOLD,
            lineHeight: 1,
            letterSpacing: -10,
            transform: `scale(${pop})`,
            textShadow: '0 0 80px rgba(245,196,107,0.55)',
          }}
        >
          {HORARIO}
        </div>
        <Linha dur={200} delay={25} style={{fontSize: 56, fontWeight: 500, opacity: 0.9}}>
          Não perca!
        </Linha>
      </div>
    </Centro>
  );
};

const Cena4: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [100, 120], [1, 0], clamp);
  return (
    <Centro>
      <div style={{opacity: fadeOut}}>
        <Linha dur={400} style={{fontSize: 120, fontWeight: 900, letterSpacing: -3, lineHeight: 1.05}}>
          Traga sua família.
        </Linha>
        <Linha dur={400} delay={15} style={{fontSize: 120, fontWeight: 900, letterSpacing: -3, lineHeight: 1.05, color: GOLD}}>
          Te esperamos!
        </Linha>
        <Linha dur={400} delay={35} style={{fontSize: 44, fontWeight: 600, letterSpacing: 10, marginTop: 60, opacity: 0.85}}>
          {IGREJA.toUpperCase()}
        </Linha>
      </div>
    </Centro>
  );
};

export const CultoNoite: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 15], [0, 1], clamp);
  return (
    <AbsoluteFill style={{backgroundColor: '#070A1C'}}>
      <AbsoluteFill style={{opacity: fadeIn}}>
        <Fundo />
        <Particulas />
        <Sequence durationInFrames={90}>
          <Cena1 />
        </Sequence>
        <Sequence from={90} durationInFrames={120}>
          <Cena2 />
        </Sequence>
        <Sequence from={210} durationInFrames={120}>
          <Cena3 />
        </Sequence>
        <Sequence from={330} durationInFrames={120}>
          <Cena4 />
        </Sequence>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
