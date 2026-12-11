import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import React from 'react';

interface SceneData {
  scene_number: number;
  screen_narration: string;
  highlight_words: string[];
  visual_cue: string;
  tts_narration: string;
  start_frame: number;
  end_frame: number;
}

const scenes: SceneData[] = [
  {
    scene_number: 1,
    screen_narration: 'Bayangkan tahun 2027, AI bukan lagi sekadar asisten teks biasa.',
    highlight_words: ['2027', 'asisten', 'teks'],
    visual_cue: 'Animasi robot futuristik melayang dengan hologram teks digital.',
    tts_narration: 'Bayangkan tahun 2027, ey-ai bukan lagi sekadar asisten teks biasa.',
    start_frame: 0,
    end_frame: 134,
  },
  {
    scene_number: 2,
    screen_narration: 'Tool AI masa depan akan langsung membaca pikiran dan emosi pengguna.',
    highlight_words: ['baca', 'pikiran', 'emosi'],
    visual_cue: 'Close-up mata seseorang dengan pantulan kode biner warna biru.',
    tts_narration: 'Tool ey-ai masa depan akan langsung membaca pikiran dan emosi pengguna.',
    start_frame: 134,
    end_frame: 282,
  },
  {
    scene_number: 3,
    screen_narration: 'Agen otonom penuh bakal mengerjakan seluruh pekerjaan kantormu secara otomatis.',
    highlight_words: ['agen', 'otonom', 'otomatis'],
    visual_cue: 'Layar komputer mengetik sendiri dengan cepat tanpa sentuhan tangan.',
    tts_narration: 'Agen otonom penuh bakal mengerjakan seluruh pekerjaan kantormu secara otomatis.',
    start_frame: 282,
    end_frame: 416,
  },
  {
    scene_number: 4,
    screen_narration: 'Siapkah kamu menyambut revolusi teknologi ini? Komen pendapatmu!',
    highlight_words: ['revolusi', 'teknologi', 'Komen'],
    visual_cue: 'Teks ajakan interaksi dengan latar belakang kota masa depan.',
    tts_narration: 'Siapkah kamu menyambut revolusi teknologi ini? Komen pendapatmu!',
    start_frame: 416,
    end_frame: 526,
  },
];

export const CompID: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Background Grid Pattern
  const gridOffset = (frame * 0.5) % 40;

  // Find current scene
  const currentScene =
    scenes.find((s) => frame >= s.start_frame && frame < s.end_frame) ||
    scenes[scenes.length - 1];

  const sceneFrame = frame - currentScene.start_frame;

  // Entrance spring for visual focal point
  const focalSpring = spring({
    frame: sceneFrame,
    fps,
    config: { damping: 12 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#090D16',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      <Audio src={staticFile('narasi_id.mp3')} />

      {/* Cyber Grid Background */}
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(0, 245, 212, 0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0, 245, 212, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          backgroundPosition: `0px ${gridOffset}px`,
        }}
      />

      {/* ZONA TENGAH (Y: 400 - 1400px): Focal Point Visual */}
      <AbsoluteFill
        style={{
          top: 400,
          height: 1000,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Scene 1: Brain-Core / Wireframe 3D Minimalis */}
        {currentScene.scene_number === 1 && (
          <div
            style={{
              transform: `scale(${interpolate(focalSpring, [0, 1], [0.8, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })})`,
              opacity: interpolate(sceneFrame, [0, 15], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <svg width="300" height="300" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#00F5D4"
                strokeWidth="2"
                strokeOpacity="0.3"
                strokeDasharray="10 5"
                transform={`rotate(${frame * 0.5} 100 100)`}
              />
              <circle
                cx="100"
                cy="100"
                r="50"
                fill="none"
                stroke="#00F5D4"
                strokeWidth="3"
                strokeDasharray="314"
                strokeDashoffset={interpolate(sceneFrame, [0, 40], [314, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })}
              />
              <polygon
                points="100,40 140,110 60,110"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeOpacity="0.8"
                transform={`rotate(${frame * 0.2} 100 85)`}
              />
              <circle cx="100" cy="100" r="10" fill="#00F5D4" />
            </svg>
            <div
              style={{
                marginTop: 30,
                color: '#FFFFFF',
                fontSize: 48,
                fontWeight: 800,
                letterSpacing: '2px',
                textShadow: '0 0 20px rgba(0,245,212,0.6)',
              }}
            >
              PREDIKSI AI 2027
            </div>
          </div>
        )}

        {/* Scene 2: Neural Network Processor & Circuit Rings */}
        {currentScene.scene_number === 2 && (
          <div
            style={{
              transform: `scale(${interpolate(focalSpring, [0, 1], [0.8, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <svg width="320" height="320" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="70"
                fill="none"
                stroke="#00F5D4"
                strokeWidth="4"
                strokeDasharray="40 20 10 20"
                transform={`rotate(${frame * 1} 100 100)`}
              />
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                strokeOpacity="0.4"
                transform={`rotate(${-frame * 0.8} 100 100)`}
              />
              <rect
                x="70"
                y="70"
                width="60"
                height="60"
                rx="10"
                fill="none"
                stroke="#00F5D4"
                strokeWidth="3"
                transform={`rotate(${frame * 0.5} 100 100)`}
              />
              <circle cx="100" cy="100" r="15" fill="#FFFFFF" />
            </svg>
            <div
              style={{
                marginTop: 30,
                color: '#00F5D4',
                fontSize: 36,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '4px',
              }}
            >
              AGI & Emosi
            </div>
          </div>
        )}

        {/* Scene 3: The Symbiosis - Abstract Bridge */}
        {currentScene.scene_number === 3 && (
          <div
            style={{
              transform: `scale(${interpolate(focalSpring, [0, 1], [0.8, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <svg width="340" height="340" viewBox="0 0 200 200">
              <path
                d="M 30 100 Q 100 30 170 100 Q 100 170 30 100"
                fill="none"
                stroke="#00F5D4"
                strokeWidth="3"
                strokeDasharray="300"
                strokeDashoffset={interpolate(sceneFrame, [0, 50], [300, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })}
              />
              <circle cx="30" cy="100" r="12" fill="#FFFFFF" />
              <circle cx="170" cy="100" r="12" fill="#00F5D4" />
              <circle
                cx="100"
                cy="100"
                r={interpolate(Math.sin(frame * 0.1), [-1, 1], [20, 35], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeOpacity="0.5"
              />
            </svg>
            <div
              style={{
                marginTop: 30,
                color: '#FFFFFF',
                fontSize: 36,
                fontWeight: 700,
                letterSpacing: '2px',
              }}
            >
              Full Automation
            </div>
          </div>
        )}

        {/* Scene 4: Outro - Radar Sweep & Monogram */}
        {currentScene.scene_number === 4 && (
          <div
            style={{
              transform: `scale(${interpolate(focalSpring, [0, 1], [0.8, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <svg width="300" height="300" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#00F5D4"
                strokeWidth="2"
                strokeOpacity="0.4"
              />
              <circle
                cx="100"
                cy="100"
                r="40"
                fill="none"
                stroke="#00F5D4"
                strokeWidth="2"
                strokeOpacity="0.6"
              />
              <line
                x1="100"
                y1="100"
                x2={100 + 80 * Math.cos((frame * 0.05))}
                y2={100 + 80 * Math.sin((frame * 0.05))}
                stroke="#00F5D4"
                strokeWidth="4"
              />
              <circle cx="100" cy="100" r="8" fill="#FFFFFF" />
            </svg>
            <div
              style={{
                marginTop: 30,
                color: '#00F5D4',
                fontSize: 40,
                fontWeight: 800,
                letterSpacing: '3px',
              }}
            >
              THE FUTURE IS NOW
            </div>
          </div>
        )}
      </AbsoluteFill>

      {/* ZONA BAWAH (Y: 1400 - 1800px): Subtitle & Audio Waveform */}
      <AbsoluteFill
        style={{
          top: 1400,
          height: 400,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '0 80px',
        }}
      >
        {/* Subtitle Karaoke Style */}
        <div
          style={{
            fontSize: 44,
            fontWeight: 700,
            textAlign: 'center',
            lineHeight: 1.4,
            color: '#FFFFFF',
            textShadow: '0 0 15px rgba(0,245,212,0.6)',
            maxWidth: '900px',
          }}
        >
          {currentScene.screen_narration.split(' ').map((word, i) => {
            const cleanWord = word.replace(/[^a-zA-Z0-9]/g, '');
            const isHighlighted = currentScene.highlight_words.some(
              (hw) => hw.toLowerCase() === cleanWord.toLowerCase()
            );
            return (
              <span
                key={i}
                style={{
                  color: isHighlighted ? '#00F5D4' : '#FFFFFF',
                  marginRight: '12px',
                  display: 'inline-block',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>

        {/* Audio Waveform (EKG / Heartbeat Style) */}
        <div
          style={{
            marginTop: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          <svg width="800" height="80" viewBox="0 0 800 80">
            <path
              d={`M 0 40 ` + Array.from({ length: 40 }).map((_, idx) => {
                const x = (idx + 1) * 20;
                const waveFactor = Math.sin((frame + idx * 5) * 0.3) * 25;
                const isSpike = idx % 10 === 0 ? waveFactor * 1.8 : waveFactor * 0.3;
                return `L ${x} ${40 + isSpike}`;
              }).join(' ')}
              fill="none"
              stroke="#00F5D4"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                filter: 'drop-shadow(0 0 8px rgba(0,245,212,0.8))',
              }}
            />
          </svg>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};