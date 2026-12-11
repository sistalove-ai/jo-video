import os
import re
import sys
import argparse
import inspect
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
CLI_DIR = BASE_DIR / "cli_agent"
OUT_DIR = BASE_DIR / "out"
sys.path.insert(0, str(CLI_DIR))

if not os.environ.get("GEMINI_API_KEY") and os.environ.get("GOOGLE_API_KEY"):
    os.environ["GEMINI_API_KEY"] = os.environ["GOOGLE_API_KEY"]
if not os.environ.get("GEMINI_API_KEY") and os.environ.get("GEMINI_API_KEYS"):
    first_key = os.environ["GEMINI_API_KEYS"].split(",")[0].strip()
    os.environ["GEMINI_API_KEY"] = first_key

import main_autovisual as studio


def _call_dynamic(func, **available_kwargs):
    sig = inspect.signature(func)
    params = sig.parameters
    if any(p.kind == inspect.Parameter.VAR_KEYWORD for p in params.values()):
        return func(**available_kwargs)
    filtered = {k: v for k, v in available_kwargs.items() if k in params}
    return func(**filtered)


def _init_llm_client():
    if hasattr(studio, "FreeLLMRouter"):
        return studio.FreeLLMRouter()
    if hasattr(studio, "GeminiClient"):
        return studio.GeminiClient()
    if hasattr(studio, "genai"):
        api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
        return studio.genai.Client(api_key=api_key)
    raise RuntimeError("Client AI (FreeLLMRouter / GeminiClient / genai) tidak ditemukan di main_autovisual.py")


def main():
    parser = argparse.ArgumentParser(description="GitHub Actions Non-Interactive Runner for AI Remotion Studio")
    parser.add_argument("--mode", default="1", help="1=AI Auto-Generate dari Topik, 2=Custom Script")
    parser.add_argument("--topic", required=True, help="Topik atau naskah video")
    parser.add_argument("--duration", default="1", help="1=30s, 2=60s, 3=90s, 4=120s, 5=150s")
    parser.add_argument("--niche", default="1", help="Nomor Niche (1-17)")
    parser.add_argument("--voice", default="1", help="1=Pria Ardi, 2=Wanita Gadis")
    parser.add_argument("--speed", default="2", help="1=Lambat, 2=Normal, 3=Agak Cepat, 4=Cepat")
    parser.add_argument("--pause", default="3", help="1=0.25s, 2=0.5s, 3=0.7s, 4=1.0s")
    parser.add_argument("--visual_mode", default="2", help="1=Preset Niche, 2=Random Curated, 3=Full Random")
    args = parser.parse_args()

    durations = getattr(studio, "DURATIONS", {})
    niches = getattr(studio, "NICHES", {})
    voices = getattr(studio, "VOICES", {})
    speeds = getattr(studio, "SPEEDS", {})
    pauses = getattr(studio, "PAUSES", {})

    duration_cfg = durations.get(args.duration, durations.get("1", {"seconds": 30, "label": "30 Detik"}))
    niche_cfg = niches.get(args.niche, niches.get("1", {"name": "Edukasi"}))
    voice_cfg = voices.get(args.voice, voices.get("1", {"id": "id-ID-ArdiNeural"}))
    speed_cfg = speeds.get(args.speed, speeds.get("2", {"rate": "+0%"}))
    pause_cfg = pauses.get(args.pause, pauses.get("3", {"seconds": 0.7}))

    if hasattr(studio, "select_visual_style"):
        visual_cfg = studio.select_visual_style(niche_cfg, args.visual_mode)
    elif hasattr(studio, "pick_visual_style"):
        visual_cfg = studio.pick_visual_style(niche_cfg, args.visual_mode)
    else:
        visual_cfg = niche_cfg

    clean_input = args.topic.strip()
    if not clean_input:
        print("[ERROR] Topik atau naskah tidak boleh kosong!")
        sys.exit(1)

    safe_slug = re.sub(r"[^a-zA-Z0-9]+", "_", clean_input[:25]).strip("_").lower() or "video"
    output_filename = f"{safe_slug}_{duration_cfg.get('seconds', 30)}s.mp4"
    out_video_path = OUT_DIR / output_filename

    print(f"=== MEMULAI RENDER GITHUB ACTIONS ===")
    print(f"Topik   : {clean_input[:60]}")
    print(f"Durasi  : {duration_cfg.get('label', duration_cfg.get('seconds'))}")
    print(f"Niche   : {niche_cfg.get('name')}")
    print(f"Suara   : {voice_cfg.get('id')}")
    print(f"Output  : {output_filename}")

    llm_client = _init_llm_client()
    replacer = studio.TextReplacer(CLI_DIR / "replaces_text.json")

    agent1 = studio.ScriptwriterAgent(llm_client, replacer)
    agent2 = _call_dynamic(
        studio.AudioSyncAgent,
        voice_cfg=voice_cfg,
        speed_cfg=speed_cfg,
        pause_cfg=pause_cfg,
        voice_id=voice_cfg.get("id", "id-ID-ArdiNeural"),
        rate=speed_cfg.get("rate", "+0%"),
        pause_sec=pause_cfg.get("seconds", 0.7),
        pause_seconds=pause_cfg.get("seconds", 0.7),
    )

    storyboard = None
    has_storyboard = hasattr(studio, "StoryboardAgent")
    if has_storyboard:
        agent_sb = studio.StoryboardAgent(llm_client)

    agent_art = studio.ArtDirectorAgent(llm_client)
    agent_coder = studio.RemotionCoderAgent(llm_client)
    agent_qa = studio.RenderQAAgent(agent_coder)
    agent_meta = studio.ViralMetadataAgent(llm_client)

    # Alias lengkap untuk berbagai versi penamaan parameter di main_autovisual.py
    common_kwargs = {
        "script_data": None,
        "duration_cfg": duration_cfg,
        "niche_cfg": niche_cfg,
        "voice_cfg": voice_cfg,
        "speed_cfg": speed_cfg,
        "pause_cfg": pause_cfg,
        "visual_cfg": visual_cfg,
        "visual_style": visual_cfg,
        "style_cfg": visual_cfg,
        "theme_cfg": visual_cfg,
        "storyboard": None,
        "design_brief": None,
        "art_brief": None,
        "output_filename": output_filename,
        "out_filename": output_filename,
    }

    script_data = _call_dynamic(
        agent1.run,
        mode=args.mode,
        user_input=clean_input,
        **common_kwargs,
    )
    common_kwargs["script_data"] = script_data

    script_data = _call_dynamic(
        agent2.run,
        **common_kwargs,
    )
    common_kwargs["script_data"] = script_data

    if has_storyboard:
        storyboard = _call_dynamic(
            agent_sb.run,
            **common_kwargs,
        )
        common_kwargs["storyboard"] = storyboard

    design_brief = _call_dynamic(
        agent_art.run,
        **common_kwargs,
    )
    common_kwargs["design_brief"] = design_brief
    common_kwargs["art_brief"] = design_brief

    _call_dynamic(
        agent_coder.run,
        **common_kwargs,
    )

    render_ok = _call_dynamic(
        agent_qa.run,
        **common_kwargs,
    )

    if not render_ok or not out_video_path.exists():
        print("[ERROR] Render video gagal!")
        sys.exit(1)

    _call_dynamic(
        agent_meta.run,
        **common_kwargs,
    )

    print(f"=== SELESAI! Video berhasil dirender ke: {out_video_path} ===")


if __name__ == "__main__":
    main()
