import { Composition } from 'remotion';
import { MyComposition } from './HelloWorld';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MyComp"
        component={MyComposition}
        durationInFrames={1093}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
