"""Crea dist/party18.html: un unico file con CSS e JS incorporati, da aprire anche offline.
Uso: python3 tools/build.py (dalla cartella principale del progetto)"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf-8')
css = (root / 'css/style.css').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="css/style.css">', '<style>\n' + css + '\n</style>')
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + (root / m.group(1)).read_text(encoding='utf-8') + '\n</script>', html)
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist/party18.html').write_text(html, encoding='utf-8')
print('Creato dist/party18.html', len(html), 'caratteri')
