/**
 * Clubes de atletismo e corrida em Portugal (página /clubes).
 *
 * Tal como em lib/provas.ts, os dados são curados à mão e só entra o que está
 * publicado pelo próprio clube ou por uma entidade oficial, indicada em `fonte`.
 * O que não estiver confirmado fica de fora: nunca preencher por aproximação.
 * Ao rever uma ficha, atualizar `verificadoEm`.
 */

export interface Treino {
  grupo: string
  horario: string
}

export interface Clube {
  slug: string
  nome: string
  localidade: string
  distrito: string
  descricao: string
  /** Só quando o clube publica os horários */
  treinos?: Treino[]
  localTreino?: string
  /** Como entrar em contacto ou fazer a inscrição */
  inscricao: string
  site: { url: string; rotulo: string }
  fonte: { url: string; rotulo: string }
  /** ISO yyyy-mm-dd */
  verificadoEm: string
}

export const CLUBES: Clube[] = [
  {
    slug: 'juventude-vidigalense',
    nome: 'Juventude Vidigalense',
    localidade: 'Leiria',
    distrito: 'Leiria',
    descricao:
      'Clube de atletismo com sede no Estádio Municipal de Leiria. Tem também um Centro Desportivo de Marcha e Corrida, com sessões de manhã e ao fim do dia, à semana.',
    inscricao:
      'As inscrições no Centro de Marcha e Corrida são presenciais, na sede do clube, na porta 2 do Estádio Municipal de Leiria.',
    site: { url: 'https://www.juventudevidigalense.pt/', rotulo: 'Site do clube' },
    fonte: { url: 'https://www.juventudevidigalense.pt/cmc.php', rotulo: 'Juventude Vidigalense' },
    verificadoEm: '2026-12-28',
  },
  {
    slug: 'os-belenenses',
    nome: 'Clube de Futebol «Os Belenenses»',
    localidade: 'Lisboa',
    distrito: 'Lisboa',
    descricao:
      'Clube de Belém com secção de atletismo e treinos para jovens, dos benjamins aos sub-23, em masculinos e femininos.',
    treinos: [
      { grupo: 'Benjamins', horario: 'terça e quinta, 18h00–19h00' },
      { grupo: 'Infantis e iniciados', horario: 'segunda, terça e quinta, 18h00–19h30' },
      { grupo: 'Juvenis, juniores e sub-23', horario: 'segunda, quarta e sexta, 18h45–20h15' },
    ],
    localTreino: 'Pista de atletismo do Estádio do Restelo',
    inscricao: 'O contacto da secção de atletismo está na página da modalidade, no site do clube.',
    site: {
      url: 'https://www.osbelenenses.com/vem-praticar-desporto-no-belenenses/vem-praticar-atletismo-no-belenenses/',
      rotulo: 'Página de atletismo',
    },
    fonte: {
      url: 'https://www.osbelenenses.com/vem-praticar-desporto-no-belenenses/vem-praticar-atletismo-no-belenenses/',
      rotulo: 'Os Belenenses',
    },
    verificadoEm: '2026-12-28',
  },
  {
    slug: 'sporting-clube-de-portugal',
    nome: 'Sporting Clube de Portugal',
    localidade: 'Lisboa',
    distrito: 'Lisboa',
    descricao: 'Clube com equipas de atletismo masculina e feminina e uma academia da modalidade.',
    inscricao: 'As informações e inscrições na academia de atletismo são dadas pelo clube, através dos contactos oficiais.',
    site: { url: 'https://www.sporting.pt/pt/CONTACTOS', rotulo: 'Contactos do clube' },
    fonte: { url: 'https://x.com/SCPModalidades/status/2097362544709062974', rotulo: 'Sporting CP Modalidades' },
    verificadoEm: '2026-12-28',
  },
  {
    slug: 'cs-de-lavra',
    nome: 'Clube de Desporto C+S de Lavra',
    localidade: 'Lavra, Matosinhos',
    distrito: 'Porto',
    descricao:
      'Fundado em 1995 na antiga Escola C+S de Lavra. Forma sobretudo jovens do 2.º e 3.º ciclos e do secundário, com uma secção competitiva de atletismo.',
    inscricao: 'A morada e o telefone do clube estão na página da Junta de Freguesia de Lavra.',
    site: { url: 'https://www.facebook.com/clubedesportolavra/', rotulo: 'Facebook do clube' },
    fonte: {
      url: 'https://www.jf-lavra.pt/freguesia/instituicoes/clube-de-desporto-cs-lavra',
      rotulo: 'Junta de Freguesia de Lavra',
    },
    verificadoEm: '2026-12-28',
  },
  {
    slug: 'juventude-ilha-verde',
    nome: 'Clube Desportivo e Cultural Juventude Ilha Verde',
    localidade: 'Ponta Delgada, São Miguel',
    distrito: 'Açores',
    descricao:
      'Fundado em 2012 e dedicado ao atletismo, com foco na formação. Tem atletas nos escalões jovens, seniores, veteranos e desporto adaptado, e um centro de marcha e corrida.',
    inscricao: 'O clube responde a pedidos de informação pelo formulário da página de contactos.',
    site: { url: 'https://cdcjuventudeilhaverde.pt/contactos.html', rotulo: 'Contactos do clube' },
    fonte: { url: 'https://www.cdcjuventudeilhaverde.pt/', rotulo: 'CDC Juventude Ilha Verde' },
    verificadoEm: '2026-12-28',
  },
]
