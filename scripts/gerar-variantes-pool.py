#!/usr/bin/env python3
"""
Gera as variantes WebP das fotos da pool (public/pool-images/<id>.jpg) e o
manifesto lib/pool-variants.json usado pelo loader de imagens (lib/image-loader.ts).

Porquê: desde 2026-11-29 o site NÃO usa o otimizador de imagens da Vercel
(plano Hobby = 5000 transformações/mês, esgotado a 28/11). Em vez disso as
imagens são pré-otimizadas uma vez aqui, no repositório, e servidas como
ficheiros estáticos — zero transformações, srcset responsivo mantido.

Os .jpg originais ficam intactos: são esses que vão para Facebook/Instagram/
Pinterest (o Instagram só aceita JPEG).

Correr sempre que se adicionar uma foto nova à pool:
    pip install pillow && python3 scripts/gerar-variantes-pool.py
Fotos sem variantes continuam a funcionar (o loader cai para o .jpg original),
só ficam mais pesadas.
"""
import glob
import json
import os

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
POOL = os.path.join(ROOT, 'public', 'pool-images')
MANIFEST = os.path.join(ROOT, 'lib', 'pool-variants.json')
# Têm de coincidir com VARIANT_WIDTHS em lib/image-loader.ts e com
# images.deviceSizes em next.config.js.
WIDTHS = (640, 1080, 1600)
QUALITY = 72

ids = []
for src in sorted(glob.glob(os.path.join(POOL, '*.jpg'))):
    photo_id = os.path.basename(src)[:-4]
    img = None
    for w in WIDTHS:
        out_dir = os.path.join(POOL, f'w{w}')
        os.makedirs(out_dir, exist_ok=True)
        out = os.path.join(out_dir, f'{photo_id}.webp')
        if os.path.exists(out):
            continue
        if img is None:
            img = Image.open(src).convert('RGB')
        resized = img if img.width <= w else img.resize(
            (w, round(img.height * w / img.width)), Image.LANCZOS)
        resized.save(out, 'WEBP', quality=QUALITY, method=6)
        print('gerado', os.path.relpath(out, ROOT))
    ids.append(photo_id)

with open(MANIFEST, 'w', encoding='utf-8') as f:
    json.dump(ids, f, indent=0)
    f.write('\n')
print(f'{len(ids)} fotos no manifesto {os.path.relpath(MANIFEST, ROOT)}')
