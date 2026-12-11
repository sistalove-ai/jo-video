import os
import re
import csv
import json
import time
import random
import asyncio
import subprocess
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import types
import edge_tts
from rich.console import Console
from rich.panel import Panel
from rich.table import Table
from rich.prompt import Prompt

# Setup Paths
BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent
SRC_DIR = PROJECT_ROOT / "src"
PUBLIC_DIR = PROJECT_ROOT / "public"
OUT_DIR = PROJECT_ROOT / "out"
REPLACES_FILE = BASE_DIR / "replaces_text.json"
HISTORY_CSV = OUT_DIR / "history_metadata.csv"
HISTORY_TXT = OUT_DIR / "history_metadata.txt"

load_dotenv(BASE_DIR / ".env")
console = Console()

# Daftar Prioritas Model Gemini (termasuk deteksi otomatis dari API jika dibutuhkan)
MODEL_PRIORITY = [
    "gemini-3.8-flash",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
]

DURATIONS = {
    "1": {
        "label": "30 Detik",
        "desc": "Ideal untuk Hook singkat TikTok, Reels & YouTube Shorts (FYP cepat)",
        "seconds": 30,
        "words": 65,
        "scenes": 4,
    },
    "2": {
        "label": "1 Menit (60 Detik)",
        "desc": "Pas untuk edukasi padat & storytelling lengkap 1 menit penuh",
        "seconds": 60,
        "words": 130,
        "scenes": 6,
    },
    "3": {
        "label": "1.5 Menit (90 Detik)",
        "desc": "Cocok untuk pembahasan mendalam 3-5 poin penting dengan visual variatif",
        "seconds": 90,
        "words": 195,
        "scenes": 8,
    },
    "4": {
        "label": "2 Menit (120 Detik)",
        "desc": "Format mini-dokumenter atau tutorial langkah demi langkah",
        "seconds": 120,
        "words": 260,
        "scenes": 10,
    },
    "5": {
        "label": "2.5 Menit (150 Detik)",
        "desc": "Durasi maksimal untuk analisis komprehensif & monetisasi konten panjang",
        "seconds": 150,
        "words": 325,
        "scenes": 12,
    },
}

VIDEO_STYLES = {
    "kinetic": {
        "name": "Kinetic Typography Pro",
        "desc": "Tipografi besar bertenaga (74-88px), spring physics tajam, sorotan kata kontras tinggi.",
    },
    "infographic": {
        "name": "Infografis & Data Motion",
        "desc": "Kartu glassmorphism, grafik SVG menggambar otomatis, progress ring, angka berhitung naik.",
    },
    "cinematic": {
        "name": "Storytelling Sinematik & Atmosferik",
        "desc": "Radial spotlight bergerak, partikel cahaya melayang, slow zoom kamera (Ken Burns).",
    },
    "hud": {
        "name": "Tech & HUD Futuristik",
        "desc": "Grid koordinat perspektif, corner brackets, indikator digital, garis pemindai scanline.",
    },
    "editorial": {
        "name": "Minimalist Editorial & Jurnal",
        "desc": "Tata letak majalah bersih, watermark nomor bab besar, garis pembatas dinamis.",
    },
    "whiteboard": {
        "name": "Whiteboard & Sketsa Tangan",
        "desc": "Garis vektor tergambar perlahan (strokeDashoffset), sorotan stabilo, tekstur kertas.",
    },
    "split": {
        "name": "Split-Screen Perbandingan",
        "desc": "Layar terbagi kontras (Mitos vs Fakta / Sebelum vs Sesudah) dengan ikon silang & centang.",
    },
    "sacred": {
        "name": "Geometric Sacred & Kaligrafi Modern",
        "desc": "Bintang segi delapan berputar lambat, lengkungan kubah minimalis, partikel emas.",
    },
    "blueprint": {
        "name": "Blueprint & Skematik Presisi",
        "desc": "Garis ukur arsitektur, sudut siku teknis, lingkaran orbit/radar, font monospace.",
    },
    "bento": {
        "name": "Bento Grid & Kartu Modular",
        "desc": "Kotak-kotak kartu modular sudut membulat yang muncul bergantian secara ritmis.",
    },
}

VISUAL_MODES = {
    "1": {
        "label": "Smart Auto-Match Niche",
        "desc": "Otomatis memilih 1 gaya visual utama yang paling pas dengan niche pilihan Anda.",
    },
    "2": {
        "label": "Random Curated Niche (Default)",
        "desc": "Mengacak dari 4 gaya terbaik yang tetap selaras dengan tema niche agar tidak membosankan.",
    },
    "3": {
        "label": "Full Random Surprise",
        "desc": "Mengacak bebas dari seluruh 10 gaya visual untuk tampilan segar dan eksperimental.",
    },
}

NICHES = {
    "1": {
        "name": "Edukasi Islami & Spiritual",
        "bg": "#0F131A",
        "accent": "#E5A93B",
        "text": "#FFFFFF",
        "style": "Elegan, bintang redup, orbit, dan kubah geometris",
        "styles": ["sacred", "cinematic", "editorial", "kinetic"],
    },
    "2": {
        "name": "Keuangan, Bisnis & Investasi",
        "bg": "#081C15",
        "accent": "#52B788",
        "text": "#FFFFFF",
        "style": "Profesional, grafik naik, kartu angka statistik, progress bar",
        "styles": ["infographic", "bento", "split", "kinetic"],
    },
    "3": {
        "name": "Teknologi, AI & Masa Depan",
        "bg": "#090D16",
        "accent": "#00F5D4",
        "text": "#FFFFFF",
        "style": "Futuristik, grid neon tipis, node jaringan, indikator digital",
        "styles": ["hud", "blueprint", "infographic", "kinetic"],
    },
    "4": {
        "name": "Psikologi, Self-Growth & Motivasi",
        "bg": "#F5F0E6",
        "accent": "#D97757",
        "text": "#1E293B",
        "style": "Terang minimalis ala jurnal modern, garis organik, editorial",
        "styles": ["kinetic", "editorial", "whiteboard", "split"],
    },
    "5": {
        "name": "Fakta Sejarah & Wawasan Dunia",
        "bg": "#1C1917",
        "accent": "#F59E0B",
        "text": "#FAFAF9",
        "style": "Klasik, garis waktu timeline, bingkai arsip, kompas",
        "styles": ["editorial", "cinematic", "blueprint", "kinetic"],
    },
    "6": {
        "name": "Kesehatan, Sains & Gaya Hidup",
        "bg": "#042F2E",
        "accent": "#FB7185",
        "text": "#FFFFFF",
        "style": "Segar, gelombang detak, lingkaran indikator, ikon bersih",
        "styles": ["split", "infographic", "bento", "whiteboard"],
    },
    "7": {
        "name": "Fakta Unik & Misteri (Storytelling)",
        "bg": "#121212",
        "accent": "#A855F7",
        "text": "#FFFFFF",
        "style": "Dramatis, spotlight redup, partikel melayang, waveform tajam",
        "styles": ["cinematic", "hud", "kinetic", "editorial"],
    },
    "8": {
        "name": "Hukum, Regulasi & Edukasi Warga",
        "bg": "#0F172A",
        "accent": "#D97706",
        "text": "#F8FAFC",
        "style": "Tegas, struktur poin berurutan, neraca minimalis",
        "styles": ["split", "editorial", "infographic", "kinetic"],
    },
    "9": {
        "name": "Parenting & Edukasi Anak",
        "bg": "#FFFBEB",
        "accent": "#0284C7",
        "text": "#1E293B",
        "style": "Cerah, ramah, sudut membulat pill, kartu tips keluarga",
        "styles": ["whiteboard", "bento", "split", "kinetic"],
    },
    "10": {
        "name": "Produktivitas & Manajemen Waktu",
        "bg": "#18181B",
        "accent": "#84CC16",
        "text": "#FAFAFA",
        "style": "Fokus tinggi, checklist dinamis, timer progres",
        "styles": ["bento", "whiteboard", "kinetic", "infographic"],
    },
    "11": {
        "name": "Fakta Sains & Luar Angkasa",
        "bg": "#0B091E",
        "accent": "#38BDF8",
        "text": "#FFFFFF",
        "style": "Orbit tata surya, skala perbandingan, partikel kosmik",
        "styles": ["blueprint", "cinematic", "hud", "infographic"],
    },
    "12": {
        "name": "Kuliner, Nutrisi & Fakta Makanan",
        "bg": "#1A2E1A",
        "accent": "#F97316",
        "text": "#FFF7ED",
        "style": "Hangat, komposisi bahan, lingkaran persentase nutrisi",
        "styles": ["bento", "split", "infographic", "whiteboard"],
    },
    "13": {
        "name": "Otomotif, Mesin & Teknik",
        "bg": "#111827",
        "accent": "#EF4444",
        "text": "#F9FAFB",
        "style": "Presisi mekanis, speedometer melengkung, spesifikasi teknis",
        "styles": ["blueprint", "hud", "infographic", "kinetic"],
    },
    "14": {
        "name": "Properti, Arsitektur & Desain",
        "bg": "#EAE5DC",
        "accent": "#2D6A4F",
        "text": "#1B4332",
        "style": "Estetik, garis cetak biru blueprint, bingkai simetris",
        "styles": ["blueprint", "editorial", "bento", "infographic"],
    },
    "15": {
        "name": "Karir, CV & Dunia Kerja",
        "bg": "#0A192F",
        "accent": "#FBBF24",
        "text": "#E2E8F0",
        "style": "Korporat modern, tangga karir, sorotan poin wawancara",
        "styles": ["kinetic", "split", "bento", "editorial"],
    },
    "16": {
        "name": "Lingkungan, Alam & Keberlanjutan",
        "bg": "#0D2818",
        "accent": "#4ADE80",
        "text": "#ECFDF5",
        "style": "Organik, daun geometris, grafik dampak ekosistem",
        "styles": ["bento", "infographic", "cinematic", "whiteboard"],
    },
    "17": {
        "name": "Filsafat, Stoikisme & Kebijaksanaan",
        "bg": "#141414",
        "accent": "#E2E8F0",
        "text": "#F8FAFC",
        "style": "Kontras tinggi, kutipan klasik berbingkai, animasi tenang",
        "styles": ["sacred", "editorial", "cinematic", "kinetic"],
    },
}

VOICES = {
    "1": {
        "label": "Pria - Ardi (Berwibawa & Tenang)",
        "desc": "Cocok untuk konten edukasi, bisnis, Islami, sejarah, dan fakta serius",
        "id": "id-ID-ArdiNeural",
        "fallback": "id-ID-GadisNeural",
    },
    "2": {
        "label": "Wanita - Gadis (Ramah & Ekspresif)",
        "desc": "Cocok untuk lifestyle, parenting, kuliner, kesehatan, dan storytelling santai",
        "id": "id-ID-GadisNeural",
        "fallback": "id-ID-ArdiNeural",
    },
}

SPEEDS = {
    "1": {
        "label": "Lambat (-15%)",
        "desc": "Pelafalan santai & jelas, cocok untuk renungan, spiritual, atau materi pemula",
        "rate": "-15%",
    },
    "2": {
        "label": "Normal (0% - Default)",
        "desc": "Kecepatan standar narator profesional, seimbang untuk semua jenis konten",
        "rate": "+0%",
    },
    "3": {
        "label": "Cepat (+15%)",
        "desc": "Ritme enerjik & padat informasi khas konten viral TikTok/Reels",
        "rate": "+15%",
    },
}

PAUSES = {
    "1": {
        "label": "Tanpa Jeda (0.0 detik)",
        "desc": "Narasi langsung menyambung cepat tanpa napas antar-slide",
        "sec": 0.0,
    },
    "2": {
        "label": "Jeda Singkat (0.4 detik)",
        "desc": "Ritme padat khas konten TikTok/Reels agar penonton tidak sempat scroll",
        "sec": 0.4,
    },
    "3": {
        "label": "Jeda Natural (0.7 detik - Default)",
        "desc": "Memberi ruang penonton mencerna poin & menikmati transisi animasi",
        "sec": 0.7,
    },
    "4": {
        "label": "Jeda Dramatis (1.2 detik)",
        "desc": "Cocok untuk konten edukasi mendalam, refleksi, atau storytelling emosional",
        "sec": 1.2,
    },
}

SCRIPT_MODES = {
    "1": {
        "label": "AI Auto-Generate dari Topik",
        "desc": "Cukup ketik 1 topik singkat, AI akan menyusun naskah & hook viral otomatis",
    },
    "2": {
        "label": "Custom Script Input Mode",
        "desc": "Tempel naskah buatan Anda sendiri (AI tidak akan mengubah kata-kata Anda)",
    },
}


class TextReplacer:
    def __init__(self, json_path: Path):
        self.json_path = json_path
        self.rules = self._load_rules()

    def _load_rules(self) -> dict:
        if not self.json_path.exists():
            default_rules = {
                "allah": "Alloh",
                "rasulullah": "Rosululloh",
                "insyaallah": "Insya Alloh",
                "sunnah": "sunah",
                "shalat": "sholat",
                "ramadhan": "Romadhon",
            }
            with open(self.json_path, "w", encoding="utf-8") as f:
                json.dump(default_rules, f, indent=2, ensure_ascii=False)
            return default_rules
        with open(self.json_path, "r", encoding="utf-8") as f:
            return json.load(f)

    def apply(self, text: str) -> tuple[str, int]:
        modified = text
        count = 0
        for target, replacement in self.rules.items():
            pattern = re.compile(r"\b" + re.escape(target) + r"\b", re.IGNORECASE)
            modified, n = pattern.subn(replacement, modified)
            count += n
        return modified, count


def clean_code_block(raw_text: str) -> str:
    fence = chr(96) * 3
    text = raw_text.strip()
    if fence in text:
        parts = text.split(fence)
        if len(parts) >= 3:
            code = parts[1]
            lines = code.splitlines()
            if lines and lines[0].strip().lower() in ("tsx", "typescript", "jsx", "javascript", "json", "ts", "js"):
                code = "\n".join(lines[1:])
            return code.strip()
    return text


def discover_available_flash_models(client: genai.Client) -> list[str]:
    """Mengambil daftar model Flash aktif langsung dari akun Gemini API pengguna sebagai cadangan."""
    discovered = []
    try:
        for m in client.models.list():
            name = getattr(m, "name", "") or ""
            short_name = name.replace("models/", "")
            methods = getattr(m, "supported_generation_methods", []) or []
            if "flash" in short_name.lower() and (not methods or "generateContent" in methods):
                discovered.append(short_name)
    except Exception:
        pass
    return discovered


def generate_with_fallback(client: genai.Client, contents: str, config: types.GenerateContentConfig = None) -> str:
    last_error = None
    candidates = list(MODEL_PRIORITY)

    # Tambahkan hasil deteksi otomatis dari API jika ada model baru/berbeda yang aktif di akun user
    for m in discover_available_flash_models(client):
        if m not in candidates:
            candidates.append(m)

    for model_name in candidates:
        for attempt in range(3):
            try:
                resp = client.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=config,
                )
                return resp.text
            except Exception as e:
                last_error = e
                err_str = str(e)
                if "404" in err_str or "NOT_FOUND" in err_str:
                    console.print(f"[dim]• Model {model_name} tidak tersedia di endpoint ini, mencoba model berikutnya...[/dim]")
                    break
                elif "503" in err_str or "429" in err_str or "UNAVAILABLE" in err_str or "RESOURCE_EXHAUSTED" in err_str:
                    wait_sec = (attempt + 1) * 2
                    console.print(f"[yellow]⚠ Model {model_name} sibuk/limit, mencoba ulang dalam {wait_sec}s...[/yellow]")
                    time.sleep(wait_sec)
                else:
                    console.print(f"[yellow]⚠ Kendala pada {model_name}: {err_str[:120]}[/yellow]")
                    break
    raise RuntimeError(f"Semua model AI gagal merespons. Error terakhir: {last_error}")


class ScriptwriterAgent:
    def __init__(self, client: genai.Client, replacer: TextReplacer):
        self.client = client
        self.replacer = replacer

    def run(self, mode: str, user_input: str, duration_cfg: dict, niche_cfg: dict) -> dict:
        console.print(Panel("[bold cyan]Agency 1: Scriptwriter Agent[/bold cyan] menyusun naskah & hook 3 detik pertama..."))
        words_per_scene = max(12, duration_cfg["words"] // duration_cfg["scenes"])

        if mode == "1":
            task_instruction = f"""
            Buat naskah video edukasi pendek berbahasa Indonesia tentang topik: "{user_input}".
            Target durasi total: {duration_cfg['label']} (sekitar {duration_cfg['words']} kata total).
            Pecah naskah menjadi TEPAT {duration_cfg['scenes']} adegan (masing-masing sekitar {words_per_scene} kata).
            ATURAN HOOK 3 DETIK PERTAMA (Adegan 1):
            - `top_hook_banner`: Judul singkat super kontras maksimal 5 kata KAPITAL untuk dipasang permanen di atas video (contoh: "RAHASIA BUAH NAGA MERAH" atau "JANGAN MINUM INI PAGI HARI").
            - Narasi adegan 1 WAJIB langsung membacakan kalimat pembuka/judul hook dengan kalimat pendek tegas agar langsung menarik perhatian.
            """
        else:
            task_instruction = f"""
            Gunakan naskah asli dari pengguna berikut ini TANPA mengubah kata-katanya sedikit pun:
            <custom_script>
            {user_input}
            </custom_script>
            Pecah naskah tersebut menjadi TEPAT {duration_cfg['scenes']} segmen adegan yang logis.
            Buat juga `top_hook_banner` (maksimal 5 kata KAPITAL) yang merangkum inti menarik dari naskah untuk dipasang di bagian atas layar.
            """

        prompt = f"""
        Anda adalah penulis naskah video pendek viral untuk niche {niche_cfg['name']}.
        {task_instruction}

        Keluarkan HANYA format JSON valid dengan struktur persis seperti ini:
        {{
          "title": "Judul Singkat Video",
          "top_hook_banner": "JUDUL KONTRAS ATAS LAYAR",
          "scenes": [
            {{
              "scene_number": 1,
              "visual_title": "Judul Utama Slide (maks 4 kata)",
              "visual_subtitle": "Subjudul Singkat (maks 6 kata)",
              "narration_display": "Teks narasi ejaan baku untuk subtitle di layar.",
              "highlight_words": ["kata1", "kata2"]
            }}
          ]
        }}
        """

        raw = generate_with_fallback(
            self.client,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                max_output_tokens=8192,
            ),
        )
        data = json.loads(clean_code_block(raw))

        total_replaced = 0
        for scene in data.get("scenes", []):
            display_text = scene.get("narration_display", "")
            tts_text, replaced_cnt = self.replacer.apply(display_text)
            scene["narration_tts"] = tts_text
            total_replaced += replaced_cnt

        console.print(f"[green]✓ Naskah selesai ({len(data.get('scenes', []))} adegan). Penyesuaian TTS: {total_replaced} kata.[/green]")
        return data


class AudioSyncAgent:
    def __init__(self, voice_cfg: dict, rate: str, pause_sec: float):
        self.voice_id = voice_cfg["id"]
        self.fallback_voice = voice_cfg["fallback"]
        self.rate = rate
        self.pause_sec = pause_sec

    def _get_mp3_duration(self, file_path: Path) -> float:
        try:
            from mutagen.mp3 import MP3
            audio = MP3(str(file_path))
            if audio.info and audio.info.length > 0:
                return float(audio.info.length)
        except Exception:
            pass

        try:
            cmd = [
                "ffprobe", "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                str(file_path),
            ]
            res = subprocess.run(cmd, capture_output=True, text=True)
            val = float(res.stdout.strip())
            if val > 0:
                return val
        except Exception:
            pass
        return 3.0

    async def _tts_with_retry(self, text: str, out_file: Path, is_hook: bool = False):
        pitch = "+4Hz" if is_hook else "+0Hz"
        rate = "+5%" if (is_hook and self.rate == "+0%") else self.rate

        for attempt in range(5):
            active_voice = self.voice_id if attempt < 3 else self.fallback_voice
            try:
                communicate = edge_tts.Communicate(text, active_voice, rate=rate, pitch=pitch)
                await communicate.save(str(out_file))
                if out_file.exists() and out_file.stat().st_size > 500:
                    return
            except Exception as e:
                if attempt == 4:
                    raise RuntimeError(f"Gagal membuat audio TTS setelah 5 percobaan: {e}")
                await asyncio.sleep(1.5 * (attempt + 1))

    def _pad_silence(self, in_file: Path, out_file: Path, pad_sec: float):
        if pad_sec <= 0.01:
            in_file.replace(out_file)
            return
        cmd = [
            "ffmpeg", "-y", "-i", str(in_file),
            "-af", f"apad=pad_dur={pad_sec}",
            "-ar", "24000", "-ac", "1", "-b:a", "48k",
            str(out_file),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            in_file.replace(out_file)
        else:
            in_file.unlink(missing_ok=True)

    def run(self, script_data: dict, duration_cfg: dict) -> dict:
        console.print(Panel("[bold cyan]Agency 2: Audio & Auto-Sync Agent[/bold cyan] merekam narasi & menghitung timing presisi..."))
        PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
        temp_dir = BASE_DIR / "temp_audio"
        temp_dir.mkdir(exist_ok=True)

        fps = 30
        scenes = script_data["scenes"]
        num_scenes = max(len(scenes), 1)
        min_scene_sec = duration_cfg["seconds"] / num_scenes

        current_frame = 0
        padded_files = []

        for idx, scene in enumerate(scenes):
            raw_mp3 = temp_dir / f"raw_{idx}.mp3"
            pad_mp3 = temp_dir / f"seg_{idx}.mp3"
            is_hook = idx == 0

            asyncio.run(self._tts_with_retry(scene["narration_tts"], raw_mp3, is_hook=is_hook))
            time.sleep(1.0)

            speech_sec = self._get_mp3_duration(raw_mp3)
            target_sec = max(speech_sec + self.pause_sec, min_scene_sec)
            extra_pad = max(0.0, target_sec - speech_sec)

            self._pad_silence(raw_mp3, pad_mp3, extra_pad)
            actual_sec = self._get_mp3_duration(pad_mp3)

            seg_frames = max(int(round(actual_sec * fps)), 45)
            scene["start_frame"] = current_frame
            scene["end_frame"] = current_frame + seg_frames
            scene["duration_sec"] = round(seg_frames / fps, 2)
            current_frame += seg_frames
            padded_files.append(pad_mp3)

            console.print(
                f"  • Adegan {idx+1}: suara {speech_sec:.1f}s -> durasi slide [bold]{scene['duration_sec']}s[/bold] ({seg_frames} frames)"
            )

        concat_list = temp_dir / "concat.txt"
        with open(concat_list, "w", encoding="utf-8") as f:
            for pf in padded_files:
                safe_path = str(pf.resolve()).replace("\\", "/")
                f.write(f"file '{safe_path}'\n")

        final_mp3 = PUBLIC_DIR / "narasi.mp3"
        cmd_concat = [
            "ffmpeg", "-y", "-f", "concat", "-safe", "0",
            "-i", str(concat_list),
            "-c", "copy", str(final_mp3),
        ]
        res = subprocess.run(cmd_concat, capture_output=True, text=True)
        if res.returncode != 0:
            with open(final_mp3, "wb") as outfile:
                for pf in padded_files:
                    with open(pf, "rb") as infile:
                        outfile.write(infile.read())

        for pf in padded_files:
            pf.unlink(missing_ok=True)
        concat_list.unlink(missing_ok=True)
        try:
            temp_dir.rmdir()
        except Exception:
            pass

        script_data["total_frames"] = max(current_frame, 90)
        script_data["fps"] = fps
        console.print(
            f"[green]✓ Audio public/narasi.mp3 selesai. Total durasi: {script_data['total_frames']/fps:.1f} detik ({script_data['total_frames']} frames).[/green]"
        )
        return script_data


class StoryboardArchitectAgent:
    def __init__(self, client: genai.Client):
        self.client = client

    def run(self, script_data: dict, niche_cfg: dict, visual_style: dict) -> dict:
        console.print(Panel("[bold cyan]Agency 3: AI Storyboard Architect[/bold cyan] merancang visual unik tiap slide sesuai durasi & naskah..."))

        scenes_summary = []
        for s in script_data["scenes"]:
            scenes_summary.append({
                "scene_number": s["scene_number"],
                "duration_sec": s["duration_sec"],
                "visual_title": s["visual_title"],
                "visual_subtitle": s["visual_subtitle"],
                "narration": s["narration_display"],
            })

        prompt = f"""
        Anda adalah Lead Storyboard Artist untuk video motion graphics vertikal (1080x1920).
        Niche: {niche_cfg['name']}
        Gaya Visual Utama: {visual_style['name']} ({visual_style['desc']})
        Palet Warna: BG {niche_cfg['bg']}, Aksen {niche_cfg['accent']}, Teks {niche_cfg['text']}

        Berikut adalah daftar adegan beserta DURASI AKTUAL (detik) dan NASKAH masing-masing:
        {json.dumps(scenes_summary, ensure_ascii=False)}

        TUGAS WAJIB:
        Rancang storyboard visual yang BERBEDA DAN UNIK untuk SETIAP adegan (jangan pernah memakai komposisi/objek yang sama pada dua adegan berurutan):
        1. **Adegan 1 (Visual Hook 3 Detik Pertama)**: Wajib berupa objek vektor 2D berukuran besar (420x420px) yang sangat mencolok dan langsung memvisualisasikan topik (misalnya: buah yang terbelah dua dengan percikan sari, gelas yang dituangi minuman, grafik roket menembus batas, otak bercahaya, dsb.).
        2. **Variasi Layout Antar-Slide**: Gunakan komposisi berbeda tiap slide dari pilihan berikut:
           - `hero_vector_center` (Ilustrasi objek utama detail di tengah + badge angka)
           - `split_comparison` (Perbandingan kiri vs kanan / sebelum vs sesudah / salah vs benar)
           - `bento_cards` (2-3 kartu modular dengan ikon SVG mini & poin kunci)
           - `animated_chart_gauge` (Grafik garis/batang naik atau lingkaran persentase beranimasi)
           - `timeline_process` (Alur langkah 1 -> 2 -> 3 terhubung garis animasi)
           - `spotlight_quote_icon` (Ikon simbolik besar bercahaya + tipografi berlapis)
        3. **Penyesuaian Durasi (`duration_sec`)**:
           - Jika `duration_sec < 4.5`: Gunakan `pacing = "fast_punchy"` (1 objek fokus utama, animasi masuk cepat 12 frame, efek scale-pop).
           - Jika `4.5 <= duration_sec <= 8.0`: Gunakan `pacing = "medium_rhythmic"` (2-3 elemen bertahap muncul mengikuti ritme kalimat).
           - Jika `duration_sec > 8.0`: Gunakan `pacing = "slow_detailed"` (ilustrasi multi-lapisan dengan animasi berkelanjutan seperti rotasi orbit, gelombang, atau progres bertahap agar layar tidak pernah diam).

        Keluarkan HANYA format JSON valid:
        {{
          "storyboards": [
            {{
              "scene_number": 1,
              "layout_type": "hero_vector_center",
              "pacing": "medium_rhythmic",
              "hero_svg_concept": "Deskripsi detail bentuk vektor SVG spesifik yang harus digambar sesuai naskah slide ini",
              "motion_choreography": "Cara objek masuk, bergerak selama durasi slide, dan bertransisi keluar",
              "accent_elements": "Elemen pendukung seperti badge angka, panah, atau partikel"
            }}
          ]
        }}
        """

        raw = generate_with_fallback(
            self.client,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                max_output_tokens=8192,
            ),
        )
        sb_data = json.loads(clean_code_block(raw))
        sb_map = {item["scene_number"]: item for item in sb_data.get("storyboards", [])}

        for scene in script_data["scenes"]:
            s_num = scene["scene_number"]
            sb = sb_map.get(s_num, {
                "scene_number": s_num,
                "layout_type": "hero_vector_center",
                "pacing": "medium_rhythmic",
                "hero_svg_concept": f"Ilustrasi vektor tematik untuk {scene['visual_title']}",
                "motion_choreography": "Zoom in halus dengan rotasi aksen lembut",
                "accent_elements": "Garis bingkai geometris dan indikator nomor slide",
            })
            scene["storyboard"] = sb
            console.print(
                f"  • Slide {s_num} ({scene['duration_sec']}s) -> [bold yellow]{sb['layout_type']}[/bold yellow] | {sb['hero_svg_concept'][:65]}..."
            )

        console.print("[green]✓ Storyboard unik untuk seluruh slide selesai disusun.[/green]")
        return script_data


class ArtDirectorAgent:
    def __init__(self, client: genai.Client):
        self.client = client

    def run(self, script_data: dict, niche_cfg: dict, visual_style: dict) -> str:
        console.print(Panel(f"[bold cyan]Agency 4: Art Director Agent[/bold cyan] menyelaraskan gaya [yellow]{visual_style['name']}[/yellow] dengan storyboard..."))
        prompt = f"""
        Anda adalah Art Director motion graphics senior untuk Remotion React.
        Tema Niche: {niche_cfg['name']}
        Gaya Visual Terpilih: {visual_style['name']} ({visual_style['desc']})
        Palet Warna: BG {niche_cfg['bg']}, Aksen {niche_cfg['accent']}, Teks {niche_cfg['text']}
        Top Hook Banner Permanen: "{script_data.get('top_hook_banner', '')}"

        Ringkasan Storyboard Per Slide:
        {json.dumps([{"scene": s["scene_number"], "dur": s["duration_sec"], "sb": s["storyboard"]} for s in script_data["scenes"]], ensure_ascii=False)}

        Buat arahan teknis 6 poin untuk developer Remotion TSX agar setiap slide tampil sangat variatif dan memukau:
        1. Implementasi Top Hook Header permanen di atas (`top: 80px`) berhuruf KAPITAL kontras Kuning (`#FDE047`) & Putih (`#FFFFFF`) agar terbaca tanpa suara.
        2. Penerapan gaya visual `{visual_style['name']}` pada latar belakang dinamis (partikel/grid/orbit yang bergerak pelan sepanjang video).
        3. Panduan menggambar ilustrasi SVG kustom berbeda pada tiap slide sesuai `hero_svg_concept` dan `layout_type` di storyboard.
        4. Penyesuaian kecepatan animasi (`spring` & `interpolate`) berdasarkan nilai `pacing` dan `duration_sec` masing-masing slide.
        5. Safe Zone TikTok/Reels/Shorts (`top >= 230px` untuk konten tengah, `bottom <= 1680px` untuk subtitle).
        6. Subtitle dinamis dengan sorotan `highlight_words` dan equalizer audio SVG di bawahnya.
        """
        raw = generate_with_fallback(self.client, contents=prompt)
        console.print("[green]✓ Arahan artistik & teknis selesai disusun.[/green]")
        return raw.strip()


class RemotionCoderAgent:
    def __init__(self, client: genai.Client):
        self.client = client

    def update_root_tsx(self, total_frames: int, fps: int = 30):
        SRC_DIR.mkdir(parents=True, exist_ok=True)
        root_code = f"""import {{ Composition }} from 'remotion';
import {{ MyComposition }} from './HelloWorld';

export const RemotionRoot: React.FC = () => {{
  return (
    <>
      <Composition
        id="MyComp"
        component={{MyComposition}}
        durationInFrames={{{total_frames}}}
        fps={{{fps}}}
        width={{1080}}
        height={{1920}}
      />
    </>
  );
}};
"""
        with open(SRC_DIR / "Root.tsx", "w", encoding="utf-8") as f:
            f.write(root_code)

    def run(self, script_data: dict, niche_cfg: dict, visual_style: dict, design_brief: str, error_feedback: str = "") -> str:
        console.print(Panel("[bold cyan]Agency 5: Remotion Developer Agent[/bold cyan] menulis kode TSX multi-storyboard..."))
        self.update_root_tsx(script_data["total_frames"], script_data["fps"])

        fix_note = ""
        if error_feedback:
            fix_note = f"""
            PERHATIAN! Kode sebelumnya gagal kompilasi dengan error berikut:
            {error_feedback}
            Perbaiki kesalahan sintaksis atau tipe tersebut hingga kode 100% valid!
            """

        prompt = f"""
        Tulis kode React TypeScript (.tsx) lengkap siap pakai untuk Remotion (1080x1920, {script_data['fps']} fps, total {script_data['total_frames']} frames).
        {fix_note}

        Spesifikasi Wajib:
        1. Ekspor komponen utama: `export const MyComposition: React.FC = () => {{ ... }}`
        2. Import HANYA dari `'react'` dan `'remotion'` (`AbsoluteFill`, `Audio`, `interpolate`, `spring`, `staticFile`, `useCurrentFrame`, `useVideoConfig`). DILARANG mengimpor library eksternal seperti lucide-react. Gunakan SVG inline murni.
        3. Sertakan `<Audio src={{staticFile('narasi.mp3')}} />`.
        4. Palet Warna & Gaya:
           - Background: `{niche_cfg['bg']}`
           - Accent: `{niche_cfg['accent']}`
           - Text: `{niche_cfg['text']}`
           - Visual Style: `{visual_style['name']}`
        5. **Top Hook Banner Permanen (`top: 75px`)**:
           - Tampilkan kotak header mencolok di bagian atas layar berisi teks `{script_data.get('top_hook_banner', script_data.get('title', ''))}` dalam huruf KAPITAL tebal (`fontSize: 52`, `fontWeight: 900`), warna **Kuning Terang (`#FDE047`)** & **Putih (`#FFFFFF`)** dengan latar gelap semi-transparan dan border kuning `#FDE047` agar langsung terbaca saat video ditonton tanpa suara.
        6. **Visual Unik Per Slide Sesuai Storyboard (`renderSceneVisual`)**:
           - Buat fungsi/switch komponen `renderSceneVisual(scene, localFrame, sceneDurationFrames)` yang menggambar ilustrasi SVG dan tata letak **BERBEDA UNTUK SETIAP `scene_number`** sesuai objek `storyboard` masing-masing!
           - Slide 1 wajib menampilkan ilustrasi vektor besar (`width: 420, height: 420`) dengan animasi *spring bounce* kuat di 3 detik pertama.
           - Slide berikutnya wajib berganti-ganti tata letak (*split comparison*, *bento cards*, *animated chart/gauge*, *timeline step*, *spotlight vector*) sesuai `layout_type` dan `hero_svg_concept` pada data JSON di bawah.
           - Sesuaikan kecepatan dan gerakan berkelanjutan (*floating*, *pulse*, *draw stroke*, *progress bar*) dengan `sceneDurationFrames` agar selama durasi penuh slide tersebut tetap hidup dan menarik.
        7. **Data Adegan, Timing Frame & Storyboard Lengkap**:
           {json.dumps(script_data['scenes'], ensure_ascii=False)}
        8. **Transisi & Safe Zone**:
           - Setiap adegan hanya dirender saat `frame >= scene.start_frame && frame < scene.end_frame` dengan animasi masuk & keluar mulus menggunakan `interpolate` (`extrapolateLeft: 'clamp', extrapolateRight: 'clamp'`).
           - Area konten visual berada di tengah layar (`top: 260px` hingga `bottom: 540px`).
           - Area subtitle berada di `bottom: 190px`, menampilkan `narration_display` dengan menyorot `highlight_words` memakai warna `{niche_cfg['accent']}`, disertai animasi gelombang audio SVG di bawahnya.
           - Tambahkan bilah progres tipis di paling atas (`top: 0, height: 10px`) berwarna `{niche_cfg['accent']}`.
        9. Pastikan seluruh tag JSX/SVG tertutup sempurna, tipe TypeScript valid, dan tidak ada kode yang disingkat (`// ...`).

        Keluarkan HANYA kode TSX murni tanpa markdown fence atau penjelasan tambahan.
        """

        raw = generate_with_fallback(
            self.client,
            contents=prompt,
            config=types.GenerateContentConfig(max_output_tokens=16384),
        )
        tsx_code = clean_code_block(raw)

        target_file = SRC_DIR / "HelloWorld.tsx"
        with open(target_file, "w", encoding="utf-8") as f:
            f.write(tsx_code)

        console.print("[green]✓ Kode src/HelloWorld.tsx & src/Root.tsx dengan multi-storyboard berhasil ditulis.[/green]")
        return tsx_code


class RenderQAAgent:
    def __init__(self, coder_agent: RemotionCoderAgent):
        self.coder = coder_agent

    def run(self, script_data: dict, niche_cfg: dict, visual_style: dict, design_brief: str, output_filename: str) -> bool:
        OUT_DIR.mkdir(parents=True, exist_ok=True)
        out_path = OUT_DIR / output_filename
        max_retries = 2

        for attempt in range(max_retries + 1):
            console.print(Panel(f"[bold cyan]Agency 6: QA & Render Agent[/bold cyan] merender video (Percobaan {attempt + 1}/{max_retries + 1})..."))
            cmd = f'npx remotion render MyComp "{out_path}"'
            result = subprocess.run(cmd, cwd=PROJECT_ROOT, shell=True, capture_output=True, text=True)

            if result.returncode == 0:
                console.print(f"[bold green]🎉 SUKSES! Video selesai dirender di: {out_path}[/bold green]")
                return True

            error_log = (result.stderr or result.stdout)[-1800:]
            console.print(f"[bold red]⚠ Terjadi error saat render:[/bold red]\n{error_log}")

            if attempt < max_retries:
                console.print("[yellow]↻ Mengirim laporan error ke Agency 5 (Self-Healing)...[/yellow]")
                self.coder.run(script_data, niche_cfg, visual_style, design_brief, error_feedback=error_log)

        console.print("[bold red]✖ Gagal merender video setelah percobaan perbaikan otomatis.[/bold red]")
        return False


class ViralMetadataAgent:
    def __init__(self, client: genai.Client):
        self.client = client

    def run(self, script_data: dict, niche_cfg: dict, visual_style: dict, output_filename: str) -> dict:
        console.print(Panel("[bold cyan]Agency 7: Viral Metadata & Growth Agent[/bold cyan] merancang judul FYP, caption, & hashtag viral..."))
        OUT_DIR.mkdir(parents=True, exist_ok=True)

        full_narration = " ".join([s.get("narration_display", "") for s in script_data.get("scenes", [])])

        prompt = f"""
        Anda adalah Head of Social Media Growth & Viral Content Strategist untuk kreator top Indonesia (TikTok, Instagram Reels, YouTube Shorts).
        Tugas Anda adalah membuat paket metadata postingan agar video ini masuk FYP dan algoritma pencarian (Social SEO).

        Niche Video: {niche_cfg['name']}
        Gaya Visual: {visual_style['name']}
        Judul Internal: {script_data.get('title', '')}
        Hook Banner Atas: {script_data.get('top_hook_banner', '')}
        Isi Naskah Lengkap: "{full_narration}"

        Terapkan kaidah kreator viral top Indonesia:
        1. Hook Title (Judul Cover/Thumbnail): Maksimal 6-8 kata, memicu rasa penasaran tinggi (curiosity gap).
        2. Caption / Content Description:
           - Baris 1: Kalimat pembuka penguat hook agar penonton berhenti scroll.
           - Baris 2-3: Ringkasan insight utama yang padat + kata kunci SEO alami.
           - Baris terakhir: Call-to-Action (CTA) pancingan komentar atau ajakan save/share.
        3. Strategi Hashtag Berjenjang (8-12 hashtag total, gabungkan menjadi satu string dipisah spasi):
           - 3 Hashtag Broad/FYP (#fyp #edukasi #samasamabelajar)
           - 4 Hashtag Niche Spesifik ({niche_cfg['name']})
           - 3 Hashtag Micro/Topic Spesifik

        Keluarkan HANYA format JSON valid:
        {{
          "viral_title": "Judul Utama Paling Menarik untuk FYP",
          "alternative_titles": [
            "Opsi Judul A/B Test 1",
            "Opsi Judul A/B Test 2"
          ],
          "caption_content": "Teks caption lengkap siap copy-paste (gunakan \\n untuk baris baru)",
          "hashtags": "#hashtag1 #hashtag2 #hashtag3 ..."
        }}
        """

        raw = generate_with_fallback(
            self.client,
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type="application/json"),
        )
        meta = json.loads(clean_code_block(raw))

        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        viral_title = meta.get("viral_title", "")
        alt_titles = " | ".join(meta.get("alternative_titles", []))
        caption_content = meta.get("caption_content", "")
        hashtags = meta.get("hashtags", "")

        csv_exists = HISTORY_CSV.exists()
        with open(HISTORY_CSV, "a", newline="", encoding="utf-8-sig") as f:
            writer = csv.writer(f)
            if not csv_exists:
                writer.writerow([
                    "Timestamp",
                    "File Video",
                    "Niche",
                    "Visual Style",
                    "Viral Title (FYP)",
                    "Alternative Titles",
                    "Caption / Content",
                    "Hashtags",
                ])
            writer.writerow([
                timestamp,
                output_filename,
                niche_cfg["name"],
                visual_style["name"],
                viral_title,
                alt_titles,
                caption_content,
                hashtags,
            ])

        txt_block = (
            f"{'='*60}\n"
            f"WAKTU        : {timestamp}\n"
            f"FILE VIDEO   : {output_filename}\n"
            f"NICHE        : {niche_cfg['name']}\n"
            f"VISUAL STYLE : {visual_style['name']}\n"
            f"{'-'*60}\n"
            f"TITLE (FYP)  : {viral_title}\n"
            f"OPSI JUDUL   : {alt_titles}\n\n"
            f"CAPTION / CONTENT:\n{caption_content}\n\n"
            f"HASHTAGS:\n{hashtags}\n"
            f"{'='*60}\n\n"
        )
        with open(HISTORY_TXT, "a", encoding="utf-8") as f:
            f.write(txt_block)

        console.print(Panel(
            f"[bold yellow]🔥 VIRAL TITLE:[/bold yellow] {viral_title}\n"
            f"[dim]Opsi lain: {alt_titles}[/dim]\n\n"
            f"[bold cyan]📝 CAPTION / CONTENT:[/bold cyan]\n{caption_content}\n\n"
            f"[bold green]🏷️ HASHTAGS:[/bold green]\n{hashtags}",
            title="[bold gold1]Hasil Agency 7: Metadata Siap Upload[/bold gold1]",
            border_style="green",
        ))
        console.print(f"[green]✓ Riwayat metadata tersimpan di:\n  • {HISTORY_CSV}\n  • {HISTORY_TXT}[/green]")
        return meta


def resolve_visual_style(niche_cfg: dict, visual_mode: str) -> dict:
    if visual_mode == "1":
        style_key = niche_cfg["styles"][0]
    elif visual_mode == "2":
        style_key = random.choice(niche_cfg["styles"])
    else:
        style_key = random.choice(list(VIDEO_STYLES.keys()))
    return VIDEO_STYLES[style_key]


def main():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        console.print("[bold red]ERROR: GEMINI_API_KEY tidak ditemukan di file .env![/bold red]")
        return

    client = genai.Client(api_key=api_key)
    replacer = TextReplacer(REPLACES_FILE)

    console.print(Panel.fit("[bold gold1]🎬 AI REMOTION 7-AGENCY STUDIO (STORYBOARD & AUTO-VISUAL)[/bold gold1]", border_style="gold1"))

    # 1. Pilih Durasi
    dur_table = Table(title="1. Pilih Target Durasi Video")
    dur_table.add_column("No", style="cyan", justify="center")
    dur_table.add_column("Durasi", style="bold white")
    dur_table.add_column("Slide & Kata", style="green")
    dur_table.add_column("Keterangan & Kegunaan", style="dim white")
    for k, v in DURATIONS.items():
        dur_table.add_row(k, v["label"], f"{v['scenes']} slide (~{v['words']} kata)", v["desc"])
    console.print(dur_table)
    dur_choice = Prompt.ask("Pilih nomor durasi", choices=list(DURATIONS.keys()), default="1")
    duration_cfg = DURATIONS[dur_choice]

    # 2. Pilih Niche
    niche_table = Table(title="2. Pilih Niche & Tema Warna Video")
    niche_table.add_column("No", style="cyan", justify="center")
    niche_table.add_column("Niche / Tema", style="bold white")
    niche_table.add_column("Rekomendasi Auto-Visual", style="yellow")
    niche_table.add_column("Karakteristik Desain", style="dim white")
    for k, v in NICHES.items():
        primary_style = VIDEO_STYLES[v["styles"][0]]["name"]
        niche_table.add_row(k, v["name"], primary_style, v["style"])
    console.print(niche_table)
    niche_choice = Prompt.ask("Pilih nomor niche", choices=list(NICHES.keys()), default="1")
    niche_cfg = NICHES[niche_choice]

    # 3. Pilih Mode Random Auto-Visual
    vis_table = Table(title="3. Pilih Mode Auto-Visual (Variasi Gaya Animasi)")
    vis_table.add_column("No", style="cyan", justify="center")
    vis_table.add_column("Mode Auto-Visual", style="bold white")
    vis_table.add_column("Keterangan", style="dim white")
    for k, v in VISUAL_MODES.items():
        vis_table.add_row(k, v["label"], v["desc"])
    console.print(vis_table)
    vis_mode = Prompt.ask("Pilih mode visual", choices=list(VISUAL_MODES.keys()), default="2")
    selected_style = resolve_visual_style(niche_cfg, vis_mode)
    console.print(
        Panel(
            f"[bold yellow]🎨 Auto-Visual Terpilih:[/bold yellow] [bold white]{selected_style['name']}[/bold white]\n"
            f"[dim]{selected_style['desc']}[/dim]",
            border_style="yellow",
        )
    )

    # 4. Pilih Suara Narator
    voice_table = Table(title="4. Pilih Suara Narator (Text-to-Speech)")
    voice_table.add_column("No", style="cyan", justify="center")
    voice_table.add_column("Karakter Suara", style="bold white")
    voice_table.add_column("Rekomendasi Penggunaan", style="dim white")
    for k, v in VOICES.items():
        voice_table.add_row(k, v["label"], v["desc"])
    console.print(voice_table)
    voice_choice = Prompt.ask("Pilih suara", choices=list(VOICES.keys()), default="1")
    voice_cfg = VOICES[voice_choice]

    # 5. Pilih Kecepatan Bicara
    speed_table = Table(title="5. Pilih Kecepatan Bicara Narator")
    speed_table.add_column("No", style="cyan", justify="center")
    speed_table.add_column("Kecepatan", style="bold white")
    speed_table.add_column("Keterangan Ritme", style="dim white")
    for k, v in SPEEDS.items():
        speed_table.add_row(k, v["label"], v["desc"])
    console.print(speed_table)
    speed_choice = Prompt.ask("Pilih kecepatan", choices=list(SPEEDS.keys()), default="2")
    speed_cfg = SPEEDS[speed_choice]

    # 6. Pilih Jeda Hening Antar-Adegan
    pause_table = Table(title="6. Pilih Jeda Hening Antar-Adegan (Slide)")
    pause_table.add_column("No", style="cyan", justify="center")
    pause_table.add_column("Durasi Jeda", style="bold white")
    pause_table.add_column("Keterangan & Kegunaan", style="dim white")
    for k, v in PAUSES.items():
        pause_table.add_row(k, v["label"], v["desc"])
    console.print(pause_table)
    pause_choice = Prompt.ask("Pilih jeda", choices=list(PAUSES.keys()), default="3")
    pause_cfg = PAUSES[pause_choice]

    # 7. Pilih Mode Naskah
    script_table = Table(title="7. Pilih Mode Input Naskah")
    script_table.add_column("No", style="cyan", justify="center")
    script_table.add_column("Mode Naskah", style="bold white")
    script_table.add_column("Cara Kerja", style="dim white")
    for k, v in SCRIPT_MODES.items():
        script_table.add_row(k, v["label"], v["desc"])
    console.print(script_table)
    script_mode = Prompt.ask("Pilih mode naskah", choices=list(SCRIPT_MODES.keys()), default="1")

    if script_mode == "1":
        user_input = Prompt.ask("\n[bold green]Masukkan Topik Video[/bold green]")
    else:
        console.print("\n[bold green]Tempel naskah Anda di bawah ini (tekan ENTER 2 kali pada baris kosong untuk selesai):[/bold green]")
        lines = []
        while True:
            line = input()
            if line == "":
                break
            lines.append(line)
        user_input = "\n".join(lines).strip()
        if not user_input:
            console.print("[red]Naskah kosong, proses dibatalkan.[/red]")
            return

    safe_slug = re.sub(r"[^a-zA-Z0-9]+", "_", user_input[:25]).strip("_").lower() or "video"
    output_filename = f"{safe_slug}_{duration_cfg['seconds']}s.mp4"

    # Eksekusi 7 Agency Berurutan
    agent1 = ScriptwriterAgent(client, replacer)
    agent2 = AudioSyncAgent(voice_cfg, speed_cfg["rate"], pause_cfg["sec"])
    agent3 = StoryboardArchitectAgent(client)
    agent4 = ArtDirectorAgent(client)
    agent5 = RemotionCoderAgent(client)
    agent6 = RenderQAAgent(agent5)
    agent7 = ViralMetadataAgent(client)

    script_data = agent1.run(script_mode, user_input, duration_cfg, niche_cfg)
    script_data = agent2.run(script_data, duration_cfg)
    script_data = agent3.run(script_data, niche_cfg, selected_style)
    design_brief = agent4.run(script_data, niche_cfg, selected_style)
    agent5.run(script_data, niche_cfg, selected_style, design_brief)
    render_ok = agent6.run(script_data, niche_cfg, selected_style, design_brief, output_filename)

    if render_ok:
        agent7.run(script_data, niche_cfg, selected_style, output_filename)


if __name__ == "__main__":
    main()
