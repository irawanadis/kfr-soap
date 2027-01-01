#!/usr/bin/env python3
"""Ambil mesin kalkulator, daftar instrumen, dan data kondisi dari dua portal KFR.

python3 alat/ambil.py <kfr-assessment-center/index.html> <portal_tatalaksana/db.json>

Menulis mesin.js, mesin.css, data.js, dan font/. Berhenti dengan galat bila susunan portal berubah.
"""
import base64, json, pathlib, re, sys

AKAR = pathlib.Path(__file__).resolve().parent.parent
portal = pathlib.Path(sys.argv[1]).read_text()
db = json.loads(pathlib.Path(sys.argv[2]).read_text())


def antara(s, a, b):
    i = s.index(a) + len(a)
    return s[i:s.index(b, i)]


def potong(s, a, b):
    """Buang dari penanda a sampai tepat sebelum penanda b."""
    i = s.index(a)
    return s[:i] + s[s.index(b, i):]


def ganti(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:80])
    return s.replace(a, b)


# ---------- mesin
js = antara(portal, '<script type="text/plain" id="js-id">', '</script>')
js = js[:js.rindex('theme();route();')]
proc = next(b for b in js.split('\n') if b.startswith('const procOf='))
js = potong(js, '/* halaman */', 'const JEN={').replace('const JEN={', proc + '\nconst JEN={', 1)
js = potong(js, '/* sesi */', 'let anim=0;function stopAnim')
js = potong(js, '/* daftar simulator Kelvyn', 'function rcite(')
js = re.sub(r"const BONEKA='[^']*'", "const BONEKA=''", js)
js = potong(js, 'const G3=', 'const LRN={};').replace('const LRN={};', 'const G3={init:()=>false};const LRN={};', 1)
js = ganti(js, "const I=J('d-inst'),SECT=J('d-sec'),REF=J('d-ref')", 'const I=DATA.inst,SECT={},REF=DATA.ref')
js = ganti(js, "J('d-img'))[k]", '{})[k]')
js = ganti(js, "const KEY='kfr-portal-1'", "const KEY='kfr-soap-mesin'")
js = ganti(js, 'x.secs.map(s=>SECT[s].t).join', "''.concat")
js = re.sub(r'const put=\(\)=>\{try\{localStorage.*', 'const put=()=>true;', js, count=1)
js = re.sub(r" let s=DB\.ses\.find\(q=>q\.id===DB\.cur\);if\(!s\).*\n (s\.res\.push\()(\{.*?\})\);if\(put\(\)\).*",
            r' window.terimaHasil(\2);', js, count=1)
assert 'window.terimaHasil({i:x.id' in js
js = ganti(js, '>Simpan ke sesi<', '>Masukkan ke SOAP<')
# label isian untuk SOAP: jangan menempel dengan teks kecil di dalamnya, dan tombol pilihan tunggal sudah terbaca di hasil
js = ganti(js, "$$('select,input',l).forEach(q=>q.remove());const val=i.type==='checkbox'||i.type==='radio'?(i.checked?'ya':'')",
           "$$('select,input',l).forEach(q=>q.remove());$$('*',l).forEach(q=>q.before(' '));const val=i.type==='radio'?'':i.type==='checkbox'?(i.checked?'ya':'')")
js = ganti(js, ".trim().slice(0,90)||'Isian'", ".trim().slice(0,200)||'Isian'")
mesin = ('/* DIBUAT OTOMATIS oleh alat/ambil.py dari irawanadis/kfr-assessment-center. Jangan diedit langsung. */\n'
         'const KFR=(()=>{\n' + js + '\nreturn {I,BY,CAT,mountPanel,procOf,find,stopAnim,PNOTE,LOCK,GD};\n})();\n')
(AKAR / 'mesin.js').write_text(mesin)

# ---------- gaya dan huruf
css = antara(portal, '<style', '</style>').split('>', 1)[1]
for nama, b64 in re.findall(r'@font-face\{font-family:"([^"]+)"[^}]*?base64,([^)]+)\)', css):
    (AKAR / 'font' / (nama.replace(' ', '') + '.woff2')).write_bytes(base64.b64decode(b64))
    css = css.replace('data:font/woff2;base64,' + b64, 'font/' + nama.replace(' ', '') + '.woff2')
(AKAR / 'mesin.css').write_text('/* DIBUAT OTOMATIS oleh alat/ambil.py. Jangan diedit langsung. */\n' + css)

# ---------- data
inst = json.loads(antara(portal, 'id="d-inst">', '</script>'))
ref = json.loads(antara(portal, 'id="d-ref">', '</script>'))
for x in inst:
    x['secs'] = []
    x['see'] = []
ids = {x['id'] for x in inst}


def rx(r, o):
    jenis, kunci = r.split('.', 1)
    if jenis == 'ex':
        e = db['ex'][kunci]
        f = {**e['fitt'], **(o or {})}
        return {'n': e['n'], 'd': [f.get(k, '') for k in 'FITVP'], 'w': e.get('w', ''), 'k': 'ex'}
    e = db['iv'][r] if r in db['iv'] else db['iv'][kunci]
    f = {"F": o} if isinstance(o, str) else o or {}
    return {'n': e['n'] if 'n' in e else kunci, 'd': [f.get('F', e.get('F', '')), f.get('I', ''), f.get('T', e.get('D', '')), f.get('V', ''), f.get('P', '')],
            'w': e.get('w', ''), 'k': jenis}


kond = []
for k, c in db['co'].items():
    kond.append({'id': k, 'n': c['n'], 'al': c.get('al', ''), 'ph': c.get('ph', []), 'as': [a for a in c.get('as_', []) if a[0] in ids],
                 'pb': c.get('pb', []), 'gs': c.get('gs', []), 'gm': c.get('gm', []), 'gl': c.get('gl', []), 'rd': c.get('rd', []),
                 'pr': c.get('pr', ''), 'ci': c.get('ci', ''), 'st': c.get('st', ''), 'mo': c.get('mo', ''),
                 'iv': [{'l': i['l'], 'p': i['p'], 'why': i['w'], **rx(i['r'], i.get('o'))} for i in c.get('iv', [])]})
(AKAR / 'data.js').write_text('/* DIBUAT OTOMATIS oleh alat/ambil.py. Jangan diedit langsung. */\nconst DATA=' +
                              json.dumps({'inst': inst, 'ref': ref, 'kond': kond}, ensure_ascii=False, separators=(',', ':')) + ';\n')
for f in ('mesin.js', 'mesin.css', 'data.js'):
    print(f, (AKAR / f).stat().st_size)
