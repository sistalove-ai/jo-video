import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

interface SceneData {
  scene_number: number;
  visual_title: string;
  visual_subtitle: string;
  narration_display: string;
  highlight_words: string[];
  narration_tts: string;
  start_frame: number;
  end_frame: number;
  duration_sec: number;
  storyboard: {
    scene_number: number;
    layout_type: string;
    pacing: string;
    hero_svg_concept: string;
    motion_choreography: string;
    accent_elements: string;
  };
}

const SCENES: SceneData[] = [
  {
    scene_number: 1,
    visual_title: 'Raih Berkah Jumat',
    visual_subtitle: 'Mandi Sunnah dan Wewangian',
    narration_display:
      'Jangan sia-siakan hari Jumat! Mulai dengan mandi sunnah dan memakai wewangian terbaik sebelum berangkat salat.',
    highlight_words: ['sia-siakan', 'Jumat', 'mandi', 'wewangian'],
    narration_tts:
      'Jangan sia-siakan hari Jumat! Mulai dengan mandi sunah dan memakai wewangian terbaik sebelum berangkat sholat.',
    start_frame: 0,
    end_frame: 237,
    duration_sec: 7.9,
    storyboard: {
      scene_number: 1,
      layout_type: 'hero_vector_center',
      pacing: 'medium_rhythmic',
      hero_svg_concept:
        'Vektor botol parfum attar kristal geometris 420x420px facets emas (#E5A93B).',
      motion_choreography:
        'Pop-scale botol parfum, tutup terbuka semburkan partikel aroma dan uap air.',
      accent_elements: 'Badge segi delapan Sunnah 01 dan siluet kubah masjid.',
    },
  },
  {
    scene_number: 2,
    visual_title: 'Kuku dan Al-Kahfi',
    visual_subtitle: 'Diterangi Cahaya Kebaikan',
    narration_display:
      'Kedua, sempatkan memotong kuku. Ketiga, baca Surat Al-Kahfi agar hidupmu disinari cahaya pengampunan sepanjang pekan.',
    highlight_words: ['memotong kuku', 'Al-Kahfi', 'cahaya'],
    narration_tts:
      'Kedua, sempatkan memotong kuku. Ketiga, baca Surat Al-Kahfi agar hidupmu disinari cahaya pengampunan sepanjang pekan.',
    start_frame: 237,
    end_frame: 540,
    duration_sec: 10.1,
    storyboard: {
      scene_number: 2,
      layout_type: 'bento_cards',
      pacing: 'slow_detailed',
      hero_svg_concept:
        'Komposisi 2 kartu bento: gunting kuku modern & Al-Quran di atas rehal kayu bercahaya.',
      motion_choreography:
        'Kartu atas slide dari kiri, kartu bawah slide dari kanan dengan pilar cahaya memancar.',
      accent_elements: 'Badge 02 & 03 sudut kartu, garis emas 1.5px.',
    },
  },
  {
    scene_number: 3,
    visual_title: 'Selawat dan Doa',
    visual_subtitle: 'Waktu Mustajab Menjelang Magrib',
    narration_display:
      'Keempat, perbanyak selawat kepada Nabi. Kelima, manfaatkan waktu mustajab menjelang magrib untuk memanjatkan doa hajatmu.',
    highlight_words: ['selawat', 'mustajab', 'doa'],
    narration_tts:
      'Keempat, perbanyak selawat kepada Nabi. Kelima, manfaatkan waktu mustajab menjelang magrib untuk memanjatkan doa hajatmu.',
    start_frame: 540,
    end_frame: 834,
    duration_sec: 9.8,
    storyboard: {
      scene_number: 3,
      layout_type: 'timeline_process',
      pacing: 'slow_detailed',
      hero_svg_concept:
        'Timeline vertikal emas: tasbih berputar melingkar dan tangan menengadah doa saat senja.',
      motion_choreography:
        'Garis timeline tumbuh ke bawah, tasbih berotasi, pendaran magrib menyinari tangan.',
      accent_elements: 'Penanda bintang 04 dan 05, partikel cahaya naik.',
    },
  },
  {
    scene_number: 4,
    visual_title: 'Amalkan dan Bagikan',
    visual_subtitle: 'Pahala Jariyah Menanti Anda',
    narration_display:
      'Amalannya sangat ringan, namun pahalanya melimpah ruah. Bagikan video ini dan amalkan mulai Jumat ini!',
    highlight_words: ['ringan', 'melimpah ruah', 'amalkan'],
    narration_tts:
      'Amalannya sangat ringan, namun pahalanya melimpah ruah. Bagikan video ini dan amalkan mulai Jumat ini!',
    start_frame: 834,
    end_frame: 1093,
    duration_sec: 8.63,
    storyboard: {
      scene_number: 4,
      layout_type: 'spotlight_quote_icon',
      pacing: 'slow_detailed',
      hero_svg_concept:
        'Emblem Bintang Segi Delapan (Rub el Hizb) raksasa dengan ikon sebar kebaikan jariyah.',
      motion_choreography:
        'Bintang ganda berputar berlawanan arah, sinar spotlight sweep, tombol CTA memantul.',
      accent_elements: 'Burst debu emas, badge call to action memandu aksi.',
    },
  },
];

// Subtitle highlighter
const renderHighlightedText = (
  text: string,
  highlightWords: string[]
): React.ReactNode[] => {
  const words = text.split(' ');
  return words.map((word, index) => {
    const cleanWord = word.replace(/[^a-zA-Z0-9-]/g, '').toLowerCase();
    const isHighlighted = highlightWords.some((hw) =>
      hw.toLowerCase().includes(cleanWord) || cleanWord.includes(hw.toLowerCase())
    );

    return (
      <span
        key={index}
        style={{
          color: isHighlighted ? '#FDE047' : '#FFFFFF',
          fontWeight: isHighlighted ? 800 : 500,
          textShadow: isHighlighted ? '0 0 16px rgba(253, 224, 71, 0.6)' : 'none',
          marginRight: '8px',
          display: 'inline-block',
        }}
      >
        {word}
      </span>
    );
  });
};

// SVG Octagram Icon
const OctagramBadge: React.FC<{
  numberText: string;
  size?: number;
  color?: string;
}> = ({ numberText, size = 64, color = '#E5A93B' }) => {
  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        <rect
          x="18"
          y="18"
          width="64"
          height="64"
          fill="rgba(229, 169, 59, 0.15)"
          stroke={color}
          strokeWidth="3.5"
          rx="6"
        />
        <rect
          x="18"
          y="18"
          width="64"
          height="64"
          fill="none"
          stroke={color}
          strokeWidth="3.5"
          rx="6"
          transform="rotate(45 50 50)"
        />
      </svg>
      <span
        style={{
          position: 'relative',
          color: '#FFFFFF',
          fontSize: size * 0.38,
          fontWeight: 900,
          fontFamily: 'sans-serif',
          letterSpacing: '-0.5px',
        }}
      >
        {numberText}
      </span>
    </div>
  );
};

// Visual Scenes Renderer
const renderSceneVisual = (
  scene: SceneData,
  localFrame: number,
  sceneDurationFrames: number,
  fps: number
): React.ReactNode => {
  const progress = Math.min(Math.max(localFrame / sceneDurationFrames, 0), 1);

  if (scene.scene_number === 1) {
    // SCENE 1: Hero Vector Center - Attar Crystal Perfume Bottle
    const bottleScaleSpring = spring({
      frame: localFrame,
      fps,
      config: { damping: 11, mass: 0.8, stiffness: 120 },
    });

    const capLift = interpolate(localFrame, [50, 80], [0, -38], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const mistOpacity = interpolate(localFrame, [60, 95], [0, 0.95], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const floatY = Math.sin(localFrame * 0.08) * 12;

    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Dome Background Silhouette */}
        <svg
          width="680"
          height="450"
          viewBox="0 0 680 450"
          style={{
            position: 'absolute',
            top: 20,
            opacity: 0.15,
            pointerEvents: 'none',
          }}
        >
          <path
            d="M 60,450 L 60,300 C 60,300 140,240 220,240 C 220,240 240,120 340,30 C 440,120 460,240 460,240 C 540,240 620,300 620,300 L 620,450 Z"
            fill="none"
            stroke="#E5A93B"
            strokeWidth="3"
            strokeDasharray="6 8"
          />
          <circle cx="340" cy="24" r="9" fill="#E5A93B" />
          <path d="M 340,6 L 340,0 M 336,3 L 344,3" stroke="#E5A93B" strokeWidth="2.5" />
        </svg>

        {/* Step Badge */}
        <div
          style={{
            position: 'absolute',
            top: 35,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: 'rgba(229, 169, 59, 0.14)',
            padding: '8px 24px',
            borderRadius: 30,
            border: '1.5px solid #E5A93B',
          }}
        >
          <OctagramBadge numberText="01" size={36} color="#E5A93B" />
          <span
            style={{
              color: '#FDE047',
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: '2px',
              textTransform: 'uppercase',
            }}
          >
            SUNNAH 01 &bull; MANDI & WEWANGIAN
          </span>
        </div>

        {/* Scent Mist & Water Droplets */}
        <svg
          width="480"
          height="240"
          viewBox="0 0 480 240"
          style={{
            position: 'absolute',
            top: 140,
            opacity: mistOpacity,
            transform: `translateY(${floatY * 0.5}px)`,
          }}
        >
          <defs>
            <radialGradient id="mistGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDE047" stopOpacity="0.8" />
              <stop offset="60%" stopColor="#E5A93B" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0F131A" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Swirling mist strokes */}
          <path
            d="M 240,220 C 220,170 160,140 180,90 C 200,40 270,30 260,10"
            fill="none"
            stroke="url(#mistGrad)"
            strokeWidth="18"
            strokeLinecap="round"
            strokeDasharray="40 120"
            strokeDashoffset={-localFrame * 4}
          />
          <path
            d="M 240,220 C 260,165 330,135 300,80 C 270,25 210,35 220,10"
            fill="none"
            stroke="url(#mistGrad)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray="30 90"
            strokeDashoffset={-localFrame * 3.5}
          />
          {/* Sparkling droplets */}
          {[
            { cx: 160, cy: 70, r: 5 },
            { cx: 320, cy: 60, r: 7 },
            { cx: 210, cy: 30, r: 4 },
            { cx: 280, cy: 40, r: 6 },
            { cx: 140, cy: 120, r: 5 },
            { cx: 340, cy: 110, r: 8 },
          ].map((d, i) => {
            const dropPulse = (Math.sin(localFrame * 0.15 + i) + 1) / 2;
            return (
              <circle
                key={i}
                cx={d.cx}
                cy={d.cy - (localFrame % 60) * 1.2}
                r={d.r * (0.8 + 0.4 * dropPulse)}
                fill="#FDE047"
                opacity={0.7 * dropPulse}
              />
            );
          })}
        </svg>

        {/* Hero Vector: Attar Bottle (420x420) */}
        <div
          style={{
            transform: `scale(${bottleScaleSpring}) translateY(${floatY}px)`,
            filter: 'drop-shadow(0 20px 35px rgba(229, 169, 59, 0.35))',
          }}
        >
          <svg width="420" height="420" viewBox="0 0 420 420">
            <defs>
              <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF2A3" />
                <stop offset="45%" stopColor="#E5A93B" />
                <stop offset="80%" stopColor="#9C6B1C" />
                <stop offset="100%" stopColor="#4A320A" />
              </linearGradient>
              <linearGradient id="crystalFacet" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.45)" />
                <stop offset="50%" stopColor="rgba(229, 169, 59, 0.2)" />
                <stop offset="100%" stopColor="rgba(15, 19, 26, 0.8)" />
              </linearGradient>
            </defs>

            {/* Base Shadow */}
            <ellipse cx="210" cy="385" rx="120" ry="18" fill="rgba(0,0,0,0.6)" />

            {/* Bottle Body - Octagonal Faceted Crystal */}
            <path
              d="M 130,220 L 150,360 L 270,360 L 290,220 L 250,180 L 170,180 Z"
              fill="url(#crystalFacet)"
              stroke="url(#goldGradient)"
              strokeWidth="4.5"
            />
            {/* Inner facet lines */}
            <polygon
              points="170,180 250,180 235,350 185,350"
              fill="rgba(253, 224, 71, 0.15)"
              stroke="url(#goldGradient)"
              strokeWidth="2.5"
            />
            <line x1="130" y1="220" x2="185" y2="350" stroke="#E5A93B" strokeWidth="2" opacity="0.6" />
            <line x1="290" y1="220" x2="235" y2="350" stroke="#E5A93B" strokeWidth="2" opacity="0.6" />

            {/* Center Sacred Medallion on Bottle */}
            <circle cx="210" cy="270" r="28" fill="#0F131A" stroke="url(#goldGradient)" strokeWidth="3" />
            <polygon
              points="210,248 217,263 232,270 217,277 210,292 203,277 188,270 203,263"
              fill="#FDE047"
            />

            {/* Bottle Neck */}
            <rect
              x="185"
              y="140"
              width="50"
              height="42"
              rx="4"
              fill="url(#goldGradient)"
              stroke="#FFF2A3"
              strokeWidth="2"
            />
            <line x1="185" y1="154" x2="235" y2="154" stroke="#4A320A" strokeWidth="2" />
            <line x1="185" y1="168" x2="235" y2="168" stroke="#4A320A" strokeWidth="2" />

            {/* Perfume Cap (Pops & lifts up at second 2) */}
            <g transform={`translate(0, ${capLift})`}>
              <path
                d="M 195,140 C 195,95 210,65 210,65 C 210,65 225,95 225,140 Z"
                fill="url(#goldGradient)"
                stroke="#FFF2A3"
                strokeWidth="2.5"
              />
              <circle cx="210" cy="62" r="14" fill="#FDE047" stroke="#9C6B1C" strokeWidth="2.5" />
              <circle cx="210" cy="62" r="6" fill="#FFFFFF" />
            </g>
          </svg>
        </div>
      </div>
    );
  }

  if (scene.scene_number === 2) {
    // SCENE 2: Bento Cards - Nail Clipper + Holy Quran Al-Kahf with light pillar
    const card1Slide = spring({
      frame: localFrame,
      fps,
      config: { damping: 14, stiffness: 100 },
    });
    const card2Slide = spring({
      frame: Math.max(0, localFrame - 45),
      fps,
      config: { damping: 14, stiffness: 100 },
    });

    const lightPillarPulse = (Math.sin(localFrame * 0.08) + 1) / 2;

    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 28,
          padding: '0 50px',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Bento Card: Potong Kuku */}
        <div
          style={{
            width: '100%',
            height: '280px',
            background: 'linear-gradient(135deg, rgba(26, 32, 44, 0.95), rgba(15, 19, 26, 0.98))',
            borderRadius: 28,
            border: '1.5px solid #E5A93B',
            boxShadow: '0 12px 30px rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            padding: '20px 36px',
            boxSizing: 'border-box',
            position: 'relative',
            overflow: 'hidden',
            transform: `translateX(${(1 - card1Slide) * -350}px)`,
            opacity: card1Slide,
          }}
        >
          {/* Background watermark number */}
          <span
            style={{
              position: 'absolute',
              right: 20,
              bottom: -15,
              fontSize: 160,
              fontWeight: 900,
              color: 'rgba(229, 169, 59, 0.05)',
              userSelect: 'none',
            }}
          >
            02
          </span>

          <OctagramBadge numberText="02" size={68} color="#E5A93B" />

          {/* Nail Clipper Vector Illustration */}
          <div style={{ marginLeft: 28, flexShrink: 0 }}>
            <svg width="150" height="150" viewBox="0 0 160 160">
              <defs>
                <linearGradient id="clipperMet" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="35%" stopColor="#E5A93B" />
                  <stop offset="70%" stopColor="#C48824" />
                  <stop offset="100%" stopColor="#5E4010" />
                </linearGradient>
              </defs>
              {/* Lower lever */}
              <path
                d="M 20,110 L 120,55 C 135,46 145,55 140,65 L 35,125 Z"
                fill="url(#clipperMet)"
                stroke="#FDE047"
                strokeWidth="2"
              />
              {/* Upper pressing lever */}
              <path
                d="M 25,115 L 125,40 C 132,35 140,40 138,48 L 40,110 Z"
                fill="#FDE047"
                opacity="0.9"
              />
              {/* Rivet pin */}
              <circle cx="125" cy="52" r="8" fill="#0F131A" stroke="#FFFFFF" strokeWidth="2.5" />
              {/* Clean spark indicator */}
              <path
                d="M 20,95 Q 10,85 15,75 Q 25,85 20,95 Z"
                fill="#FFFFFF"
                transform={`scale(${0.9 + 0.2 * Math.sin(localFrame * 0.2)})`}
              />
              <circle cx="15" cy="80" r="3" fill="#FDE047" />
            </svg>
          </div>

          <div style={{ marginLeft: 30 }}>
            <h3 style={{ margin: 0, fontSize: 36, fontWeight: 900, color: '#FFFFFF' }}>
              Memotong Kuku
            </h3>
            <p style={{ margin: '8px 0 0', fontSize: 22, color: '#CBD5E1', lineHeight: 1.4 }}>
              Kebersihan fitrah Jumat, membuang kotoran dan menjaga kesucian diri.
            </p>
          </div>
        </div>

        {/* Bottom Bento Card: Baca Al-Kahfi with Holy Light */}
        <div
          style={{
            width: '100%',
            height: '350px',
            background: 'linear-gradient(135deg, rgba(26, 32, 44, 0.95), rgba(15, 19, 26, 0.98))',
            borderRadius: 28,
            border: '1.5px solid #E5A93B',
            boxShadow: '0 12px 30px rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            padding: '24px 36px',
            boxSizing: 'border-box',
            position: 'relative',
            overflow: 'hidden',
            transform: `translateX(${(1 - card2Slide) * 350}px)`,
            opacity: card2Slide,
          }}
        >
          {/* Continuous vertical light pillar */}
          <div
            style={{
              position: 'absolute',
              left: 175,
              top: 0,
              width: 140,
              height: '100%',
              background:
                'linear-gradient(180deg, rgba(253, 224, 71, 0.35) 0%, rgba(229, 169, 59, 0.05) 100%)',
              filter: 'blur(16px)',
              pointerEvents: 'none',
              transform: `scaleX(${0.8 + 0.4 * lightPillarPulse})`,
            }}
          />

          <span
            style={{
              position: 'absolute',
              right: 20,
              bottom: -15,
              fontSize: 160,
              fontWeight: 900,
              color: 'rgba(229, 169, 59, 0.05)',
              userSelect: 'none',
            }}
          >
            03
          </span>

          <OctagramBadge numberText="03" size={68} color="#FDE047" />

          {/* Open Quran & Rehal Vector */}
          <div style={{ marginLeft: 20, flexShrink: 0, position: 'relative' }}>
            <svg width="190" height="190" viewBox="0 0 200 200">
              <defs>
                <linearGradient id="quranPaper" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFFBEB" />
                  <stop offset="50%" stopColor="#F5E6C8" />
                  <stop offset="100%" stopColor="#FFFBEB" />
                </linearGradient>
              </defs>

              {/* Wooden Rehal Stand (X cross) */}
              <polygon points="40,165 100,120 160,165 145,175 100,140 55,175" fill="#6B4226" />
              <polygon points="50,120 100,155 150,120 160,130 100,170 40,130" fill="#8B5A2B" />

              {/* Open Mushaf Pages */}
              <path
                d="M 100,115 C 75,95 40,105 28,112 L 32,60 C 48,50 80,48 100,68 Z"
                fill="url(#quranPaper)"
                stroke="#C48824"
                strokeWidth="2"
              />
              <path
                d="M 100,115 C 125,95 160,105 172,112 L 168,60 C 152,50 120,48 100,68 Z"
                fill="url(#quranPaper)"
                stroke="#C48824"
                strokeWidth="2"
              />

              {/* Book Spine */}
              <line x1="100" y1="68" x2="100" y2="120" stroke="#8B5A2B" strokeWidth="4" />

              {/* Kaligrafi lines imitation */}
              <line x1="45" y1="72" x2="88" y2="72" stroke="#4A320A" strokeWidth="2.5" strokeDasharray="6 3" />
              <line x1="45" y1="84" x2="88" y2="84" stroke="#4A320A" strokeWidth="2.5" strokeDasharray="5 2" />
              <line x1="45" y1="96" x2="85" y2="96" stroke="#4A320A" strokeWidth="2.5" strokeDasharray="7 2" />

              <line x1="112" y1="72" x2="155" y2="72" stroke="#4A320A" strokeWidth="2.5" strokeDasharray="6 3" />
              <line x1="112" y1="84" x2="155" y2="84" stroke="#4A320A" strokeWidth="2.5" strokeDasharray="5 2" />
              <line x1="115" y1="96" x2="155" y2="96" stroke="#4A320A" strokeWidth="2.5" strokeDasharray="7 2" />

              {/* Surah Header Emblem */}
              <rect x="50" y="55" width="35" height="9" fill="rgba(229, 169, 59, 0.4)" rx="2" />
              <rect x="115" y="55" width="35" height="9" fill="rgba(229, 169, 59, 0.4)" rx="2" />

              {/* Radiating Light Rays */}
              <g stroke="#FDE047" strokeWidth="2" opacity={0.6 + 0.4 * lightPillarPulse}>
                <line x1="100" y1="40" x2="100" y2="15" />
                <line x1="80" y1="45" x2="65" y2="25" />
                <line x1="120" y1="45" x2="135" y2="25" />
              </g>
            </svg>
          </div>

          <div style={{ marginLeft: 24, zIndex: 2 }}>
            <h3 style={{ margin: 0, fontSize: 36, fontWeight: 900, color: '#FDE047' }}>
              Surat Al-Kahfi
            </h3>
            <p style={{ margin: '8px 0 0', fontSize: 22, color: '#E2E8F0', lineHeight: 1.4 }}>
              Disinari cahaya kebaikan antara dua Jumat dan perlindungan dari fitnah Dajjal.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (scene.scene_number === 3) {
    // SCENE 3: Timeline Process - Selawat Beads & Munajat Magrib
    const lineGrowth = interpolate(localFrame, [0, 90], [0, 480], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const tasbihRotation = localFrame * 0.75;
    const magribGlow = (Math.sin(localFrame * 0.1) + 1) / 2;

    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 50px',
          boxSizing: 'border-box',
        }}
      >
        {/* Vertical Glowing Timeline Bar */}
        <div
          style={{
            position: 'absolute',
            left: 115,
            top: 70,
            width: 6,
            height: lineGrowth,
            background: 'linear-gradient(180deg, #FDE047 0%, #E5A93B 70%, rgba(229, 169, 59, 0.2) 100%)',
            boxShadow: '0 0 15px rgba(229, 169, 59, 0.8)',
            borderRadius: 3,
            zIndex: 1,
          }}
        />

        {/* Step 04: Selawat Block */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            marginBottom: 50,
            position: 'relative',
            zIndex: 2,
          }}
        >
          <OctagramBadge numberText="04" size={76} color="#E5A93B" />

          {/* Rotating Tasbih Orbit & Calligraphy Vector */}
          <div style={{ marginLeft: 25, position: 'relative', width: 140, height: 140 }}>
            <svg
              width="140"
              height="140"
              viewBox="0 0 140 140"
              style={{
                transform: `rotate(${tasbihRotation}deg)`,
                transformOrigin: 'center',
              }}
            >
              <ellipse
                cx="70"
                cy="70"
                rx="52"
                ry="44"
                fill="none"
                stroke="rgba(229, 169, 59, 0.25)"
                strokeWidth="2"
              />
              {/* Beads along ellipse */}
              {[...Array(14)].map((_, i) => {
                const angle = (i / 14) * 2 * Math.PI;
                const bx = 70 + 52 * Math.cos(angle);
                const by = 70 + 44 * Math.sin(angle);
                return (
                  <circle
                    key={i}
                    cx={bx}
                    cy={by}
                    r="6.5"
                    fill={i === 0 ? '#FDE047' : '#E5A93B'}
                    stroke="#0F131A"
                    strokeWidth="1.5"
                  />
                );
              })}
            </svg>
            {/* Center Heart/Peace Icon */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                color: '#FDE047',
                fontSize: 26,
              }}
            >
              &#9770;
            </div>
          </div>

          <div style={{ marginLeft: 20, flex: 1 }}>
            <h3 style={{ margin: 0, fontSize: 34, fontWeight: 900, color: '#FFFFFF' }}>
              Perbanyak Selawat
            </h3>
            <p style={{ margin: '6px 0 0', fontSize: 21, color: '#CBD5E1', lineHeight: 1.4 }}>
              10x balasan rahmat Allah untuk setiap 1 selawat kepada Baginda Nabi &lpar;&isin;&rpar;.
            </p>
          </div>
        </div>

        {/* Step 05: Doa Mustajab Magrib Block */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <OctagramBadge numberText="05" size={76} color="#FDE047" />

          {/* Praying Hands & Magrib Crescent Moon Vector */}
          <div
            style={{
              marginLeft: 25,
              position: 'relative',
              width: 140,
              height: 140,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="140" height="140" viewBox="0 0 140 140">
              <defs>
                <radialGradient id="sunsetGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#F97316" stopOpacity="0.8" />
                  <stop offset="70%" stopColor="#E5A93B" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#0F131A" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Twilight Warm Dusk Glow */}
              <circle
                cx="70"
                cy="70"
                r="60"
                fill="url(#sunsetGlow)"
                opacity={0.6 + 0.4 * magribGlow}
              />

              {/* Crescent Moon */}
              <path
                d="M 85,25 A 35,35 0 0 0 85,85 A 28,28 0 0 1 85,25 Z"
                fill="#FDE047"
              />

              {/* Dua Hands Silhouette */}
              <path
                d="M 50,115 C 48,95 40,78 48,70 C 53,65 58,72 60,82 L 67,82 C 67,70 72,63 76,70 C 82,80 75,95 72,115 Z"
                fill="#FFFFFF"
                opacity="0.9"
              />
              <path
                d="M 88,115 C 90,95 98,78 90,70 C 85,65 80,72 78,82 L 71,82 C 71,70 66,63 62,70 C 56,80 63,95 66,115 Z"
                fill="#FFF2A3"
                opacity="0.9"
              />
            </svg>
          </div>

          <div style={{ marginLeft: 20, flex: 1 }}>
            <h3 style={{ margin: 0, fontSize: 34, fontWeight: 900, color: '#FDE047' }}>
              Doa Menjelang Magrib
            </h3>
            <p style={{ margin: '6px 0 0', fontSize: 21, color: '#CBD5E1', lineHeight: 1.4 }}>
              Saat mustajab akhir Jumat, tidaklah seorang hamba memohon melainkan dikabulkan.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // SCENE 4: Spotlight Quote & CTA - Rub el Hizb Giant Emblem
  const outerRotate = localFrame * 0.3;
  const innerRotate = -localFrame * 0.45;
  const ctaScale = 1 + 0.05 * Math.sin(localFrame * 0.15);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Sweeping Spotlight Overlay */}
      <div
        style={{
          position: 'absolute',
          top: -20,
          width: '100%',
          height: '100%',
          background: `radial-gradient(ellipse at ${50 + Math.sin(localFrame * 0.05) * 25}% 30%, rgba(229, 169, 59, 0.22) 0%, rgba(15, 19, 26, 0) 70%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Floating Golden Burst Particles */}
      {[
        { x: -160, y: -120, s: 7 },
        { x: 180, y: -140, s: 9 },
        { x: -190, y: 130, s: 8 },
        { x: 170, y: 110, s: 10 },
      ].map((pt, idx) => {
        const floatShift = Math.sin(localFrame * 0.1 + idx) * 10;
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              transform: `translate(${pt.x}px, ${pt.y + floatShift}px)`,
              width: pt.s,
              height: pt.s,
              borderRadius: '50%',
              backgroundColor: '#FDE047',
              boxShadow: '0 0 12px #FDE047',
            }}
          />
        );
      })}

      {/* 3-Layer Rub el Hizb Geometric Emblem */}
      <div
        style={{
          position: 'relative',
          width: 380,
          height: 380,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Layer 1 - Outer Rotating Star */}
        <svg
          width="360"
          height="360"
          viewBox="0 0 200 200"
          style={{
            position: 'absolute',
            transform: `rotate(${outerRotate}deg)`,
          }}
        >
          <rect
            x="35"
            y="35"
            width="130"
            height="130"
            fill="none"
            stroke="#E5A93B"
            strokeWidth="3.5"
            rx="12"
          />
          <rect
            x="35"
            y="35"
            width="130"
            height="130"
            fill="none"
            stroke="#E5A93B"
            strokeWidth="3.5"
            rx="12"
            transform="rotate(45 100 100)"
          />
        </svg>

        {/* Layer 2 - Inner Counter-Rotating Star */}
        <svg
          width="290"
          height="290"
          viewBox="0 0 200 200"
          style={{
            position: 'absolute',
            transform: `rotate(${innerRotate}deg)`,
          }}
        >
          <rect
            x="45"
            y="45"
            width="110"
            height="110"
            fill="rgba(229, 169, 59, 0.12)"
            stroke="#FDE047"
            strokeWidth="2.5"
          />
          <rect
            x="45"
            y="45"
            width="110"
            height="110"
            fill="rgba(229, 169, 59, 0.12)"
            stroke="#FDE047"
            strokeWidth="2.5"
            transform="rotate(45 100 100)"
          />
        </svg>

        {/* Center Jariyah & Sharing Iconography */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="120" height="120" viewBox="0 0 100 100">
            {/* Circular Good Deeds Arrows */}
            <path
              d="M 50,15 A 35,35 0 0 1 85,50"
              fill="none"
              stroke="#FDE047"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <polygon points="85,42 93,54 80,54" fill="#FDE047" />

            <path
              d="M 50,85 A 35,35 0 0 1 15,50"
              fill="none"
              stroke="#FDE047"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <polygon points="15,58 7,46 20,46" fill="#FDE047" />

            {/* Glowing Star in Core */}
            <polygon
              points="50,30 55,43 69,45 58,55 61,69 50,61 39,69 42,55 31,45 45,43"
              fill="#FFFFFF"
              filter="drop-shadow(0 0 8px #FDE047)"
            />
          </svg>
        </div>
      </div>

      {/* Pulsing Action Callout */}
      <div
        style={{
          marginTop: 25,
          transform: `scale(${ctaScale})`,
          background: 'linear-gradient(90deg, #E5A93B 0%, #FDE047 50%, #E5A93B 100%)',
          padding: '16px 44px',
          borderRadius: 40,
          boxShadow: '0 8px 30px rgba(229, 169, 59, 0.5)',
        }}
      >
        <span
          style={{
            color: '#0F131A',
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: '1px',
          }}
        >
          BAGIKAN KEBAIKAN SEKARANG
        </span>
      </div>
    </div>
  );
};

// Main Composition Export
export const MyComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Find active scene
  const activeSceneIndex = SCENES.findIndex(
    (scene) => frame >= scene.start_frame && frame < scene.end_frame
  );
  const currentScene = SCENES[activeSceneIndex] || SCENES[SCENES.length - 1];

  const localFrame = frame - currentScene.start_frame;
  const sceneDurationFrames = currentScene.end_frame - currentScene.start_frame;

  // Scene transition fades
  const enterOpacity = interpolate(localFrame, [0, 15], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitOpacity = interpolate(
    localFrame,
    [sceneDurationFrames - 15, sceneDurationFrames],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  const sceneOpacity = Math.min(enterOpacity, exitOpacity);

  // Overall Timeline Progress (0 to 1080px)
  const progressWidth = (frame / 1093) * 1080;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0F131A',
        fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        color: '#FFFFFF',
        overflow: 'hidden',
      }}
    >
      {/* Background Audio Narration */}
      <Audio src={staticFile('narasi.mp3')} />

      {/* Subtle Geometric Background Pattern */}
      <svg
        width="1080"
        height="1920"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          opacity: 0.04,
          pointerEvents: 'none',
        }}
      >
        <defs>
          <pattern id="islamicGrid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path
              d="M 40,0 L 80,40 L 40,80 L 0,40 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <circle cx="40" cy="40" r="16" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#islamicGrid)" />
      </svg>

      {/* Top 10px Yellow Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${progressWidth}px`,
          height: 10,
          backgroundColor: '#E5A93B',
          boxShadow: '0 0 10px #FDE047',
          zIndex: 99,
        }}
      />

      {/* Top Hook Banner Permanen (top: 75px) */}
      <div
        style={{
          position: 'absolute',
          top: 75,
          left: 50,
          right: 50,
          height: 145,
          backgroundColor: 'rgba(15, 19, 26, 0.88)',
          border: '3.5px solid #FDE047',
          borderRadius: 24,
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.7), 0 0 25px rgba(253, 224, 71, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '10px 24px',
          boxSizing: 'border-box',
          zIndex: 90,
          backdropFilter: 'blur(8px)',
        }}
      >
        <div
          style={{
            fontSize: 50,
            fontWeight: 900,
            textAlign: 'center',
            letterSpacing: '1px',
            lineHeight: 1.15,
            textTransform: 'uppercase',
          }}
        >
          <span style={{ color: '#FDE047' }}>5 AMALAN JUMAT </span>
          <span style={{ color: '#FFFFFF' }}>PAHALA DERAS</span>
        </div>
      </div>

      {/* Scene Title Header */}
      <div
        style={{
          position: 'absolute',
          top: 250,
          left: 60,
          right: 60,
          textAlign: 'center',
          opacity: sceneOpacity,
          zIndex: 20,
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: 48,
            fontWeight: 900,
            color: '#E5A93B',
            textShadow: '0 2px 10px rgba(0,0,0,0.8)',
            letterSpacing: '0.5px',
          }}
        >
          {currentScene.visual_title}
        </h2>
        <p
          style={{
            margin: '6px 0 0',
            fontSize: 26,
            fontWeight: 600,
            color: '#CBD5E1',
            letterSpacing: '0.5px',
          }}
        >
          {currentScene.visual_subtitle}
        </p>
      </div>

      {/* Center Safe Zone Visual Content (top: 260px - bottom: 540px) */}
      <div
        style={{
          position: 'absolute',
          top: 360,
          bottom: 500,
          left: 40,
          right: 40,
          opacity: sceneOpacity,
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {renderSceneVisual(currentScene, localFrame, sceneDurationFrames, fps)}
      </div>

      {/* Bottom Subtitle Card Area (bottom: 190px) */}
      <div
        style={{
          position: 'absolute',
          bottom: 175,
          left: 55,
          right: 55,
          backgroundColor: 'rgba(15, 19, 26, 0.92)',
          border: '1.5px solid rgba(229, 169, 59, 0.45)',
          borderRadius: 24,
          padding: '24px 34px',
          boxShadow: '0 12px 35px rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(10px)',
          zIndex: 80,
          opacity: sceneOpacity,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          boxSizing: 'border-box',
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: 28,
            lineHeight: 1.45,
            textAlign: 'center',
          }}
        >
          {renderHighlightedText(
            currentScene.narration_display,
            currentScene.highlight_words
          )}
        </p>

        {/* Animated SVG Audio Waveform */}
        <div
          style={{
            marginTop: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            height: 32,
          }}
        >
          {[...Array(24)].map((_, i) => {
            const waveHeight =
              8 + 20 * Math.abs(Math.sin((frame * 0.22) + i * 0.35));
            return (
              <div
                key={i}
                style={{
                  width: 5,
                  height: `${waveHeight}px`,
                  backgroundColor: i % 2 === 0 ? '#E5A93B' : '#FDE047',
                  borderRadius: 3,
                  opacity: 0.85,
                  transition: 'height 0.05s ease',
                }}
              />
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};