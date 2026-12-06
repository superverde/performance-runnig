/**
 * Data de hoje em Portugal continental ("AAAA-MM-DD"), seja qual for o fuso
 * do servidor (a Vercel corre em UTC) ou do browser do leitor.
 *
 * Porquê (2026-12-06): o "hoje" do site era calculado em UTC. No horário de
 * verão (WEST, UTC+1), entre as 00:00 e as 01:00 de Lisboa o UTC ainda está
 * no dia anterior, e a secção "PUBLICADOS HOJE" mostrava os artigos de
 * ontem. O script da fila (scripts/publicar-da-fila.mjs) usa a mesma regra,
 * para a data posta nos artigos e o "hoje" do site coincidirem sempre.
 */
export const FUSO_SITE = 'Europe/Lisbon'

export function hojeLisboa(agora: Date = new Date()): string {
  // en-CA formata como AAAA-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO_SITE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(agora)
}
