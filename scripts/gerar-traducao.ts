/**
 * Prepara a tradução do site, depois do build estático:
 *
 *  - out/traducao/<slug>.json: textos de cada artigo, divididos em partes;
 *  - out/traducoes/<língua>.json: dicionário das páginas (traducoes/ + messages/);
 *  - out/traducao/paginas-novas.json: textos das páginas que ainda não estão nos
 *    dicionários. O browser pede-os à função, e scripts/recolher-traducoes.mjs
 *    junta-os aos dicionários.
 *
 * A função /api/traduzir só traduz o que está nestes ficheiros, e não texto
 * livre, que qualquer pessoa podia usar para gastar a quota.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { getAllArticles, getArticleBySlug } from '../lib/articles'
import { ATRIBUTOS, blocosDaArvore, chaveDeAtributo, criarProcura, ehTexto, type No } from '../lib/dicionario'
import { agrupar, descodificar, textosDoArtigo } from '../lib/traducao'

const LINGUAS = ['en', 'es', 'fr', 'de', 'zh']
const versaoDe = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 12)
const ler = (f: string) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {})

const VAZIAS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const SEM_TEXTO = new Set(['script', 'style', 'noscript', 'iframe', 'video', 'textarea', 'code'])

/** Lê o HTML que o Next gera (sempre bem formado) para a árvore do dicionário. */
function lerHtml(html: string): { arvore: No<null>; atributos: string[] } {
  const raiz: No<null> = { etiqueta: 'body', filhos: [], origem: null }
  const pilha = [raiz]
  const atributos: string[] = []
  const corpo = html.slice(html.indexOf('<body'), html.lastIndexOf('</body>')).replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/g, '')
  for (const t of corpo.match(/<!--[\s\S]*?-->|<\/?[a-z](?:"[^"]*"|'[^']*'|[^>"'])*>|[^<]+/gi) ?? []) {
    if (t.startsWith('<!--')) continue
    if (t.startsWith('</')) {
      const nome = t.slice(2, -1).trim().toLowerCase()
      const i = pilha.findLastIndex((n) => n.etiqueta === nome)
      if (i > 0) pilha.length = i
      continue
    }
    const pai = pilha[pilha.length - 1]
    if (!t.startsWith('<')) {
      pai.filhos.push({ texto: descodificar(t), filhos: [], origem: null })
      continue
    }
    const etiqueta = t.match(/^<([a-z0-9-]+)/i)![1].toLowerCase()
    // «artigo»: traduzido com o botão do artigo; «nao»: nunca se traduz.
    const no: No<null> = { etiqueta, saltar: SEM_TEXTO.has(etiqueta) || etiqueta === 'svg' || /\sdata-traducao="/.test(t), filhos: [], origem: null }
    pai.filhos.push(no)
    if (!pilha.some((n) => n.saltar) && !no.saltar) {
      for (const a of ATRIBUTOS) {
        const v = t.match(new RegExp(`\\s${a}="([^"]*)"`))?.[1]
        if (v) atributos.push(chaveDeAtributo(descodificar(v)))
      }
    }
    if (!VAZIAS.has(etiqueta) && !t.endsWith('/>')) pilha.push(no)
  }
  return { arvore: raiz, atributos }
}

function paginas(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((f) => {
    const p = path.join(dir, f.name)
    if (f.isDirectory()) return f.name === '_next' ? [] : paginas(p)
    // /grupos é a ferramenta de partilha do Pedro: fica em português.
    return f.name.endsWith('.html') && !/^(google|grupos)/.test(f.name) ? [p] : []
  })
}

async function main() {
  mkdirSync('out/traducao', { recursive: true })
  mkdirSync('out/traducoes', { recursive: true })

  let n = 0
  for (const { slug } of getAllArticles()) {
    const a = await getArticleBySlug(slug)
    if (!a) continue
    const partes = agrupar(textosDoArtigo(a.title, a.excerpt, a.content, a.faqs))
    writeFileSync(`out/traducao/${slug}.json`, JSON.stringify({ versao: versaoDe(partes), partes }))
    n++
  }

  // Dicionários: as frases revistas à mão em messages/ e as de traducoes/.
  const pt = ler('messages/pt.json') as Record<string, Record<string, string>>
  const procuras = LINGUAS.map((l) => {
    const dic: Record<string, string> = {}
    const msg = ler(`messages/${l}.json`) as typeof pt
    for (const [s, chaves] of Object.entries(pt)) {
      for (const [k, v] of Object.entries(chaves)) if (msg[s]?.[k] && !/[{}]/.test(v)) dic[chaveDeAtributo(v)] = msg[s][k]
    }
    Object.assign(dic, ler(`traducoes/${l}.json`))
    writeFileSync(`out/traducoes/${l}.json`, JSON.stringify(dic))
    return criarProcura(dic)
  })

  // Páginas primeiro: se a quota acabar a meio, ficam os artigos para o fim.
  const ficheiros = paginas('out').sort((a, b) => Number(a.includes('/blog/')) - Number(b.includes('/blog/')) || a.localeCompare(b))
  const vistos = new Set<string>()
  // Conta como repetida uma frase em que só mudam os números.
  const semNumeros = (s: string) => s.replace(/⟦\d+⟧|\d+(?:[.,:]\d+)*/g, (m) => (m.startsWith('⟦') ? m : '#'))
  const formas = new Set<string>()
  const partes: string[][] = []
  /** Textos por traduzir que ainda não apareceram noutra página. */
  const novosDe = (textos: string[]) => {
    const novos: string[] = []
    for (const t of textos) {
      if (!ehTexto(t) || vistos.has(t)) continue
      vistos.add(t)
      if (procuras.every((p) => p(t) !== null)) continue
      if (formas.has(semNumeros(t))) continue
      formas.add(semNumeros(t))
      novos.push(t)
    }
    return novos
  }
  partes.push(...agrupar(novosDe(ler('traducoes/textos-interativos.json').textos ?? []), 1600))
  const dosArtigos: string[] = []
  for (const f of ficheiros) {
    const html = readFileSync(f, 'utf8')
    const { arvore, atributos } = lerHtml(html)
    const titulo = descodificar(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '').split(' | ')[0]
    const novos = novosDe([...(f.includes('/blog/') ? [] : [chaveDeAtributo(titulo)]), ...blocosDaArvore(arvore).map((b) => b.chave), ...atributos])
    if (f.includes('/blog/')) dosArtigos.push(...novos)
    else partes.push(...agrupar(novos, 1600))
  }
  // Títulos e resumos são curtos: juntam-se vários artigos em cada parte.
  partes.push(...agrupar(dosArtigos, 1600))
  writeFileSync('out/traducao/paginas-novas.json', JSON.stringify({ versao: '', versoes: partes.map(versaoDe), paginas: true, partes }))
  console.log(`[traducao] ${n} artigos; ${vistos.size} textos nas páginas, ${partes.flat().length} por traduzir (${partes.length} partes, ${partes.flat().join('').length} caracteres)`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
