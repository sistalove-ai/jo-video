import React from 'react';
import {
  Audio,
  staticFile,
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from 'remotion';

interface SceneSegment {
  scene_number: number;
  screen_narration: string;
  highlight_words: string[];
  visual_cue: string;
  tts_narration: string;
  start_frame: number;
  end_frame: number;
}

const SCENES: SceneSegment[] = [
  {
    scene_number: 1,
    screen_narration: "Stop wasting your highest IQ hours on emails.",
    highlight_words: ["highest", "IQ", "emails"],
    visual_cue: "Close up of person aggressively closing an email tab",
    tts_narration: "Stop wasting your highest IQ hours on emails.",
    start_frame: 0,
    end_frame: 100,
  },
  {
    scene_number: 2,
    screen_narration: "Your brain is sharpest right after waking up.",
    highlight_words: ["sharpest", "waking", "up."],
    visual_cue: "Glowing brain icon pulsing on minimalist dark screen",
    tts_narration: "Your brain is sharpest right after waking up.",
    start_frame: 100,
    end_frame: 200,
  },
  {
    scene_number: 3,
    screen_narration: "Lock in for ninety minutes of pure deep work before checking your phone.",
    highlight_words: ["ninety", "minutes", "deep", "work"],
    visual_cue: "Countdown timer set to 90:00 ticking down",
    tts_narration: "Lock in for ninety minutes of pure deep work before checking your phone.",
    start_frame: 200,
    end_frame: 363,
  },
  {
    scene_number: 4,
    screen_narration: "Save this, try it tomorrow, and watch your daily output double.",
    highlight_words: ["Save", "this,", "output", "double."],
    visual_cue: "Bookmark icon bouncing with a checklist appearing",
    tts_narration: "Save this, try it tomorrow, and watch your daily output double.",
    start_frame: 363,
    end_frame: 504,
  },
];

export const CompEN: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Find active scene based on frame
  const currentScene = SCENES.find(
    (scene) => frame >= scene.start_frame && frame < scene.end_frame
  ) || SCENES[SCENES.length - 1];

  const sceneFrame = frame - currentScene.start_frame;

  return (
    <AbsoluteFill style={{ backgroundColor: '#18181B', fontFamily: 'Inter, sans-serif' }}>
      <Audio src={staticFile('narasi_en.mp3')} />

      {/* CENTER STAGE VISUALS */}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', top: -100 }}>
        {/* SCENE 1: Circular Focus Timer */}
        {currentScene.scene_number === 1 && (() => {
          const spr = spring({
            frame: sceneFrame,
            fps,
            config: { damping: 12 },
          });
          const scale = interpolate(spr, [0, 1], [0.8, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const opacity = interpolate(sceneFrame, [0, 15], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const progress = interpolate(sceneFrame, [0, 90], [0, 1382], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          return (
            <div style={{ transform: `scale(${scale})`, opacity, position: 'relative', width: 440, height: 440, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="440" height="440" style={{ transform: 'rotate(-90deg)', position: 'absolute' }}>
                <circle
                  cx="220"
                  cy="220"
                  r="220"
                  stroke="#27272A"
                  strokeWidth="16"
                  fill="none"
                />
                <circle
                  cx="220"
                  cy="220"
                  r="220"
                  stroke="#84CC16"
                  strokeWidth="16"
                  strokeDasharray="1382"
                  strokeDashoffset={1382 - progress}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <div style={{ color: '#FAFAFA', fontSize: 64, fontWeight: 800, zIndex: 2, letterSpacing: '-2px' }}>
                02:00:00
              </div>
            </div>
          );
        })()}

        {/* SCENE 2: Habit-Tracker Blocks */}
        {currentScene.scene_number === 2 && (() => {
          const gridColors = ["#27272A", "#84CC16", "#27272A", "#84CC16", "#84CC16", "#27272A", "#27272A", "#84CC16", "#27272A"];
          return (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, width: 580, height: 580 }}>
              {gridColors.map((defaultColor, index) => {
                const delay = index * 8;
                const blockFrame = Math.max(0, sceneFrame - delay);
                const spr = spring({
                  frame: blockFrame,
                  fps,
                  config: { damping: 10, stiffness: 120 },
                });
                const scale = interpolate(spr, [0, 1], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                
                // Color transition state
                const activeColor = blockFrame > 30 ? "#84CC16" : defaultColor;

                return (
                  <div
                    key={index}
                    style={{
                      backgroundColor: activeColor,
                      borderRadius: 24,
                      transform: `scale(${scale})`,
                      boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                    }}
                  />
                );
              })}
            </div>
          );
        })()}

        {/* SCENE 3: Animated Checkmarks */}
        {currentScene.scene_number === 3 && (() => {
          const spr = spring({
            frame: sceneFrame,
            fps,
            config: { damping: 8, stiffness: 150 },
          });
          const scale = interpolate(spr, [0, 0.5, 1], [0, 1.2, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          // Particle emission calculation
          const particleProgress = interpolate(sceneFrame, [0, 30], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          const particles = Array.from({ length: 8 }).map((_, i) => {
            const angle = (i * Math.PI * 2) / 8;
            const distance = particleProgress * 140;
            const x = Math.cos(angle) * distance;
            const y = Math.sin(angle) * distance;
            const pOpacity = interpolate(particleProgress, [0.5, 1], [1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return { x, y, opacity: pOpacity };
          });

          return (
            <div style={{ position: 'relative', width: 300, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {particles.map((p, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    width: 16,
                    height: 16,
                    backgroundColor: '#84CC16',
                    borderRadius: '50%',
                    transform: `translate(${p.x}px, ${p.y}px)`,
                    opacity: p.opacity,
                  }}
                />
              ))}
              <div
                style={{
                  width: 260,
                  height: 260,
                  backgroundColor: '#84CC16',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${scale})`,
                  boxShadow: '0 0 50px rgba(132, 204, 22, 0.4)',
                }}
              >
                <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            </div>
          );
        })()}

        {/* SCENE 4: Call to Action */}
        {currentScene.scene_number === 4 && (() => {
          const spr = spring({
            frame: sceneFrame,
            fps,
            config: { damping: 14, stiffness: 100 },
          });
          const translateY = interpolate(spr, [0, 1], [300, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const opacity = interpolate(sceneFrame, [0, 10], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          // High frequency kinetic shake on entry
          const shake = sceneFrame < 25 ? Math.sin(sceneFrame * 2.5) * 6 : 0;

          return (
            <div
              style={{
                width: 840,
                height: 280,
                backgroundColor: '#27272A',
                borderRadius: 36,
                border: '4px solid #84CC16',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `translateY(${translateY + shake}px)`,
                opacity,
                boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
              }}
            >
              <div style={{ color: '#FAFAFA', fontSize: 104, fontWeight: 900, letterSpacing: '4px' }}>
                LOCK IN
              </div>
            </div>
          );
        })()}
      </AbsoluteFill>

      {/* SUBTITLES AREA */}
      <AbsoluteFill style={{ top: 1380, height: 350, alignItems: 'center', padding: '0 60px' }}>
        <div
          style={{
            fontSize: 52,
            fontFamily: 'Inter, sans-serif',
            fontWeight: 800,
            textTransform: 'uppercase',
            textAlign: 'center',
            lineHeight: 1.3,
            textShadow: '3px 3px 0 #18181B, -3px -3px 0 #18181B, 3px -3px 0 #18181B, -3px 3px 0 #18181B, 0 4px 10px rgba(0,0,0,0.8)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '16px',
            maxWidth: 960,
          }}
        >
          {currentScene.screen_narration.split(' ').map((word, idx) => {
            // Clean punctuation for comparison with highlight words
            const cleanWord = word.replace(/[^a-zA-Z]/g, '');
            const isHighlighted = currentScene.highlight_words.some(
              (hw) => hw.toLowerCase() === cleanWord.toLowerCase()
            );

            return (
              <span
                key={idx}
                style={{
                  color: isHighlighted ? '#84CC16' : '#FAFAFA',
                  transform: isHighlighted ? 'scale(1.05)' : 'scale(1)',
                  display: 'inline-block',
                  transition: 'transform 0.2s ease',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* AUDIO WAVEFORM (Bottom Anchored) */}
      <AbsoluteFill style={{ top: 1820, height: 40, alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center', opacity: 0.6 }}>
          {Array.from({ length: 70 }).map((_, i) => {
            // Generate dynamic pulse effect based on frame and index
            const wave = Math.sin((frame + i * 4) * 0.15);
            const height = interpolate(wave, [-1, 1], [6, 38], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <div
                key={i}
                style={{
                  width: 6,
                  height: `${height}px`,
                  backgroundColor: '#84CC16',
                  borderRadius: 3,
                }}
              />
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};