"""Los dos zip de la skill, en inglés y en español, con la misma herramienta.

    python3 build_zip.py
"""
import os
import zipfile

os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES = ('SKILL.md', 'scripts/spritevpg.py', 'templates/card.template.json')
for out, own in (('spritevpg.zip', 'spritevpg'), ('spritevpg-es.zip', 'es/spritevpg')):
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for name in FILES:
            path = f'{own}/{name}'
            z.write(path if os.path.exists(path) else f'spritevpg/{name}', f'spritevpg/{name}')
