"""Make the voice-over clips in Assets/Audio/VO.

    python tools/make_vo.py            make missing clips
    python tools/make_vo.py --all      make every clip again

Needs: pip install edge-tts, plus node on PATH, plus internet.
The words come from js/content.js (the vo: fields).
"""
import asyncio, json, os, subprocess, sys
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'Assets', 'Audio', 'VO')
READ = "global.window=global;require('./js/content.js');process.stdout.write(JSON.stringify(window.App.VO));"


async def main():
    os.makedirs(OUT, exist_ok=True)
    clips = json.loads(subprocess.check_output(['node', '-e', READ], cwd=ROOT).decode('utf-8'))
    gate = asyncio.Semaphore(4)

    async def make(c):
        path = os.path.join(OUT, c['id'] + '.mp3')
        if os.path.exists(path) and os.path.getsize(path) and '--all' not in sys.argv:
            return
        async with gate:
            await edge_tts.Communicate(c['text'], 'en-IN-NeerjaNeural', rate='-10%').save(path)

    await asyncio.gather(*(make(c) for c in clips))
    missing = [c['id'] for c in clips
               if not os.path.exists(os.path.join(OUT, c['id'] + '.mp3')) or not os.path.getsize(os.path.join(OUT, c['id'] + '.mp3'))]
    print(len(clips), 'clips,', len(missing), 'missing', missing)


asyncio.run(main())
