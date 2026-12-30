"""Generate optional English fallback clips for Speak 01 on Linux."""
import ctypes as c
import hashlib
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
folder = root / "public/speech"
folder.mkdir(parents=True, exist_ok=True)
engine = c.CDLL("libespeak-ng.so.1")
rate = engine.espeak_Initialize(2, 0, None, 0)
if rate <= 0 or engine.espeak_SetVoiceByName(b"en"):
    raise RuntimeError("Missing eSpeak NG English voice")
engine.espeak_SetParameter(1, 145, 0)
mp3 = c.CDLL("libmp3lame.so.0")
mp3.lame_init.restype = c.c_void_p
samples = bytearray()


@c.CFUNCTYPE(c.c_int, c.c_void_p, c.c_int, c.c_void_p)
def receive(pointer, count, events):
    if pointer and count:
        samples.extend(c.string_at(pointer, count * 2))
    return 0


engine.espeak_SetSynthCallback(receive)


def render(text):
    samples.clear()
    spoken = re.sub(r'\[([^]]+)\]', lambda m: m[1].split('/')[0], text)
    raw = spoken.encode()
    if engine.espeak_Synth(raw, len(raw)+1, 0, 1, 0, 1, None, None) or not samples:
        raise RuntimeError(text)
    encoder = c.c_void_p(mp3.lame_init())
    try:
        mp3.lame_set_in_samplerate(encoder, rate)
        mp3.lame_set_num_channels(encoder, 1)
        mp3.lame_set_brate(encoder, 48)
        if mp3.lame_init_params(encoder) < 0:
            raise RuntimeError("MP3 settings")
        buf = c.create_string_buffer(len(samples) + 8192)
        n = mp3.lame_encode_buffer(encoder, bytes(samples), None, len(samples)//2, buf, len(buf))
        if n < 0:
            raise RuntimeError("Encoding failed")
        audio = buf.raw[:n]
        n = mp3.lame_encode_flush(encoder, buf, len(buf))
        if n < 0:
            raise RuntimeError("MP3 flush failed")
        return audio + buf.raw[:n]
    finally:
        mp3.lame_close(encoder)


def lines(data):
    for level in data['levels'].values():
        for q in level:
            yield q['question']
            yield from q['answers'].values()
    for section, keys in [('vocabulary', ['word','example']), ('phrases',['phrase']),
                          ('structures',['example']), ('mistakes',['correct']), ('conversation',['line'])]:
        for item in data[section]:
            for key in keys:
                yield item[key]


for lesson in sorted((root / "json-bd/speak-01/lessons").glob("*.json")):
    if sys.argv[1:] and lesson.stem not in sys.argv[1:]:
        continue
    manifest = {}
    for text in lines(json.loads(lesson.read_text())):
        name = hashlib.sha256(text.encode()).hexdigest()[:24]+'.mp3'
        path = folder/name
        if not path.exists():
            path.write_bytes(render(text))
        manifest[text] = name
    (folder/(lesson.stem+'.json')).write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+'\n')
    print(lesson.stem, len(manifest), flush=True)
