"""Write js/timings.js: when each word is spoken in the voice clips
that the teaching animations follow.

    python tools/make_timings.py

Needs: pip install edge-tts, plus node on PATH, plus internet.
Run it again after changing any of these screens' vo: text.
Uses the same voice and speed as make_vo.py, so the times match the clips.
"""
import asyncio, json, os, subprocess
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDS = ['ci1', 'ci2', 'ci4', 'ci5', 'c1a', 'c2a', 'cca']
READ = "global.window=global;require('./js/content.js');process.stdout.write(JSON.stringify(window.App.VO));"


async def words(text):
    talk = edge_tts.Communicate(text, 'en-IN-NeerjaNeural', rate='-10%', boundary='WordBoundary')
    out = []
    async for part in talk.stream():
        if part['type'] == 'WordBoundary':
            out.append([part['text'], round(part['offset'] / 1e7, 2)])
    return out


async def main():
    clips = json.loads(subprocess.check_output(['node', '-e', READ], cwd=ROOT).decode('utf-8'))
    times = {}
    for c in clips:
        if c['id'] in IDS:
            times[c['id']] = await words(c['text'])
            print(c['id'], ' '.join('%s@%s' % (w, t) for w, t in times[c['id']]))
    with open(os.path.join(ROOT, 'js', 'timings.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* made by tools/make_timings.py: [word, seconds] for the animated screens */\n')
        f.write('window.App.TIMINGS = ' + json.dumps(times, separators=(',', ':')) + ';\n')


asyncio.run(main())
