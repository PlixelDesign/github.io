import {Composition} from 'remotion';
import {CultoNoite} from './CultoNoite';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="CultoNoite"
    component={CultoNoite}
    durationInFrames={15 * 30}
    fps={30}
    width={1920}
    height={1080}
  />
);
