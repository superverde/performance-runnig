/**
 * Publica artigos a partir da fila (content/fila/) — 2026-10-20.
 *
 * Porquê: o gerador automático (modelo gratuito na Groq) inventava produtos,
 * números e referências. O Pedro decidiu ter uma reserva de artigos escritos
 * e verificados com antecedência, publicados à cadência de 1 científico + 1
 * comercial por dia. Este script é o único passo de publicação da tarefa
 * diária (.github/workflows/daily-articles.yml): tira da fila os artigos que
 * faltam para cumprir a quota do dia, põe-lhes a data de hoje e move-os para
 * content/blog/. O gerador com IA (generate-articles.mjs) está desligado
 * desde 2026-12-06: se a fila estiver vazia, nesse dia não sai nada e o
 * workflow deixa um aviso.
 *
 * Formato da fila:
 *   content/fila/NNN-<slug>.md   (NNN = ordem de publicação, ex.: 001, 002…)
 *   Frontmatter completo, com `date: 'PENDENTE'` — a data é posta na
 *   publicação. O ficheiro publicado chama-se <slug>.md (sem o prefixo).
 *
 * Não depende do Claude nem do computador do Pedro: só Node e o repositório.
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, '..')
const BLOG_DIR = path.join(ROOT, 'content', 'blog')
const FILA_DIR = path.join(ROOT, 'content', 'fila')
// 2026-12-06 (decisão do Pedro): 1 artigo científico + 1 comercial por dia.
// «Comercial» = categoria Equipamento (artigos com produtos da i-Run).
const QUOTA = { cientifico: 1, comercial: 1 }
const POR_DIA = QUOTA.cientifico + QUOTA.comercial
const AVISO_RESERVA = 7
const tipoDe = (categoria) => (categoria === 'Equipamento' ? 'comercial' : 'cientifico')

// Data de Lisboa — a mesma regra que o site usa para "PUBLICADOS HOJE"
// (lib/data-lisboa.ts). A publicação corre de madrugada em Portugal, quando
// a data de Lisboa e a UTC coincidem, mas assim nunca podem divergir.
const hoje = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date())

function categoriaDe(txt) {
  const m = txt.match(/^category:\s*['"]?([^'"\n]+?)['"]?\s*$/m)
  return m ? m[1].trim() : ''
}

// Conta os artigos de hoje por tipo (científico / comercial).
function artigosDeHoje() {
  const n = { cientifico: 0, comercial: 0 }
  for (const f of fs.readdirSync(BLOG_DIR)) {
    if (!f.endsWith('.md')) continue
    const txt = fs.readFileSync(path.join(BLOG_DIR, f), 'utf8')
    const m = txt.match(/^date:\s*['"]?(\d{4}-\d{2}-\d{2})/m)
    if (m && m[1] === hoje) n[tipoDe(categoriaDe(txt))]++
  }
  return n
}

// Verificação mínima antes de publicar — a qualidade de fundo é garantida
// quando o artigo entra na fila; isto só impede publicar um ficheiro partido.
function problemas(txt) {
  const p = []
  const fm = txt.match(/^---\n([\s\S]*?)\n---\n/)
  if (!fm) return ['sem frontmatter']
  const cab = fm[1]
  for (const campo of ['title', 'category', 'excerpt']) {
    if (!new RegExp(`^${campo}:\\s*\\S`, 'm').test(cab)) p.push(`sem ${campo}`)
  }
  if (!/^date:\s*['"]?PENDENTE['"]?\s*$/m.test(cab)) p.push("date não é 'PENDENTE'")
  const corpo = txt.slice(fm[0].length)
  if (corpo.split(/\s+/).filter(Boolean).length < 500) p.push('corpo com menos de 500 palavras')
  if (!/^##\s*(Referências|Fontes)/mi.test(corpo)) p.push('sem secção de Referências/Fontes')
  return p
}

function main() {
  if (!fs.existsSync(FILA_DIR)) {
    console.log('ℹ️  Sem pasta content/fila — nada a publicar da fila.')
    return
  }
  const fila = fs.readdirSync(FILA_DIR).filter(f => /^\d+-.+\.md$/.test(f)).sort()
  const jaHoje = artigosDeHoje()
  const faltam = {
    cientifico: Math.max(0, QUOTA.cientifico - jaHoje.cientifico),
    comercial: Math.max(0, QUOTA.comercial - jaHoje.comercial),
  }
  console.log(`📅 ${hoje} — já publicados hoje: ${jaHoje.cientifico} científico(s) e ${jaHoje.comercial} comercial(is) (quota ${QUOTA.cientifico}+${QUOTA.comercial}); na fila: ${fila.length}`)

  const fundidos = JSON.parse(fs.readFileSync(path.join(BLOG_DIR, '..', '..', 'lib', 'artigos-fundidos.json'), 'utf8'))
  let publicados = 0
  for (const f of fila) {
    if (faltam.cientifico === 0 && faltam.comercial === 0) break
    const slug = f.replace(/^\d+-/, '').replace(/\.md$/, '')
    const destino = path.join(BLOG_DIR, `${slug}.md`)
    const origem = path.join(FILA_DIR, f)
    if (fs.existsSync(destino)) {
      console.log(`::warning::"${slug}" já existe em content/blog — fica na fila por publicar; remove-o ou muda-lhe o slug.`)
      continue
    }
    if (fundidos[slug]) {
      console.log(`::warning::"${slug}" foi fundido em "${fundidos[slug]}" e redireciona para lá — fica na fila por publicar; remove-o ou muda-lhe o slug.`)
      continue
    }
    const txt = fs.readFileSync(origem, 'utf8')
    const tipo = tipoDe(categoriaDe(txt))
    if (faltam[tipo] === 0) continue // quota deste tipo já cumprida hoje
    const erros = problemas(txt)
    if (erros.length) {
      console.log(`::warning::"${f}" não publicado: ${erros.join('; ')}`)
      continue
    }
    fs.writeFileSync(destino, txt.replace(/^date:\s*['"]?PENDENTE['"]?\s*$/m, `date: '${hoje}'`), 'utf8')
    fs.unlinkSync(origem)
    publicados++
    faltam[tipo]--
    console.log(`✅ Publicado da fila (${tipo}): ${slug}`)
  }

  const restam = fila.length - publicados
  console.log(`📦 Publicados da fila nesta execução: ${publicados}. Restam na fila: ${restam} (~${Math.floor(restam / POR_DIA)} dias).`)
  if (faltam.cientifico > 0) console.log(`::warning::Não havia artigo científico na fila para hoje.`)
  if (faltam.comercial > 0) console.log(`::warning::Não havia artigo comercial (categoria Equipamento) na fila para hoje.`)
  if (restam < AVISO_RESERVA) {
    console.log(`::warning::Reserva de artigos baixa: só ${restam} na fila (~${Math.floor(restam / POR_DIA)} dias).`)
  }
}

main()
