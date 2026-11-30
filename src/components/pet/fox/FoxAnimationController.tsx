import { MotionConfig } from 'motion/react';
import React from 'react';

export {
  resolveFeedProp,
  resolvePlayProp,
  usePetAnimController,
} from '../../../hooks/usePetAnimController';

export function FoxAnimationController({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
