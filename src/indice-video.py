"""Hace el índice de cada video (video/*.json) para que la TV lo muestre sin usar <video>.
Correr cada vez que cambien los .mp4:  python3 src/indice-video.py   (necesita ffprobe)"""
import json, subprocess, glob, base64
for f in sorted(glob.glob('video/*.mp4')):
    d = open(f, 'rb').read()
    j = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_packets', '-show_streams', '-of', 'json', f]))
    s, p = j['streams'][0], j['packets']
    i = d.index(b'avcC'); n = int.from_bytes(d[i-4:i], 'big'); avcc = d[i+4:i-4+n]
    t0 = min(float(x['pts_time']) for x in p); ini = min(int(x['pos']) for x in p)
    dur = max(float(x['pts_time']) + float(x['duration_time']) for x in p) - t0
    r = {'codec': 'avc1.%02x%02x%02x' % tuple(avcc[1:4]), 'desc': base64.b64encode(avcc).decode(), 'ancho': s['width'], 'alto': s['height'], 'dur': round(dur*1e6),
         'cuadros': [[int(x['pos']), int(x['size']), round((float(x['pts_time'])-t0)*1e6), 1 if 'K' in x['flags'] else 0] for x in p]}
    json.dump(r, open(f[:-3]+'json', 'w'), separators=(',', ':')); print(f, r['codec'], len(p), dur)
