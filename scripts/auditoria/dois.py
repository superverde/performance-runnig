#!/usr/bin/env python3
"""Confirma no Crossref todos os DOI citados nos artigos, na reserva e em lib/estudos.ts.

Para cada DOI: existe? o título e o 1.º autor batem com a citação? foi retratado?
Uso (na raiz do repositório): python3 -I scripts/auditoria/dois.py
Pede os DOI em lotes de 40 e pára ao fim de cerca de 50 segundos, guardando o
que já recebeu em /tmp/dois-crossref.json. Se avisar que faltam, corre outra vez.
Um aviso não é sempre um erro: grafias com hífen, apelidos compostos e títulos
abreviados também aparecem. Confirma à mão antes de corrigir.
"""
import glob
import html
import json
import os
import re
import subprocess
import time
import unicodedata
import urllib.parse

DOI = re.compile(r'10\.\d{4,9}/[^\s"<>\]]+')


def limpar(doi):
    doi = doi.rstrip('.,;*]_')
    while doi.endswith(')') and doi.count(')') > doi.count('('):
        doi = doi[:-1].rstrip('.,;')
    return doi.lower()


def normal(texto):
    texto = html.unescape(re.sub(r'<[^>]+>', '', texto)).lower()
    texto = unicodedata.normalize('NFD', texto).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', ' ', texto).strip()


def pedir(lote):
    filtro = ','.join('doi:' + urllib.parse.quote(d, safe='/') for d in lote)
    url = f'https://api.crossref.org/works?rows={len(lote) + 20}&filter={filtro}'
    saida = subprocess.run(['curl', '-s', '-m', '40', '-w', '\n%{http_code}', url],
                           capture_output=True, text=True).stdout
    corpo, _, codigo = saida.rpartition('\n')
    return json.loads(corpo)['message']['items'] if codigo == '200' else None


citacoes = {}
for ficheiro in sorted(glob.glob('content/blog/*.md') + glob.glob('content/fila/*.md')) + ['lib/estudos.ts']:
    for linha in open(ficheiro, encoding='utf-8'):
        for doi in DOI.findall(linha):
            citacoes.setdefault(limpar(doi), []).append((ficheiro, linha.strip()))

CACHE = '/tmp/dois-crossref.json'
CAMPOS = ('DOI', 'title', 'author', 'updated-by')
registos = json.load(open(CACHE, encoding='utf-8')) if os.path.exists(CACHE) else {}
fim = time.time() + 50
por_pedir = [d for d in citacoes if d not in registos]
while por_pedir and time.time() < fim:
    itens = pedir(por_pedir[:40])
    if itens is None:  # o Crossref limita os pedidos: esperar e repetir o lote
        time.sleep(4)
        continue
    registos.update({m['DOI'].lower(): {c: m[c] for c in CAMPOS if c in m} for m in itens})
    json.dump(registos, open(CACHE, 'w', encoding='utf-8'))
    por_pedir = por_pedir[40:]
    time.sleep(1)
if por_pedir:
    raise SystemExit(f'Faltam pedir {len(por_pedir)} DOI. Corre outra vez para continuar.')

registos = {d: registos[d] for d in citacoes if d in registos}
print(f'{len(citacoes)} DOI citados, {len(registos)} encontrados no Crossref')
for doi, usos in citacoes.items():
    m = registos.get(doi)
    if m is None:
        print('NÃO ENCONTRADO :', doi, usos[0][0])
        continue
    tipos = ' '.join(u.get('type', '') for u in m.get('updated-by', []))
    if re.search('retract|withdraw|concern', tipos):
        print('RETRATADO OU SOB SUSPEITA:', doi, tipos, usos[0][0])
    titulo = normal((m.get('title') or [''])[0])
    palavras = {p for p in titulo.split() if len(p) > 3}
    autor = normal((m.get('author') or [{}])[0].get('family', ''))
    for ficheiro, linha in usos:
        n = normal(linha)
        # Linhas curtas são ligações no meio do texto, sem a citação completa.
        if len(n) < 80:
            continue
        acerto = sum(p in n.split() for p in palavras) / max(1, len(palavras))
        if (titulo not in n and acerto < 0.6) or (autor and autor not in n):
            print(f'CONFERIR: {doi} em {ficheiro}\n  Crossref: {autor} | {titulo[:110]}\n  Citação:  {linha[:160]}')
