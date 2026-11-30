import { AnimatePresence, motion, TargetAndTransition, Transition } from 'motion/react';
import { PetStageLevel } from '../../../types';
import {
  PetAnimState,
  PetFeedPropType,
  PetPlayPropType,
} from '../../../types/petAnimation';
import { FoxStageSpec } from './foxAnimations';

export function FoxStageAura({
  spec,
  animState,
  loopAllowed,
  accentHex,
}: {
  spec: FoxStageSpec;
  animState: PetAnimState;
  loopAllowed: boolean;
  accentHex: string;
}) {
  const isLevelUp = animState === 'levelUp';
  const isEvolve = animState === 'evolve';
  const showAura = spec.stageLevel >= 4 || isLevelUp || isEvolve;

  if (!showAura) return null;

  return (
    <motion.g
      style={{ transformOrigin: '100px 104px' }}
      animate={
        isEvolve
          ? { scale: [0.78, 1.36, 1.08], opacity: [0.15, 1, 0.5] }
          : isLevelUp
          ? { scale: [0.88, 1.24, 1], opacity: [0.25, 0.9, 0.4] }
          : loopAllowed
          ? { scale: [0.96, 1.04, 0.96], opacity: [0.4, 0.68, 0.4] }
          : { scale: 1, opacity: 0.45 }
      }
      transition={
        isEvolve
          ? { duration: 2.3, ease: 'easeInOut' }
          : isLevelUp
          ? { duration: 1.5, ease: 'easeInOut' }
          : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
      }
    >
      <circle cx="100" cy="104" r="76" fill={`url(#foxWarmAura-${accentHex.replace('#', '')})`} />
      {(spec.hasSpiritHalo || isLevelUp || isEvolve) && (
        <circle
          cx="100"
          cy="104"
          r={spec.hasSpiritHalo ? 70 : 65}
          fill="none"
          stroke="#D8AC5A"
          strokeWidth={spec.hasSpiritHalo ? '1.35' : '1.1'}
          strokeDasharray="6 6"
          strokeOpacity="0.6"
        />
      )}
    </motion.g>
  );
}

export function FoxTail({
  spec,
  animate,
  transition,
}: {
  spec: FoxStageSpec;
  animate: TargetAndTransition;
  transition: Transition;
}) {
  const isCub = spec.stageLevel === 1;
  const isYouthOrAbove = spec.stageLevel >= 3;
  const isAwakened = spec.stageLevel === 5;

  return (
    <motion.g
      style={{ transformOrigin: '120px 142px' }}
      animate={animate}
      transition={transition}
    >
      <g transform={`translate(120, 142) scale(${spec.tailScale}) translate(-120, -142)`}>
        {isCub ? (
          /* Stage 1 Cub: short, chubby rounded puff tail */
          <>
            <path
              d="M117 143 C133 145, 148 135, 148 120 C148 109, 138 104, 130 109 C124 114, 121 128, 117 143 Z"
              fill="#C76933"
            />
            <path
              d="M118 140 C132 141, 145 133, 145 121 C145 112, 137 107, 130 112 C125 116, 122 129, 118 140 Z"
              fill="#DF8446"
            />
            <circle cx="139" cy="116" r="7.5" fill="#FAF2E4" />
          </>
        ) : (
          /* Stage 2-5: progressively fuller plumed brush tail */
          <>
            <path
              d="M116 144 C138 148, 166 132, 166 105 C166 87, 150 78, 138 86 C130 92, 126 112, 118 134 Z"
              fill="#C76933"
            />
            <path
              d="M118 141 C138 143, 162 128, 161 104 C161 91, 149 83, 139 90 C131 96, 127 115, 119 135 Z"
              fill="#DF8446"
            />
            {isYouthOrAbove && (
              <path
                d="M150 96 C160 88, 167 95, 162 106 C158 103, 154 99, 150 96 Z"
                fill="#E79458"
              />
            )}
            {spec.stageLevel >= 4 && (
              <path
                d="M137 125 C149 124, 160 116, 163 105 C156 109, 147 118, 137 125 Z"
                fill="#E99A60"
                fillOpacity="0.65"
              />
            )}
            <path
              d="M145 86 C154 83, 164 92, 162 106 C156 109, 148 107, 144 101 C141 96, 142 89, 145 86 Z"
              fill={isAwakened ? '#FFF8E8' : '#FAF2E4'}
            />
            {isAwakened && (
              <path
                d="M148 92 C152 89, 158 92, 157 98"
                fill="none"
                stroke="#E8BE67"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )}
          </>
        )}
      </g>
    </motion.g>
  );
}

export function FoxHindLegs({ spec }: { spec: FoxStageSpec }) {
  return (
    <g transform={`translate(100, 156) scale(${spec.bodyScaleX}, ${spec.bodyScaleY}) translate(-100, -156)`}>
      <g id="hind-left-paw">
        <ellipse cx="72" cy="155" rx="13" ry="9" fill="#C96D36" />
        <ellipse cx="70" cy="157" rx="9.5" ry="6.5" fill="#FAF2E4" />
      </g>
      <g id="hind-right-paw">
        <ellipse cx="128" cy="155" rx="13" ry="9" fill="#C96D36" />
        <ellipse cx="130" cy="157" rx="9.5" ry="6.5" fill="#FAF2E4" />
      </g>
    </g>
  );
}

export function FoxBody({
  spec,
  equippedDecorId,
}: {
  spec: FoxStageSpec;
  equippedDecorId?: string | null;
}) {
  const stageLevel = spec.stageLevel;

  return (
    <g transform={`translate(100, 156) scale(${spec.bodyScaleX}, ${spec.bodyScaleY}) translate(-100, -156)`}>
      {/* Torso silhouette */}
      <path
        d="M72 152 C68 134, 76 112, 100 112 C124 112, 132 134, 128 152 C123 160, 112 162, 100 162 C88 162, 77 160, 72 152 Z"
        fill="#DF8446"
      />
      {/* Warm depth highlight */}
      <path
        d="M74 148 C74 134, 82 117, 100 117 C118 117, 126 134, 126 148 C122 156, 110 158, 100 158 C90 158, 78 156, 74 148 Z"
        fill="#E79358"
        fillOpacity="0.45"
      />

      {/* Fluffy Cream Chest Bib */}
      <path
        d="M84 118 C80 132, 85 153, 100 155 C115 153, 120 132, 116 118 C110 114, 90 114, 84 118 Z"
        fill="#FAF2E4"
      />
      <path
        d="M93 136 L100 144 L107 136"
        fill="none"
        stroke="#EADBC4"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Stage 4-5 refined shoulder/chest light markings */}
      {spec.hasShoulderMarkings && (
        <>
          <path
            d="M75 130 Q80 134 83 142"
            fill="none"
            stroke="#FAF2E4"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
          <path
            d="M125 130 Q120 134 117 142"
            fill="none"
            stroke="#FAF2E4"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
        </>
      )}

      {/* Stage 1-5 Neck Collar Progression (hidden when Knit Scarf covers neck) */}
      {equippedDecorId !== 'decor-starlight-scarf' && (
        <g id={`fox-collar-stage-${stageLevel}`}>
          {stageLevel === 1 && (
            <>
              <path
                d="M97 117 Q103 115 108 119"
                fill="none"
                stroke="#6E8E6A"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M107 119 C111 113, 117 114, 115 120 C112 122, 109 121, 107 119 Z"
                fill="#84A47D"
              />
            </>
          )}
          {stageLevel >= 2 && (
            <>
              <path
                d="M78 114 Q100 124 122 114"
                fill="none"
                stroke={stageLevel >= 4 ? '#4F6955' : '#73916F'}
                strokeWidth={stageLevel >= 4 ? '4.6' : '4'}
                strokeLinecap="round"
              />
              <path
                d="M92 119 C85 123, 84 129, 91 128 C95 127, 96 122, 92 119 Z"
                fill="#84A47D"
              />
              <path
                d="M108 119 C115 123, 116 129, 109 128 C105 127, 104 122, 108 119 Z"
                fill="#84A47D"
              />
              {stageLevel >= 3 && (
                <>
                  <circle cx="100" cy="121" r="3" fill="#FFFDF8" stroke="#D8AC5A" strokeWidth="1" />
                  <circle cx="88" cy="118" r="1.8" fill="#FFFDF8" />
                  <circle cx="112" cy="118" r="1.8" fill="#FFFDF8" />
                </>
              )}
              {stageLevel >= 4 && (
                <circle cx="100" cy="127" r="3.5" fill="#E3AE52" stroke="#9D6C2E" strokeWidth="1" />
              )}
              {stageLevel === 5 && (
                <path
                  d="M96 127 L100 132 L104 127"
                  fill="none"
                  stroke="#E8BE67"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              )}
            </>
          )}
        </g>
      )}

      {/* Equipped Decor: Starlight Knit Scarf on neck/chest */}
      {equippedDecorId === 'decor-starlight-scarf' && (
        <g id="decor-scarf">
          <path
            d="M75 114 Q100 126 125 114 C126 121, 122 125, 100 127 C78 125, 74 121, 75 114 Z"
            fill="#F2E9DA"
            stroke="#C9B79C"
            strokeWidth="1.2"
          />
          <path
            d="M107 123 L114 143 C110 146, 104 146, 101 143 L99 125 Z"
            fill="#EAE0CE"
            stroke="#C9B79C"
            strokeWidth="1.1"
          />
          <path
            d="M84 119 Q100 125 116 119"
            fill="none"
            stroke="#6E8D70"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="107.5" cy="136" r="1.8" fill="#D8AC5A" />
        </g>
      )}
    </g>
  );
}

export function FoxFrontPaws({
  spec,
  leftAnimate,
  rightAnimate,
}: {
  spec: FoxStageSpec;
  leftAnimate: TargetAndTransition;
  rightAnimate: TargetAndTransition;
}) {
  return (
    <g transform={`translate(100, 156) scale(${spec.pawScale}) translate(-100, -156)`}>
      <motion.g
        style={{ transformOrigin: '86px 132px' }}
        animate={leftAnimate}
        transition={{ duration: 0.9, ease: 'easeInOut' }}
      >
        <path
          d="M81 124 C77 136, 78 152, 83 158 C86 161, 91 160, 92 156 C94 148, 92 132, 90 124 Z"
          fill="#DF8446"
        />
        <ellipse cx="86" cy="157" rx="6.5" ry="4.8" fill="#FAF2E4" />
      </motion.g>

      <motion.g
        style={{ transformOrigin: '114px 132px' }}
        animate={rightAnimate}
        transition={{ duration: 0.9, ease: 'easeInOut' }}
      >
        <path
          d="M110 124 C108 132, 106 148, 108 156 C109 160, 114 161, 117 158 C122 152, 123 136, 119 124 Z"
          fill="#DF8446"
        />
        <ellipse cx="114" cy="157" rx="6.5" ry="4.8" fill="#FAF2E4" />
      </motion.g>
    </g>
  );
}

export function FoxEars({
  spec,
  leftAnimate,
  rightAnimate,
  transition,
}: {
  spec: FoxStageSpec;
  leftAnimate: TargetAndTransition;
  rightAnimate: TargetAndTransition;
  transition: Transition;
}) {
  return (
    <>
      <motion.g
        style={{ transformOrigin: '72px 66px' }}
        animate={leftAnimate}
        transition={transition}
      >
        <g transform={`translate(72, 66) scale(${spec.earScale}) translate(-72, -66)`}>
          <path d="M57 69 C52 46, 56 31, 66 28 C76 36, 84 52, 85 65 Z" fill="#B85C2A" />
          <path d="M59 68 C55 48, 58 34, 66 31 C74 38, 82 52, 83 64 Z" fill="#DF8446" />
          <path d="M63 63 C61 50, 63 40, 67 37 C72 43, 76 53, 77 62 Z" fill="#F4DEC9" />
          {spec.hasEarTufts && (
            <path
              d="M64 56 Q68 53 72 57"
              fill="none"
              stroke="#FAF2E4"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
        </g>
      </motion.g>

      <motion.g
        style={{ transformOrigin: '128px 66px' }}
        animate={rightAnimate}
        transition={transition}
      >
        <g transform={`translate(128, 66) scale(${spec.earScale}) translate(-128, -66)`}>
          <path d="M143 69 C148 46, 144 31, 134 28 C124 36, 116 52, 115 65 Z" fill="#B85C2A" />
          <path d="M141 68 C145 48, 142 34, 134 31 C126 38, 118 52, 117 64 Z" fill="#DF8446" />
          <path d="M137 63 C139 50, 137 40, 133 37 C128 43, 124 53, 123 62 Z" fill="#F4DEC9" />
          {spec.hasEarTufts && (
            <path
              d="M128 57 Q132 53 136 56"
              fill="none"
              stroke="#FAF2E4"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
        </g>
      </motion.g>
    </>
  );
}

export function FoxHeadBase({
  spec,
  blushOpacity,
}: {
  spec: FoxStageSpec;
  blushOpacity: number;
}) {
  return (
    <>
      <g>
        <path
          d="M55 88 C55 62, 74 51, 100 51 C126 51, 145 62, 145 88 C145 108, 125 119, 100 119 C75 119, 55 108, 55 88 Z"
          fill="#DF8446"
        />
        <ellipse cx="100" cy="67" rx="22" ry="11" fill="#E9975E" fillOpacity="0.45" />

        {/* Cream Cheek Fluff */}
        <path
          d="M55 89 C52 96, 56 105, 66 111 C78 117, 92 119, 100 119 C88 111, 82 98, 72 91 C65 86, 58 86, 55 89 Z"
          fill="#FAF2E4"
        />
        <path
          d="M145 89 C148 96, 144 105, 134 111 C122 117, 108 119, 100 119 C112 111, 118 98, 128 91 C135 86, 142 86, 145 89 Z"
          fill="#FAF2E4"
        />
        <ellipse cx="100" cy="105" rx="18" ry="13" fill="#FAF2E4" />

        {/* Stage 5 Awakening Forehead Star Crest */}
        {spec.hasForeheadCrest && (
          <path
            d="M100 58.5 L102 63.5 L107.5 65 L102 66.8 L100 72 L98 66.8 L92.5 65 L98 63.5 Z"
            fill="#E8BE67"
          />
        )}
      </g>

      {/* Cheek blush */}
      <motion.g animate={{ opacity: blushOpacity }} transition={{ duration: 0.25 }}>
        <ellipse cx="73" cy="99" rx="6.5" ry="3.6" fill="#E78E78" />
        <ellipse cx="127" cy="99" rx="6.5" ry="3.6" fill="#E78E78" />
      </motion.g>
    </>
  );
}

export function FoxEyesAndEyelids({
  eyeMode,
  gazeX,
  gazeY,
  isBlinking,
  browOffsetY,
}: {
  eyeMode: 'open' | 'squint' | 'sleep' | 'relaxed' | 'surprise';
  gazeX: number;
  gazeY: number;
  isBlinking: boolean;
  browOffsetY: number;
}) {
  return (
    <>
      <motion.g animate={{ y: browOffsetY }} transition={{ duration: 0.2 }}>
        <path
          d="M76 78 Q82 75.5 87 77.5"
          fill="none"
          stroke="#9D4E24"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M113 77.5 Q118 75.5 124 78"
          fill="none"
          stroke="#9D4E24"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </motion.g>

      {eyeMode === 'squint' && (
        <g id="eyes-squint">
          <path
            d="M74 90 Q82 82 90 90"
            fill="none"
            stroke="#3C281E"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M110 90 Q118 82 126 90"
            fill="none"
            stroke="#3C281E"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      )}

      {eyeMode === 'sleep' && (
        <g id="eyes-sleep">
          <path
            d="M74 90 Q82 95 90 90"
            fill="none"
            stroke="#3C281E"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M110 90 Q118 95 126 90"
            fill="none"
            stroke="#3C281E"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {(eyeMode === 'open' || eyeMode === 'relaxed' || eyeMode === 'surprise') && (
        <g id="eyes-open">
          {/* Left Eye */}
          <circle cx="82" cy="89" r={eyeMode === 'surprise' ? 7.8 : 7.2} fill="#FFFDF8" />
          <motion.g
            animate={{ x: gazeX * 2.6, y: gazeY * 2.0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          >
            <circle cx="82" cy="89.5" r={eyeMode === 'surprise' ? 5.8 : 5.5} fill="#3B251B" />
            <circle cx="80.2" cy="87.4" r="1.9" fill="#FFFDF8" />
            <circle cx="84.2" cy="91.4" r="0.9" fill="#FFFDF8" fillOpacity="0.85" />
          </motion.g>

          {/* Right Eye */}
          <circle cx="118" cy="89" r={eyeMode === 'surprise' ? 7.8 : 7.2} fill="#FFFDF8" />
          <motion.g
            animate={{ x: gazeX * 2.6, y: gazeY * 2.0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          >
            <circle cx="118" cy="89.5" r={eyeMode === 'surprise' ? 5.8 : 5.5} fill="#3B251B" />
            <circle cx="116.2" cy="87.4" r="1.9" fill="#FFFDF8" />
            <circle cx="120.2" cy="91.4" r="0.9" fill="#FFFDF8" fillOpacity="0.85" />
          </motion.g>

          {eyeMode === 'relaxed' && (
            <g>
              <path d="M74 87 Q82 84 90 87 L90 81 L74 81 Z" fill="#DF8446" />
              <path d="M110 87 Q118 84 126 87 L126 81 L110 81 Z" fill="#DF8446" />
            </g>
          )}

          {/* Eyelid blink shutter */}
          <motion.g
            style={{ transformOrigin: '100px 82px' }}
            animate={{ scaleY: isBlinking ? 1 : 0 }}
            transition={{ duration: 0.08 }}
          >
            <ellipse cx="82" cy="89" rx="8.2" ry="8.2" fill="#DF8446" />
            <path
              d="M74 90 Q82 94 90 90"
              fill="none"
              stroke="#3C281E"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <ellipse cx="118" cy="89" rx="8.2" ry="8.2" fill="#DF8446" />
            <path
              d="M110 90 Q118 94 126 90"
              fill="none"
              stroke="#3C281E"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </motion.g>
        </g>
      )}
    </>
  );
}

export function FoxMouth({
  animState,
  reducedMotion,
  loopAllowed,
}: {
  animState: PetAnimState;
  reducedMotion: boolean;
  loopAllowed: boolean;
}) {
  return (
    <>
      {/* Nose */}
      <path
        d="M95.5 98.5 C95.5 96.2, 104.5 96.2, 104.5 98.5 C104.5 101, 101.8 103.5, 100 103.5 C98.2 103.5, 95.5 101, 95.5 98.5 Z"
        fill="#4A3024"
      />
      <ellipse cx="98.8" cy="97.8" rx="1.6" ry="0.8" fill="#FFFDF8" fillOpacity="0.45" />

      <g id="mouth-group">
        {animState === 'feed' ? (
          <motion.g
            style={{ transformOrigin: '100px 106px' }}
            animate={
              reducedMotion
                ? { scaleY: 1 }
                : { scaleY: [0.3, 1.15, 0.25, 1.18, 0.3, 1.1, 0.25] }
            }
            transition={{ duration: 1.55, ease: 'easeInOut' }}
          >
            <ellipse cx="100" cy="108" rx="4.9" ry="4.3" fill="#9E483C" />
            <ellipse cx="100" cy="109.5" rx="3" ry="2" fill="#E3897B" />
          </motion.g>
        ) : animState === 'play' || animState === 'levelUp' || animState === 'evolve' ? (
          <g>
            <path
              d="M94 106 Q100 114 106 106 Z"
              fill="#9E483C"
              stroke="#4A3024"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <ellipse cx="100" cy="109" rx="2.8" ry="1.8" fill="#E3897B" />
          </g>
        ) : animState === 'sleep' ? (
          <motion.ellipse
            cx="100"
            cy="107.5"
            rx="2.1"
            ry="1.7"
            fill="#7D4C3B"
            animate={loopAllowed ? { scale: [0.85, 1.18, 0.85] } : { scale: 1 }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        ) : (
          <path
            d="M93 105.5 Q96.5 109.2 100 105.8 Q103.5 109.2 107 105.5"
            fill="none"
            stroke="#4A3024"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        )}
      </g>
    </>
  );
}

export function FoxHeadDecorLayer({ equippedDecorId }: { equippedDecorId?: string | null }) {
  if (equippedDecorId !== 'decor-sage-wreath') return null;
  return (
    <g id="decor-wreath">
      <path
        d="M74 56 Q100 47 126 56"
        fill="none"
        stroke="#5F7E62"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <ellipse cx="82" cy="52" rx="5" ry="2.6" transform="rotate(-18 82 52)" fill="#89A882" />
      <ellipse cx="100" cy="49" rx="5.5" ry="2.8" fill="#779873" />
      <ellipse cx="118" cy="52" rx="5" ry="2.6" transform="rotate(18 118 52)" fill="#89A882" />
      <circle cx="90" cy="51" r="3" fill="#FFFDF8" />
      <circle cx="90" cy="51" r="1.2" fill="#E3AE52" />
      <circle cx="110" cy="51" r="3" fill="#FFFDF8" />
      <circle cx="110" cy="51" r="1.2" fill="#E3AE52" />
    </g>
  );
}

export function FoxPropDecorLayer({
  equippedDecorId,
  loopAllowed,
}: {
  equippedDecorId?: string | null;
  loopAllowed: boolean;
}) {
  return (
    <>
      {equippedDecorId === 'decor-amber-lamp' && (
        <g transform="translate(26, 118)">
          <motion.circle
            cx="14"
            cy="20"
            r="22"
            fill="url(#foxLampWarmGlow)"
            animate={
              loopAllowed ? { opacity: [0.75, 1, 0.75], scale: [0.96, 1.05, 0.96] } : { opacity: 0.85 }
            }
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <ellipse cx="14" cy="44" rx="8" ry="2.5" fill="#7D5D43" />
          <rect x="12.5" y="29" width="3" height="15" rx="1.5" fill="#8C6B4F" />
          <path
            d="M5 29 C5 18, 23 18, 23 29 Z"
            fill="#F4C77B"
            stroke="#C78C3E"
            strokeWidth="1.4"
          />
          <circle cx="14" cy="26" r="3" fill="#FFF7DF" />
        </g>
      )}

      {equippedDecorId === 'decor-bamboo-fan' && (
        <g transform="translate(144, 128) rotate(12)">
          <path
            d="M12 32 L2 8 C8 2, 22 2, 28 8 Z"
            fill="#DCE5D8"
            stroke="#5E7A63"
            strokeWidth="1.3"
          />
          <line x1="12" y1="32" x2="7" y2="6" stroke="#859E84" strokeWidth="0.9" />
          <line x1="12" y1="32" x2="15" y2="5" stroke="#859E84" strokeWidth="0.9" />
          <line x1="12" y1="32" x2="22" y2="7" stroke="#859E84" strokeWidth="0.9" />
          <rect x="10.5" y="28" width="3" height="8" rx="1.5" fill="#A67E53" />
        </g>
      )}
    </>
  );
}

export function FoxSceneProps({
  animState,
  animTick,
  activeFood,
  activeToy,
  reducedMotion,
}: {
  animState: PetAnimState;
  animTick: number;
  activeFood: PetFeedPropType;
  activeToy: PetPlayPropType;
  reducedMotion: boolean;
}) {
  return (
    <>
      <AnimatePresence>
        {animState === 'feed' && (
          <motion.g
            key={`feed-prop-${animTick}`}
            initial={{ x: 56, y: 18, scale: 0.9, opacity: 0 }}
            animate={
              reducedMotion
                ? { x: 0, y: 0, scale: 0.9, opacity: [0, 1, 0] }
                : {
                    x: [56, 14, 0, 0, 0],
                    y: [18, -5, 0, 1, 0],
                    scale: [0.85, 1.05, 0.92, 0.52, 0],
                    opacity: [0, 1, 1, 0.9, 0],
                  }
            }
            exit={{ opacity: 0 }}
            transition={{ duration: 1.55, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 115px' }}
          >
            {activeFood === 'warm_milk' ? (
              <g transform="translate(88, 104)">
                <rect x="3" y="6" width="16" height="15" rx="4" fill="#FFFDF8" stroke="#B69B82" strokeWidth="1.3" />
                <ellipse cx="11" cy="7" rx="7" ry="2.2" fill="#D4B89B" />
                <path d="M19 9 C23 9, 23 16, 19 16" fill="none" stroke="#B69B82" strokeWidth="1.4" />
              </g>
            ) : activeFood === 'bamboo_bento' ? (
              <g transform="translate(86, 105)">
                <rect x="2" y="5" width="22" height="14" rx="4" fill="#6F8E72" stroke="#4D6850" strokeWidth="1.2" />
                <circle cx="9" cy="12" r="3.2" fill="#FFFDF8" />
                <circle cx="17" cy="12" r="2.8" fill="#DF9550" />
              </g>
            ) : (
              <g transform="translate(88, 105)">
                <circle cx="11" cy="11" r="9" fill="#E6BE8A" stroke="#BA874E" strokeWidth="1.4" />
                <circle cx="8.5" cy="9.5" r="1.3" fill="#B67E3E" />
                <circle cx="13.5" cy="12.5" r="1.2" fill="#B67E3E" />
                <circle cx="12.5" cy="8.5" r="1" fill="#D69B49" />
              </g>
            )}
          </motion.g>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {animState === 'play' && (
          <motion.g
            key={`play-prop-${animTick}`}
            initial={{ x: -55, y: 10, scale: 0.7, opacity: 0 }}
            animate={
              reducedMotion
                ? { x: 0, y: 0, scale: 1, opacity: [0, 1, 0] }
                : {
                    x: [-52, 40, -18, 28, 6],
                    y: [-10, -24, 2, -16, 0],
                    rotate: [0, 180, 320, 460, 540],
                    scale: [0.8, 1.05, 1, 1.05, 0.9],
                    opacity: [0, 1, 1, 1, 0],
                  }
            }
            exit={{ opacity: 0 }}
            transition={{ duration: 2.15, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 146px' }}
          >
            {activeToy === 'ceramic_bell' ? (
              <g transform="translate(89, 134)">
                <path
                  d="M11 2 C5 2, 2 7, 2 14 L20 14 C20 7, 17 2, 11 2 Z"
                  fill="#A9C7B7"
                  stroke="#5B7E6B"
                  strokeWidth="1.3"
                />
                <circle cx="11" cy="17" r="2.2" fill="#D8AC5A" />
              </g>
            ) : (
              <g transform="translate(89, 135)">
                <circle cx="11" cy="11" r="10" fill="#E7D8C3" stroke="#9F876D" strokeWidth="1.3" />
                <path d="M4 8 Q11 13 18 7" fill="none" stroke="#B6997B" strokeWidth="1.2" />
                <path d="M5 14 Q12 9 18 15" fill="none" stroke="#B6997B" strokeWidth="1.2" />
              </g>
            )}
          </motion.g>
        )}
      </AnimatePresence>
    </>
  );
}

export function FoxStageBadgeSymbol({ stageLevel }: { stageLevel: PetStageLevel }) {
  return (
    <title>{`暖心小狐狸 · 第 ${stageLevel} 阶段`}</title>
  );
}
