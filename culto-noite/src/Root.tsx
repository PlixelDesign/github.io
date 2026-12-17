import {Composition} from 'remotion';
import {CultoNoite} from './CultoNoite';
import {CultoNoiteV2, DURACAO_V2, FPS_V2} from './CultoNoiteV2';
import {Cantata, DURACAO_CANTATA, FPS_CANTATA} from './Cantata';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="CultoNoite"
      component={CultoNoite}
      durationInFrames={15 * 30}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="CultoNoiteV2"
      component={CultoNoiteV2}
      durationInFrames={DURACAO_V2}
      fps={FPS_V2}
      width={1920}
      height={1080}
    />
    <Composition
      id="Cantata"
      component={Cantata}
      durationInFrames={DURACAO_CANTATA}
      fps={FPS_CANTATA}
      width={1080}
      height={1920}
    />
  </>
);
