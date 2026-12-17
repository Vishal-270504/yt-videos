"""Episode JSON -> one narration WAV per segment (Kokoro, local) -> timed episode for Remotion.

Usage:  python scripts/voice.py <episode-id>
Reads:  episodes/<id>/episode.json
Writes: public/audio/<id>/<segment-id>.wav   (cached: skipped when text, voice and speed are unchanged)
        src/generated/episode.json           (the episode plus startSec/durSec for every segment)

Every segment starts after the previous one plus a fixed gap, so the video timeline is exact.
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
SAMPLE_RATE = 24000
GAP_SEC = 0.35  # silence between segments, part of the timeline


def seg_key(text: str, voice: str, speed: float) -> str:
    return hashlib.sha1(f"{text}|{voice}|{speed}".encode("utf-8")).hexdigest()


def synth(pipe, text: str, voice: str, speed: float) -> np.ndarray:
    chunks = [audio for _, _, audio in pipe(text, voice=voice, speed=speed, split_pattern=r"\n+")]
    if not chunks:
        raise RuntimeError(f"Kokoro returned no audio for: {text[:60]!r}")
    return np.concatenate(chunks)


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("usage: python scripts/voice.py <episode-id>")
    ep_id = sys.argv[1]
    ep_path = ROOT / "episodes" / ep_id / "episode.json"
    episode = json.loads(ep_path.read_text(encoding="utf-8"))
    voice = episode["voice"]["name"]
    speed = float(episode["voice"].get("speed", 1.0))

    audio_dir = ROOT / "public" / "audio" / ep_id
    audio_dir.mkdir(parents=True, exist_ok=True)

    # Work out which segments need new audio before loading the model (model load is slow).
    todo = []
    for sec in episode["sections"]:
        for seg in sec["segments"]:
            wav = audio_dir / f"{seg['id']}.wav"
            key = seg_key(seg["text"], voice, speed)
            stamp = audio_dir / f"{seg['id']}.key"
            if not (wav.exists() and stamp.exists() and stamp.read_text() == key):
                todo.append((seg, wav, stamp, key))

    if todo:
        from kokoro import KPipeline  # lazy import: slow to load

        pipe = KPipeline(lang_code="a")  # 'a' = American English
        for seg, wav, stamp, key in todo:
            audio = synth(pipe, seg["text"], voice, speed)
            sf.write(wav, audio, SAMPLE_RATE)
            stamp.write_text(key)
            print(f"voiced {seg['id']} {len(audio) / SAMPLE_RATE:.2f}s")
    else:
        print("all segments cached, no voice model load")

    # Timeline: each segment's exact length from its WAV, placed one after another with gaps.
    t = 0.0
    for sec in episode["sections"]:
        for seg in sec["segments"]:
            info = sf.info(audio_dir / f"{seg['id']}.wav")
            seg["audio"] = f"audio/{ep_id}/{seg['id']}.wav"
            seg["startSec"] = round(t, 3)
            seg["durSec"] = round(info.frames / info.samplerate, 3)
            t += seg["durSec"] + GAP_SEC
    episode["voice"]["resolved"] = voice
    episode["totalSec"] = round(t - GAP_SEC, 3)

    gen = ROOT / "src" / "generated" / "episode.json"
    gen.parent.mkdir(parents=True, exist_ok=True)
    gen.write_text(json.dumps(episode, indent=2), encoding="utf-8")
    print(f"OK | {ep_id} | {episode['totalSec']:.1f}s | {sum(len(s['segments']) for s in episode['sections'])} segments | voice {voice}")


if __name__ == "__main__":
    main()
