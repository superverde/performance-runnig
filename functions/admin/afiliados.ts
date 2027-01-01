/**
 * GET /admin/afiliados?key=INTERNAL_API_KEY — cliques nos links de afiliado.
 * Os números são lidos e a chave comparada no servidor; a chave nunca vai na página.
 */
import { type Env, getRedis, html, safeEqual } from '../_shared'
import { getAffiliateStats } from '../../lib/affiliate-stats'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

const folha = (corpo: string, status = 200) =>
  html(`<!doctype html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>Cliques de afiliado</title>
<style>body{margin:0;background:#f6f8f5;color:#14201a;font:16px/1.5 system-ui,sans-serif}main{max-width:60rem;margin:auto;padding:2rem 1rem}h1{font-size:1.5rem;margin:0 0 1rem}h2{font-size:1rem;margin:2rem 0 .5rem}dl{display:flex;gap:2rem;margin:0}dt{font-size:.85rem;color:#4b5a52}dd{margin:0;font-size:2rem;font-weight:800}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:.4rem .5rem;border-bottom:1px solid #d9e0db}td:last-child,th:last-child{text-align:right;font-variant-numeric:tabular-nums}</style></head><body><main>${corpo}</main></body></html>`, status)

const tabela = (titulo: string, coluna: string, linhas: [string, number][]) =>
  `<h2>${titulo}</h2>${linhas.length
    ? `<table><tr><th>${coluna}</th><th>Cliques</th></tr>${linhas.map(([a, n]) => `<tr><td>${esc(a)}</td><td>${n}</td></tr>`).join('')}</table>`
    : '<p>Sem cliques.</p>'}`

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const chave = new URL(request.url).searchParams.get('key') ?? ''
  if (!env.INTERNAL_API_KEY || !safeEqual(chave, env.INTERNAL_API_KEY)) {
    return folha('<h1>Acesso restrito</h1><p>Esta página precisa da chave interna no endereço: <code>/admin/afiliados?key=…</code></p>', 403)
  }
  const d = await getAffiliateStats(getRedis(env))
  const soma = (n: number[]) => n.reduce((a, b) => a + b, 0)
  return folha(`<h1>Cliques de afiliado</h1>
<dl><div><dt>Total</dt><dd>${soma(d.ranking.map((r) => r.total))}</dd></div><div><dt>Hoje</dt><dd>${soma(d.today.map((r) => r.count))}</dd></div><div><dt>Produtos</dt><dd>${d.ranking.length}</dd></div></dl>
${tabela('Últimos 7 dias', 'Dia', d.daily.map((x) => [x.date, x.clicks]))}
${tabela('Hoje', 'Produto', d.today.map((x) => [x.product, x.count]))}
${tabela('Desde sempre', 'Produto', d.ranking.map((x) => [x.product, x.total]))}`)
}
