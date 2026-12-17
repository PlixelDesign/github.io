import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// Story animado da arte "O Convidado Especial" (cantata infantil, 17/12).
// A arte é uma imagem única: o fundo começa desfocado e cada faixa de texto
// é revelada da versão nítida, em sequência. A batida da música entra em 2,2 s.
export const FPS_CANTATA = 30;
export const DURACAO_CANTATA = 20 * FPS_CANTATA;

const W = 1080;
const H = 1920;
const ARTE = staticFile('cantata.png');
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const s = (seg: number) => Math.round(seg * FPS_CANTATA);

// Faixas da arte (em px da imagem 1080x1920) e quando cada uma entra
const FAIXAS = [
  {nome: 'cena', y0: 700, y1: 1520, ent: s(0.3), dur: s(1.8), tipo: 'foco'},
  {nome: 'data', y0: 145, y1: 218, ent: s(1.1), dur: s(0.6), tipo: 'wipe'},
  {nome: 'cantata', y0: 250, y1: 400, ent: s(1.5), dur: s(0.6), tipo: 'wipe'},
  {nome: 'convidado', y0: 455, y1: 705, ent: s(2.2), dur: s(0.5), tipo: 'pop'},
  {nome: 'endereco', y0: 1525, y1: 1590, ent: s(3.4), dur: s(0.6), tipo: 'wipe'},
  {nome: 'rodape', y0: 1640, y1: 1790, ent: s(4.0), dur: s(0.7), tipo: 'sobe'},
] as const;

const Faixa: React.FC<{f: (typeof FAIXAS)[number]}> = ({f}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = interpolate(frame, [f.ent, f.ent + f.dur], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  // bordas de cima e de baixo esfumadas, para a faixa não virar um retângulo
  const pena = 45;
  const mascara = `linear-gradient(to bottom, transparent ${f.y0 - pena}px, black ${f.y0 + 10}px, black ${f.y1 - 10}px, transparent ${f.y1 + pena}px)`;
  let estilo: React.CSSProperties = {};
  if (f.tipo === 'wipe') {
    // revela da esquerda para a direita
    estilo = {clipPath: `inset(0px ${(1 - t) * W}px 0px 0px)`, opacity: t > 0 ? 1 : 0};
  } else if (f.tipo === 'pop') {
    const p = spring({frame: frame - f.ent, fps, config: {damping: 11, mass: 0.7, stiffness: 140}});
    const cy = (f.y0 + f.y1) / 2;
    estilo = {
      opacity: interpolate(p, [0, 0.3], [0, 1], clamp),
      transform: `scale(${interpolate(p, [0, 1], [1.25, 1])})`,
      transformOrigin: `540px ${cy}px`,
      filter: `blur(${Math.max(0, (1 - p) * 8)}px)`,
    };
  } else if (f.tipo === 'sobe') {
    estilo = {opacity: t, transform: `translateY(${(1 - t) * 30}px)`};
  } else {
    estilo = {opacity: t};
  }
  return <Img src={ARTE} style={{position: 'absolute', width: W, height: H, WebkitMaskImage: mascara, maskImage: mascara, ...estilo}} />;
};

// Brilho passando por "O CONVIDADO ESPECIAL", repetindo
const Reflexo: React.FC = () => {
  const frame = useCurrentFrame();
  const ciclo = s(5);
  const local = (frame - s(2.8)) % ciclo;
  if (frame < s(2.8)) return null;
  const x = interpolate(local, [0, s(1.1)], [-500, 1500], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: W,
        height: H,
        // máscara com a própria arte só na faixa do título: o brilho aparece onde é claro
        maskImage: `url(${ARTE})`,
        maskSize: `${W}px ${H}px`,
        maskMode: 'luminance',
        clipPath: 'inset(455px 0px 1215px 0px)',
        background: `linear-gradient(105deg, transparent ${x - 160}px, rgba(255,240,200,0.0) ${x - 120}px, rgba(255,240,200,0.75) ${x}px, rgba(255,240,200,0) ${x + 120}px, transparent ${x + 160}px)`,
        mixBlendMode: 'screen',
      }}
    />
  );
};

// Neve caindo
const Neve: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(90).fill(0).map((_, i) => {
        const r = ((i * 9301 + 49297) % 233280) / 233280;
        const r2 = ((i * 4271 + 1237) % 9973) / 9973;
        const tam = 2 + r * 6;
        const vel = 1.2 + r * 2.8;
        const y = ((frame * vel + r2 * H * 1.2) % (H + 100)) - 50;
        const x = (r2 * W + Math.sin(frame / 30 + i) * 25) % W;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: tam,
              height: tam,
              borderRadius: '50%',
              background: 'white',
              opacity: 0.35 + r * 0.5,
              filter: tam > 6 ? 'blur(1.5px)' : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Brilhos pulsando: chama da lamparina, luzes da árvore, mostrador do rádio
const LUZES = [
  {x: 22, y: 1085, r: 70, cor: '255,170,70', vel: 4.5, forca: 0.55}, // lamparina
  {x: 487, y: 1100, r: 95, cor: '255,210,120', vel: 22, forca: 0.35}, // mostrador do rádio
  {x: 775, y: 420, r: 18, cor: '255,220,150', vel: 9, forca: 0.8},
  {x: 850, y: 600, r: 16, cor: '255,220,150', vel: 11, forca: 0.8},
  {x: 705, y: 760, r: 16, cor: '255,220,150', vel: 7, forca: 0.8},
  {x: 900, y: 800, r: 18, cor: '255,220,150', vel: 13, forca: 0.8},
  {x: 820, y: 960, r: 16, cor: '255,220,150', vel: 8, forca: 0.8},
  {x: 965, y: 950, r: 14, cor: '255,220,150', vel: 10, forca: 0.8},
  {x: 760, y: 1080, r: 16, cor: '255,220,150', vel: 12, forca: 0.8},
  {x: 880, y: 1150, r: 14, cor: '255,220,150', vel: 6, forca: 0.8},
];

const Brilhos: React.FC = () => {
  const frame = useCurrentFrame();
  const entra = interpolate(frame, [s(0.5), s(2)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: entra}}>
      {LUZES.map((l, i) => {
        const pisca = 0.55 + 0.45 * Math.sin(frame / l.vel + i * 1.7) * (i === 0 ? Math.sin(frame / 2.3) * 0.5 + 0.5 : 1);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: l.x - l.r * 2,
              top: l.y - l.r * 2,
              width: l.r * 4,
              height: l.r * 4,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(${l.cor},${l.forca * pisca}) 0%, rgba(${l.cor},0) 60%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Ondas de som saindo do rádio, discretas, no ritmo da música
const Ondas: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < s(2.2)) return null;
  const periodo = s(1.4);
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen'}}>
      {[0, 1, 2].map((k) => {
        const local = (frame - s(2.2) + k * (periodo / 3)) % periodo;
        const t = local / periodo;
        const r = 200 + t * 420;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: 487 - r,
              top: 1020 - r * 0.75,
              width: r * 2,
              height: r * 1.5,
              borderRadius: '50%',
              border: '3px solid rgba(255,215,140,1)',
              opacity: (1 - t) * 0.22,
              filter: 'blur(2px)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const Cantata: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, DURACAO_CANTATA], [1.0, 1.08], {easing: Easing.inOut(Easing.sin)});
  const fade = interpolate(frame, [0, s(0.6), DURACAO_CANTATA - s(1.2), DURACAO_CANTATA], [0, 1, 1, 0], clamp);
  // empurrão de câmera na batida
  const batida = spring({frame: frame - s(2.2), fps: FPS_CANTATA, config: {damping: 9, stiffness: 200}});
  const soco = frame >= s(2.2) ? Math.sin(batida * Math.PI) * 0.015 : 0;
  // fundo desfocado vai clareando até a cena entrar em foco
  const fundoBlur = interpolate(frame, [0, s(2.2)], [22, 14], clamp);
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <AbsoluteFill style={{opacity: fade, transform: `scale(${zoom + soco})`, transformOrigin: '50% 45%'}}>
        <Img
          src={ARTE}
          style={{position: 'absolute', width: W, height: H, filter: `blur(${fundoBlur}px) brightness(0.7)`, transform: 'scale(1.04)'}}
        />
        {FAIXAS.map((f) => (
          <Faixa key={f.nome} f={f} />
        ))}
        {/* depois de tudo revelado, a arte inteira fica nítida */}
        <Img src={ARTE} style={{position: 'absolute', width: W, height: H, opacity: interpolate(frame, [s(4.6), s(5.6)], [0, 1], clamp)}} />
        <Brilhos />
        <Ondas />
        <Reflexo />
        <Neve />
      </AbsoluteFill>
      <Audio
        src={staticFile('cantata.mp3')}
        volume={(f) => interpolate(f, [DURACAO_CANTATA - s(2.5), DURACAO_CANTATA], [1, 0], clamp)}
      />
    </AbsoluteFill>
  );
};
