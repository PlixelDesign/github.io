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

// Versão na linguagem do "Amanhã tem mais": câmera 3D, letras que viram,
// forma dourada que se transforma de cena em cena. 60 fps.
const IGREJA = 'AD Industrial São Luiz';
const HORARIO = '18H';

export const FPS_V2 = 60;
const CENA = 4 * FPS_V2;
export const DURACAO_V2 = 5 * CENA + 2 * FPS_V2;

const GOLD = '#F2C46D';
const FONT = "'Inter Display', 'Inter', sans-serif";
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const suave = Easing.inOut(Easing.cubic);

// ---- Forma dourada: um único elemento que muda de estado a cada cena ----
type Forma = {x: number; y: number; w: number; h: number; raio: number; rot: number; borda: number; cheio: number; brilho: number};
const FORMAS: Forma[] = [
  {x: 960, y: 540, w: 26, h: 26, raio: 50, rot: 0, borda: 0, cheio: 1, brilho: 1}, // ponto
  {x: 960, y: 540, w: 1120, h: 1120, raio: 50, rot: 0, borda: 4, cheio: 0, brilho: 0.6}, // anel
  {x: 960, y: 760, w: 640, h: 8, raio: 4, rot: 0, borda: 0, cheio: 1, brilho: 0.8}, // linha
  {x: 960, y: 540, w: 780, h: 780, raio: 50, rot: 0, borda: 10, cheio: 0, brilho: 0.9}, // aro do relógio
  {x: 960, y: 540, w: 1020, h: 1020, raio: 0, rot: 45, borda: 3, cheio: 0, brilho: 0.4}, // losango
  {x: 960, y: 540, w: 22, h: 22, raio: 50, rot: 45, borda: 0, cheio: 1, brilho: 1}, // ponto final
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const FormaDourada: React.FC = () => {
  const frame = useCurrentFrame();
  const i = Math.min(Math.floor(frame / CENA), FORMAS.length - 1);
  const local = frame - i * CENA;
  // transição nos primeiros 0,8 s de cada cena
  const t = i === 0 ? 1 : interpolate(local, [0, 48], [0, 1], {...clamp, easing: suave});
  const a = FORMAS[Math.max(0, i - 1)];
  const b = FORMAS[i];
  const f = Object.fromEntries(Object.keys(b).map((k) => [k, lerp(a[k as keyof Forma], b[k as keyof Forma], t)])) as Forma;
  // no fim, o ponto abre em anel
  const abre = interpolate(frame, [5 * CENA + 20, 5 * CENA + 80], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const w = f.w + abre * 1400;
  const h = f.h + abre * 1400;
  const pulso = 0.85 + Math.sin(frame / 18) * 0.15;
  return (
    <div
      style={{
        position: 'absolute',
        left: f.x - w / 2,
        top: f.y - h / 2,
        width: w,
        height: h,
        borderRadius: `${f.raio}%`,
        transform: `rotate(${f.rot}deg)`,
        border: `${f.borda + abre * 3}px solid ${GOLD}`,
        background: `rgba(242,196,109,${f.cheio * (1 - abre)})`,
        boxShadow: `0 0 ${40 * f.brilho * pulso}px rgba(242,196,109,${0.7 * f.brilho}), inset 0 0 ${30 * f.brilho}px rgba(242,196,109,${0.3 * f.brilho})`,
        opacity: 1 - abre * 0.85,
        boxSizing: 'border-box',
      }}
    />
  );
};

// ---- Fundo ----
const Fundo: React.FC = () => {
  const frame = useCurrentFrame();
  // pulso de brilho no "CULTO DA NOITE"
  const destaque = interpolate(frame, [2 * CENA, 2 * CENA + 20, 2 * CENA + 90], [0, 1, 0.3], clamp);
  const respira = 0.8 + Math.sin(frame / 40) * 0.2;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 70% 60% at 50% 55%, rgba(242,170,90,${0.22 * respira + destaque * 0.25}) 0%, rgba(90,40,90,0.25) 40%, transparent 75%), linear-gradient(180deg, #05071A 0%, #0D1235 60%, #1C1033 100%)`,
      }}
    />
  );
};

const Poeira: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {new Array(50).fill(0).map((_, i) => {
        const r = ((i * 9301 + 49297) % 233280) / 233280;
        const y = 110 - ((frame * (0.08 + r * 0.25) + r * 120) % 120);
        const s = 1.5 + r * 3.5;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${(i * 137.5) % 100}%`,
              top: `${y}%`,
              width: s,
              height: s,
              borderRadius: '50%',
              background: GOLD,
              opacity: 0.15 + r * 0.4,
              boxShadow: `0 0 ${s * 4}px ${GOLD}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---- Câmera 3D: cena chega de longe girando de lado e sai passando pela câmera ----
const Camera3D: React.FC<{children: React.ReactNode; dur: number; lado?: 1 | -1; fim?: boolean}> = ({
  children,
  dur,
  lado = 1,
  fim = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ent = spring({frame, fps, config: {damping: 16, mass: 0.9, stiffness: 90}});
  const sai = fim ? 0 : interpolate(frame, [dur - 36, dur], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const z = (1 - ent) * -1800 + sai * 1400;
  const rotY = (1 - ent) * 40 * lado - sai * 30 * lado;
  const x = sai * -400 * lado;
  const blur = (1 - Math.min(ent, 1)) * 14 + sai * 22;
  return (
    <AbsoluteFill style={{perspective: 1400}}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          fontFamily: FONT,
          color: 'white',
          transform: `translateX(${x}px) translateZ(${z}px) rotateY(${rotY}deg)`,
          filter: `blur(${Math.max(0, blur)}px)`,
          opacity: interpolate(ent, [0, 0.3], [0, 1], clamp) * (1 - sai * 0.9),
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---- Letras que viram em 3D, uma por uma ----
const Vira: React.FC<{texto: string; delay?: number; passo?: number; style?: React.CSSProperties}> = ({
  texto,
  delay = 0,
  passo = 3,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', justifyContent: 'center', perspective: 800, ...style}}>
      {texto.split('').map((c, i) => {
        const s = spring({frame: frame - delay - i * passo, fps, config: {damping: 12, mass: 0.6}});
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              whiteSpace: 'pre',
              transform: `rotateX(${(1 - s) * -100}deg)`,
              transformOrigin: '50% 80%',
              opacity: interpolate(s, [0, 0.4], [0, 1], clamp),
            }}
          >
            {c}
          </span>
        );
      })}
    </div>
  );
};

// Entrada em pop suave: passa um pouco do tamanho e volta
const Pop: React.FC<{children: React.ReactNode; delay?: number; style?: React.CSSProperties}> = ({children, delay = 0, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - delay, fps, config: {damping: 11, mass: 0.7, stiffness: 120}});
  return (
    <div
      style={{
        transform: `scale(${interpolate(s, [0, 1], [0.6, 1])}) translateY(${(1 - s) * 40}px)`,
        opacity: interpolate(s, [0, 0.35], [0, 1], clamp),
        filter: `blur(${Math.max(0, (1 - s) * 10)}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ---- Cenas ----
const Cena1 = () => (
  <Camera3D dur={CENA}>
    <Pop style={{fontSize: 60, fontWeight: 500, letterSpacing: 3, opacity: 0.85}}>Foi bom estar na casa de Deus.</Pop>
    <Vira texto="E HOJE TEM MAIS." delay={30} style={{fontSize: 140, fontWeight: 900, letterSpacing: -2, marginTop: 10}} />
  </Camera3D>
);

const Cena2 = () => (
  <Camera3D dur={CENA} lado={-1}>
    <Pop style={{fontSize: 52, fontWeight: 600, letterSpacing: 20, color: GOLD}}>HOJE À NOITE</Pop>
    <Vira texto="VOLTA PRA" delay={12} style={{fontSize: 165, fontWeight: 900, letterSpacing: -4, lineHeight: 1}} />
    <Vira texto="CASA." delay={36} style={{fontSize: 165, fontWeight: 900, letterSpacing: -4, lineHeight: 1, color: GOLD}} />
  </Camera3D>
);

const Cena3 = () => (
  <Camera3D dur={CENA}>
    <Pop style={{fontSize: 56, fontWeight: 600, letterSpacing: 14, opacity: 0.85}}>DOMINGO</Pop>
    <Vira
      texto="CULTO DA NOITE"
      delay={10}
      passo={2}
      style={{fontSize: 200, fontWeight: 900, letterSpacing: -5, lineHeight: 1.05, textShadow: '0 0 60px rgba(242,196,109,0.4)'}}
    />
  </Camera3D>
);

const Cena4 = () => {
  const frame = useCurrentFrame();
  // ponteiro girando dentro do aro do relógio
  const ang = interpolate(frame, [0, CENA], [-120, 180], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <Camera3D dur={CENA} lado={-1}>
      <div
        style={{
          position: 'absolute',
          left: 960 - 3,
          top: 540 - 360,
          width: 6,
          height: 360,
          background: `linear-gradient(${GOLD}, transparent)`,
          transformOrigin: '50% 100%',
          transform: `rotate(${ang}deg)`,
          opacity: 0.35,
          borderRadius: 3,
        }}
      />
      <Pop delay={10} style={{fontSize: 300, fontWeight: 900, color: 'white', letterSpacing: -10, lineHeight: 1}}>
        {HORARIO}
      </Pop>
      <Pop delay={30} style={{fontSize: 44, fontWeight: 600, letterSpacing: 12, color: GOLD, marginTop: 10}}>
        HOJE · DOMINGO
      </Pop>
    </Camera3D>
  );
};

const Cena5 = () => (
  <Camera3D dur={CENA + 2 * FPS_V2} fim>
    <Vira texto="TRAGA ALGUÉM" delay={0} style={{fontSize: 130, fontWeight: 900, letterSpacing: -3, lineHeight: 1.05}} />
    <Vira texto="COM VOCÊ." delay={24} style={{fontSize: 130, fontWeight: 900, letterSpacing: -3, lineHeight: 1.05, color: GOLD}} />
    <Pop delay={70} style={{fontSize: 40, fontWeight: 600, letterSpacing: 12, marginTop: 60, opacity: 0.8}}>
      {IGREJA.toUpperCase()}
    </Pop>
  </Camera3D>
);

export const CultoNoiteV2: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 20, DURACAO_V2 - 30, DURACAO_V2], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{backgroundColor: '#05071A'}}>
      <AbsoluteFill style={{opacity: fade}}>
        <Fundo />
        <Poeira />
        <FormaDourada />
        {[Cena1, Cena2, Cena3, Cena4].map((C, i) => (
          <Sequence key={i} from={i * CENA} durationInFrames={CENA}>
            <C />
          </Sequence>
        ))}
        <Sequence from={4 * CENA}>
          <Cena5 />
        </Sequence>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
