'use client'

/**
 * Traduz no browser os textos das páginas que estão escritos em português no
 * código, a partir de /traducoes/<língua>.json. Não mexe na estrutura da
 * página: só troca o valor dos nós de texto, o que o React tolera (quando o
 * React muda um texto, o observador traduz o novo).
 *
 * Fora daqui: o corpo dos artigos (ArticleTranslate) e tudo o que estiver
 * dentro de data-traducao="nao".
 */
import { useEffect } from 'react'
import { useLocale } from '@/components/LocaleProvider'
import { ATRIBUTOS, blocosDaArvore, chaveDeAtributo, criarProcura, dividir, type No } from '@/lib/dicionario'

type Procura = (chave: string) => string | null

/** Traduções que chegam com a página aberta (artigo traduzido: título, perguntas…). */
const extra = new Map<string, string>()
const EVENTO = 'traducao-extra'
export function juntarTraducoes(pares: [string, string][]) {
  for (const [pt, t] of pares) extra.set(chaveDeAtributo(pt), t)
  window.dispatchEvent(new Event(EVENTO))
}

const carregados = new Map<string, Promise<Record<string, string>>>()
function carregar(url: string): Promise<Record<string, string>> {
  let p = carregados.get(url)
  if (!p) {
    p = fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    p.catch(() => carregados.delete(url))
    carregados.set(url, p)
  }
  return p
}

const SALTAR = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'VIDEO', 'TEXTAREA', 'CODE'])

export function TraduzirPagina() {
  const { locale } = useLocale()

  useEffect(() => {
    if (locale === 'pt') return
    let ativo = true
    let procura: Procura = () => null
    // Valor português de cada nó e o que lá pusemos, para repor e não repetir.
    const textos = new Map<Text, { pt: string; posto: string }>()
    const atributos = new Map<Element, Map<string, { pt: string; posto: string }>>()
    let tituloPt = ''
    let tituloPosto = ''

    const ptDe = (n: Text) => {
      const r = textos.get(n)
      return r && r.posto === n.data ? r.pt : n.data
    }
    const arvore = (el: Element): No<Text> => ({
      etiqueta: el.tagName.toLowerCase(),
      saltar: SALTAR.has(el.tagName) || el.getAttribute('data-traducao') === 'nao' || (el instanceof HTMLElement && el.isContentEditable),
      origem: null as unknown as Text,
      filhos: el instanceof SVGElement ? [] : Array.from(el.childNodes).flatMap((f): No<Text>[] => {
        if (f instanceof Text) return [{ texto: ptDe(f), filhos: [], origem: f }]
        return f instanceof Element ? [arvore(f)] : []
      }),
    })
    const traduzir = (chave: string) => extra.get(chave) ?? procura(chave)

    const porTexto = (n: Text, valor: string) => {
      const pt = ptDe(n)
      if (n.data !== valor) n.data = valor
      textos.set(n, { pt, posto: valor })
    }

    const aplicar = () => {
      if (!ativo) return
      for (const b of blocosDaArvore(arvore(document.body))) {
        const t = traduzir(b.chave)
        const partes = t === null ? null : dividir(t, b.segmentos.length)
        if (!partes) {
          // Sem tradução: se o bloco mudou, não pode ficar meio traduzido.
          for (const n of b.segmentos.flat()) if (textos.has(n)) porTexto(n, ptDe(n))
          continue
        }
        b.segmentos.forEach((nos, i) => {
          // Mantém os espaços das pontas, que separam o texto dos vizinhos.
          const pt = nos.map(ptDe).join('')
          const valor = (/^\s/.test(pt) && !/^\s/.test(partes[i]) ? ' ' : '') + partes[i] + (/\s$/.test(pt) && !/\s$/.test(partes[i]) ? ' ' : '')
          nos.forEach((n, k) => porTexto(n, k === 0 ? valor : ''))
        })
      }
      for (const el of Array.from(document.body.querySelectorAll('[placeholder],[aria-label],[title],[alt]'))) {
        if (el.closest('[data-traducao="nao"]')) continue
        for (const a of ATRIBUTOS) {
          const v = el.getAttribute(a)
          if (!v) continue
          const r = atributos.get(el)?.get(a)
          const pt = r && r.posto === v ? r.pt : v
          const t = traduzir(chaveDeAtributo(pt))
          if (!t || t === v) continue
          el.setAttribute(a, t)
          if (!atributos.has(el)) atributos.set(el, new Map())
          atributos.get(el)!.set(a, { pt, posto: t })
        }
      }
      if (document.title !== tituloPosto) tituloPt = document.title
      const [cabeca, ...resto] = tituloPt.split(' | ')
      const h1 = document.querySelector('h1')
      const t = traduzir(chaveDeAtributo(cabeca)) ?? (location.pathname.startsWith('/blog/') && h1?.firstChild instanceof Text && textos.has(h1.firstChild) ? h1.textContent : null)
      if (t) {
        tituloPosto = [t, ...resto].join(' | ')
        if (document.title !== tituloPosto) document.title = tituloPosto
      }
      // Largar os nós que já saíram da página.
      textos.forEach((_, n) => !n.isConnected && textos.delete(n))
      atributos.forEach((_, e) => !e.isConnected && atributos.delete(e))
    }

    let marcado = 0
    const agendar = () => {
      if (!marcado) marcado = requestAnimationFrame(() => {
        marcado = 0
        aplicar()
        observador.takeRecords()
      })
    }
    const observador = new MutationObserver(agendar)

    /** Textos acrescentados ao site depois da última recolha: pedem-se à função. */
    const pedirNovos = async (dicionario: Record<string, string>) => {
      const { partes } = (await carregar('/traducao/paginas-novas.json')) as unknown as { partes: string[][] }
      const pedidas = new Set<number>()
      const verificar = () => {
        if (!ativo) return
        const naPagina = new Set(blocosDaArvore(arvore(document.body)).map((b) => b.chave))
        partes.forEach(async (parte, p) => {
          if (pedidas.has(p) || !parte.some((x) => naPagina.has(x) && procura(x) === null)) return
          pedidas.add(p)
          const r = await fetch(`/api/traduzir/paginas-novas?l=${locale}&p=${p}`).catch(() => null)
          if (!r?.ok || !ativo) return
          const { traducoes } = (await r.json()) as { traducoes: string[] }
          parte.forEach((x, i) => (dicionario[x] = traducoes[i]))
          procura = criarProcura(dicionario)
          agendar()
        })
      }
      verificar()
      const id = setInterval(verificar, 2000)
      limpezas.push(() => clearInterval(id))
    }

    const limpezas: (() => void)[] = []
    carregar(`/traducoes/${locale}.json`)
      .catch(() => ({}))
      .then((d) => {
        if (!ativo) return
        const dicionario = { ...d }
        procura = criarProcura(dicionario)
        aplicar()
        observador.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [...ATRIBUTOS] })
        observador.observe(document.head, { childList: true, subtree: true, characterData: true })
        window.addEventListener(EVENTO, agendar)
        pedirNovos(dicionario).catch(() => null)
      })

    return () => {
      ativo = false
      observador.disconnect()
      cancelAnimationFrame(marcado)
      window.removeEventListener(EVENTO, agendar)
      limpezas.forEach((f) => f())
      // Repõe o português (a língua seguinte parte sempre do original).
      textos.forEach((r, n) => n.data === r.posto && (n.data = r.pt))
      atributos.forEach((m, e) => m.forEach((r, a) => e.getAttribute(a) === r.posto && e.setAttribute(a, r.pt)))
      if (tituloPosto && document.title === tituloPosto) document.title = tituloPt
      extra.clear()
    }
  }, [locale])

  return null
}

