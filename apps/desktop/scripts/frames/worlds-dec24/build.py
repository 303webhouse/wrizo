"""worlds.html from the pieces, with the app's own bundled faces inlined (so the page needs no network)"""
import base64, pathlib

here = pathlib.Path(__file__).resolve().parent
mods = here.parents[2] / 'node_modules'
faces = [
    ('IBM Plex Mono', 'normal', '400', '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2'),
    ('IBM Plex Mono', 'normal', '600', '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2'),
    ('Rajdhani', 'normal', '600', '@fontsource/rajdhani/files/rajdhani-latin-600-normal.woff2'),
    ('EB Garamond', 'normal', '400 800', '@fontsource-variable/eb-garamond/files/eb-garamond-latin-wght-normal.woff2'),
    ('EB Garamond', 'italic', '400 800', '@fontsource-variable/eb-garamond/files/eb-garamond-latin-wght-italic.woff2'),
]
css = ''.join(
    "@font-face{font-family:'%s';font-style:%s;font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2');}\n" % (n, s, w, base64.b64encode((mods / p).read_bytes()).decode())
    for n, s, w, p in faces)
js = ''.join('<script>\n%s\n</script>\n' % (here / f).read_text(encoding='utf-8') for f in ('common.js', 'stars.js', 'town.js', 'main.js'))
(here / 'worlds.html').write_text('<!doctype html><meta charset="utf-8"><style>%s</style><body style="margin:0;background:#000">\n%s' % (css, js), encoding='utf-8')
print('built', (here / 'worlds.html').stat().st_size, 'bytes')
