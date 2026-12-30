/**
 * Calendário de provas de corrida e trail em Portugal.
 * ------------------------------------------------------------------
 * Lista curada manualmente (tal como lib/products.ts) — não existe uma
 * API fiável para calendários de provas em Portugal, por isso os dados
 * são pesquisados e confirmados um a um a partir de fontes reais
 * (sites organizadores, federações, notícias) em vez de gerados.
 *
 * COMO ATUALIZAR:
 *   1. Adicionar uma nova entrada ao array PROVAS abaixo (ou corrigir
 *      uma data/distância existente assim que sair informação oficial).
 *   2. Não é preciso remover provas passadas — a página /calendario
 *      filtra automaticamente por data atual.
 *   3. Nunca inventar datas ou distâncias — se não houver confirmação,
 *      deixar de fora até confirmar.
 *
 * Dados verificados via pesquisa em 2026-07-04 (época 2027: 2026-12-28; provas da Global Sport: 2026-12-30). Datas podem sofrer
 * pequenos ajustes por parte da organização — o link oficial (quando
 * disponível) é sempre a fonte de verdade final.
 */

export type TipoProva = 'Estrada' | 'Trail' | 'Ultra Trail'

export interface Prova {
  /** Nome oficial (ou mais reconhecido) da prova */
  nome: string
  /** Data de início, formato ISO yyyy-mm-dd */
  dataInicio: string
  /** Data de fim, apenas para eventos multi-dia (ex: ultra trails) */
  dataFim?: string
  /** Localização (concelho/cidade) */
  local: string
  /** Distrito ou região, para filtros */
  regiao: string
  tipo: TipoProva
  /** Distâncias/provas disponíveis no evento, ex: ["42km", "21km", "10km"] */
  distancias: string[]
  /** Eventos-bandeira que merecem destaque visual */
  destaque?: boolean
  /** Link oficial, quando confirmado — nunca inventar */
  link?: string
  desc: string
}

export const PROVAS: Prova[] = [
  // ── Estrada ──
  {
    nome: 'Montepio Meia Maratona de Cascais',
    dataInicio: '2026-02-01',
    local: 'Cascais',
    regiao: 'Lisboa',
    tipo: 'Estrada',
    distancias: ['21km', '10km', '5km'],
    link: 'https://www.meiamaratonadecascais.pt/',
    desc: 'Percurso costeiro entre Cascais e Guincho, uma das meias maratonas mais rápidas e populares do calendário nacional. Em 2026 realiza-se a 1 de fevereiro (adiada de 7-8 fevereiro devido às eleições presidenciais).',
  },
  {
    nome: 'Hyundai Meia Maratona de Lisboa',
    dataInicio: '2026-03-08',
    local: 'Lisboa',
    regiao: 'Lisboa',
    tipo: 'Estrada',
    distancias: ['21km'],
    desc: 'Meia maratona pelo centro histórico de Lisboa, organizada pelo mesmo grupo da Maratona de Lisboa.',
  },
  {
    nome: 'Lisbon Eco Marathon',
    dataInicio: '2026-04-12',
    local: 'Lisboa',
    regiao: 'Lisboa',
    tipo: 'Estrada',
    distancias: ['42km', '21km', '12km', 'Caminhada'],
    desc: 'Maratona com pegada reduzida e opções de meia distância e caminhada, pensada para toda a família.',
  },
  {
    nome: 'Meia Maratona de Vila Real',
    dataInicio: '2026-04-12',
    local: 'Vila Real',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['21km'],
    desc: 'Prova de referência na região de Trás-os-Montes, com percurso exigente pela cidade de Vila Real.',
  },
  {
    nome: 'BMCar Meia Maratona do Cávado',
    dataInicio: '2026-04-12',
    local: 'Barcelos',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['21km'],
    desc: 'Percurso ao longo do rio Cávado, uma das provas mais consolidadas do distrito de Braga.',
  },
  {
    nome: 'Maratona Filhos da Freita',
    dataInicio: '2026-04-18',
    local: 'Arouca',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['42km'],
    desc: 'Maratona de estrada na região de Arouca, com paisagem serrana como pano de fundo.',
  },
  {
    nome: 'Meia Maratona de Ponte de Sor',
    dataInicio: '2026-04-30',
    local: 'Ponte de Sor',
    regiao: 'Alentejo',
    tipo: 'Estrada',
    distancias: ['21km'],
    desc: 'Prova de referência no Alentejo, percurso plano e rápido.',
  },
  {
    nome: 'Meia Maratona do Concelho de Santiago',
    dataInicio: '2026-05-03',
    local: 'Santiago do Cacém',
    regiao: 'Alentejo',
    tipo: 'Estrada',
    distancias: ['21km'],
    desc: 'Prova que percorre o concelho de Santiago do Cacém, no distrito de Setúbal.',
  },
  {
    nome: 'Meia Maratona das Cantarinhas',
    dataInicio: '2026-05-10',
    local: 'Bragança',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['21km'],
    desc: 'Prova tradicional de Bragança, uma das mais antigas do interior norte.',
  },
  {
    nome: 'Meia Maratona de Cortegaça',
    dataInicio: '2026-05-10',
    local: 'Cortegaça, Ovar',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['21km'],
    desc: 'Prova costeira na região de Ovar, com bom ambiente de comunidade local.',
  },
  {
    nome: 'Meia Maratona de Almada',
    dataInicio: '2026-05-10',
    local: 'Almada',
    regiao: 'Lisboa',
    tipo: 'Estrada',
    distancias: ['21km'],
    desc: 'Percurso com vista para o Tejo e Lisboa, na margem sul.',
  },
  {
    nome: 'Meia Maratona do Douro Vinhateiro',
    dataInicio: '2026-05-24',
    local: 'Peso da Régua',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['21km'],
    desc: 'Uma das provas mais cénicas do país, a correr entre vinhas do Douro classificado como Património da Humanidade.',
    destaque: true,
  },
  {
    nome: 'Meia Maratona Atlântico Ocidental',
    dataInicio: '2026-06-06',
    local: 'Ilha das Flores, Açores',
    regiao: 'Açores',
    tipo: 'Estrada',
    distancias: ['21km'],
    desc: 'A meia maratona mais a Ocidente da Europa, na ilha das Flores.',
  },
  {
    nome: 'Meia Maratona Douro Run',
    dataInicio: '2026-06-07',
    local: 'Gondomar',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['21km'],
    desc: 'Prova ribeirinha ao longo do Douro, na área metropolitana do Porto.',
  },
  {
    nome: 'Meia Maratona do Porto',
    dataInicio: '2026-09-13',
    local: 'Porto',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['21km'],
    desc: 'Uma das meias maratonas mais concorridas do Norte, em preparação direta para a Maratona do Porto de novembro.',
  },
  {
    nome: '48.ª Meia Maratona de São João das Lampas',
    dataInicio: '2026-09-12',
    local: 'Sintra',
    regiao: 'Lisboa',
    tipo: 'Estrada',
    distancias: ['21km', '13km'],
    link: 'https://lap2go.com/pt/event/mm-sao-joao-das-lampas-2026/regulamento.html',
    desc: 'Uma das provas de estrada mais antigas de Portugal, com percurso exigente por estradas rurais e paisagens saloias do concelho de Sintra. Data corrigida em 2026-08-18: a organização confirma 12 (não 13) de setembro.',
  },
  {
    nome: '17.ª Meia Maratona do Concelho de Castro Marim — Flor de Sal',
    dataInicio: '2026-09-12',
    local: 'Altura, Castro Marim',
    regiao: 'Algarve',
    tipo: 'Estrada',
    distancias: ['21km', '10,5km'],
    link: 'https://www.crono.aaalgarve.org/uploads/ficheiros/eventos/4f7cc90.pdf',
    desc: 'Prova algarvia noturna (partida às 20h00) junto à Pista de Atletismo de Altura, na Reserva Natural do Sapal. Data corrigida em 2026-08-18: a organização confirma 12 (não 13) de setembro.',
  },
  {
    nome: 'Meia Maratona da Benedita',
    dataInicio: '2026-09-13',
    local: 'Benedita, Alcobaça',
    regiao: 'Centro',
    tipo: 'Estrada',
    distancias: ['21km', '10km', '5km'],
    link: 'https://waitastart.com/regulamentos/reg_mmbenedita26_v3.pdf',
    desc: 'Prova organizada pelos Bombeiros Voluntários da Benedita, com meia maratona, corrida de 10 km e caminhada de 5 km no mesmo dia — boa opção para grupos com objetivos diferentes.',
  },
  {
    nome: 'Meia Maratona Loures-Odivelas-Loures',
    dataInicio: '2026-09-20',
    local: 'Odivelas',
    regiao: 'Lisboa',
    tipo: 'Estrada',
    distancias: ['21km', '10km', '5km'],
    link: 'https://werun.pt/eventos/meia-maratona-loures-odivelas-loures-2026/',
    desc: 'Prova conjunta dos municípios de Loures e Odivelas, com percurso certificado pela World Athletics — recupera uma ligação entre as duas cidades que existia nos anos 80 e 90.',
  },
  {
    nome: 'Meia Maratona do Ameal',
    dataInicio: '2026-09-27',
    local: 'Coimbra',
    regiao: 'Centro',
    tipo: 'Estrada',
    distancias: ['21km', '10,3km'],
    link: 'https://stopandgo.net/events/meia-maratona-do-ameal-arte-e-meios-2026',
    desc: 'Uma das meias maratonas mais rápidas do país, com apenas 66 metros de desnível positivo acumulado nos 21,0975 km entre Taveiro, Ameal e Arzila — homologada pela FPA e certificada pela World Athletics.',
  },
  {
    nome: 'Meia-Maratona Cidade de Ovar',
    dataInicio: '2026-10-04',
    local: 'Ovar',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['21km', '10km'],
    link: 'https://mmovar.afis.pt/',
    desc: '36.ª edição de uma das provas mais consolidadas do calendário nacional, integrada no Global Calendar da World Athletics e no Circuito Estrelas de Portugal.',
  },
  {
    nome: 'Meia Maratona de Leiria',
    dataInicio: '2026-10-18',
    local: 'Leiria',
    regiao: 'Centro',
    tipo: 'Estrada',
    distancias: ['21km', '10km', '5km'],
    link: 'https://waitastart.com/regulamentos/reg_mmleiria26.pdf',
    desc: 'Meia maratona com reconhecimento nacional e internacional, a par de uma corrida de 10 km e caminhada de 5 km — boa opção para famílias e grupos com objetivos diferentes.',
  },
  {
    nome: 'Generali Tranquilidade Meia Maratona dos Descobrimentos',
    dataInicio: '2026-11-29',
    local: 'Belém, Lisboa',
    regiao: 'Lisboa',
    tipo: 'Estrada',
    distancias: ['21km', '10km', '4km'],
    link: 'https://meiamaratonadosdescobrimentos.com/',
    desc: 'Prova ponto a ponto entre a Praça do Império e o Museu da Marinha, junto ao Tejo — um dos grandes fins de festa do calendário de outono em Lisboa.',
  },
  {
    nome: 'Gerês Extreme Marathon — Meia Maratona',
    dataInicio: '2026-11-27',
    dataFim: '2026-11-29',
    local: 'Vila do Gerês, Terras de Bouro',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['21km', '42km', '90km', '14km', '12km'],
    link: 'https://carlossanatureevents.com/gema',
    desc: 'Evento de estrada em ambiente de montanha dentro do Parque Nacional da Peneda-Gerês, com formato de semi-autonomia — a meia maratona (21 km) parte às 09h15 de domingo, dia 29.',
  },
  {
    nome: 'EstrelAçor Trail Ultra Endurance',
    dataInicio: '2026-10-02',
    local: 'Serra da Estrela',
    regiao: 'Centro',
    tipo: 'Ultra Trail',
    distancias: ['Ultra Endurance'],
    desc: 'Prova de ultra resistência na Serra da Estrela, para atletas experientes em provas de longa duração.',
  },
  {
    nome: 'Ultra Maratona Atlântica',
    dataInicio: '2026-07-19',
    local: 'Melides – Tróia',
    regiao: 'Alentejo',
    tipo: 'Ultra Trail',
    distancias: ['Ultra Maratona'],
    desc: 'Ultra maratona costeira entre Melides e Tróia, no litoral alentejano.',
  },
  {
    nome: 'Estrela Road Challenge',
    dataInicio: '2026-10-25',
    local: 'Manteigas, Guarda',
    regiao: 'Centro',
    tipo: 'Estrada',
    distancias: ['42km', '21km'],
    desc: 'Maratona e meia maratona de estrada na Serra da Estrela, com desnível acentuado e paisagem de montanha.',
  },
  {
    nome: 'EDP Maratona de Lisboa',
    dataInicio: '2026-10-10',
    local: 'Carcavelos → Lisboa',
    regiao: 'Lisboa',
    tipo: 'Estrada',
    distancias: ['42.195km'],
    destaque: true,
    link: 'https://maratonaclubedeportugal.com/en/prova/edp-lisbon-marathon-2026/',
    desc: 'A maratona mais prestigiada de Portugal, com estatuto World Athletics Elite Label. Percurso de Carcavelos até à Praça do Comércio, junto ao Tejo. Partida às 8h00.',
  },
  {
    nome: 'Confluência Trail',
    dataInicio: '2026-11-21',
    dataFim: '2026-11-22',
    local: 'Norte de Portugal',
    regiao: 'Norte',
    tipo: 'Trail',
    distancias: ['Várias distâncias'],
    desc: 'Evento de trail em dois dias, com percursos de diferentes níveis de exigência.',
  },
  {
    nome: 'ALUT — Algarviana Ultra Trail',
    dataInicio: '2026-11-26',
    dataFim: '2026-11-29',
    local: 'Algarve',
    regiao: 'Algarve',
    tipo: 'Ultra Trail',
    distancias: ['Ultra multi-etapas'],
    desc: 'Ultra trail de vários dias ao longo da Via Algarviana, uma das travessias mais longas do país.',
    destaque: true,
  },
  {
    nome: 'Maratona do Porto',
    dataInicio: '2026-11-08',
    local: 'Porto',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['42km', '10km', '6km (mini-maratona)'],
    destaque: true,
    link: 'https://www.maratonadoporto.com/pt/informacoes-2026/',
    desc: 'Maratona com partida junto ao SEALIFE Porto e chegada no Queimódromo/Parque da Cidade. Partida às 8h00, com opções de 10km e mini-maratona de 6km para toda a família.',
  },
  {
    nome: 'São Silvestre El Corte Inglés (Lisboa)',
    dataInicio: '2026-12-20',
    local: 'Lisboa',
    regiao: 'Lisboa',
    tipo: 'Estrada',
    distancias: ['10km'],
    desc: 'Tradicional corrida de fim de ano em Lisboa, com o apoio do El Corte Inglés. Hora de início ainda a definir pela organização.',
  },
  {
    nome: 'São Silvestre do Porto',
    dataInicio: '2026-12-28',
    local: 'Porto',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['10km'],
    desc: '31ª edição da tradicional corrida de passagem de ano no Porto. Início às 18h00.',
  },
  {
    nome: 'São Silvestre da Amadora',
    dataInicio: '2026-12-31',
    local: 'Amadora',
    regiao: 'Lisboa',
    tipo: 'Estrada',
    distancias: ['10km'],
    desc: 'Uma das poucas São Silvestres que mantém a data tradicional de 31 de dezembro. Início às 18h00.',
  },

  // ── Trail / Ultra Trail ──
  {
    nome: 'Circuito Nacional de Trail Ultra Endurance — 100K',
    dataInicio: '2026-03-27',
    local: 'A confirmar',
    regiao: 'Nacional',
    tipo: 'Ultra Trail',
    distancias: ['100km'],
    desc: 'Prova de ultra endurance de 100km integrada no circuito nacional.',
  },
  {
    nome: 'UTME — Ultra Trail',
    dataInicio: '2026-03-27',
    local: 'A confirmar',
    regiao: 'Nacional',
    tipo: 'Ultra Trail',
    distancias: ['120km'],
    desc: 'Uma das ultra trails mais longas do circuito nacional, 120km de exigência técnica.',
  },
  {
    nome: 'MIUT — Madeira Island Ultra Trail (Legend)',
    dataInicio: '2026-04-25',
    dataFim: '2026-04-26',
    local: 'Ilha da Madeira',
    regiao: 'Madeira',
    tipo: 'Ultra Trail',
    distancias: ['115km (Legend)', '80km (Advanced)', '56km (Discover)', '40km (Marathon)', '17km (Starter)'],
    destaque: true,
    link: 'https://miutmadeira.com/',
    desc: 'Uma das ultra trails mais icónicas da Europa, atravessando a Madeira de ponta a ponta com um perfil de desnível brutal. Cinco distâncias à escolha, dos 17km aos 115km.',
  },
  {
    nome: 'Estrela Grande Trail',
    dataInicio: '2026-05-08',
    dataFim: '2026-05-10',
    local: 'Manteigas, Serra da Estrela',
    regiao: 'Centro',
    tipo: 'Ultra Trail',
    distancias: ['105km (ultra)', '50km', '35km', '15km', '6km (subida)'],
    destaque: true,
    desc: 'Evento de trail de vários dias na Serra da Estrela, com opções desde a subida curta de 6km até ao ultra de 105km.',
  },
  {
    nome: 'TPG — Trail',
    dataInicio: '2026-05-02',
    local: 'A confirmar',
    regiao: 'Nacional',
    tipo: 'Ultra Trail',
    distancias: ['115km'],
    desc: 'Ultra trail de 115km integrada no calendário nacional de trail de longa distância.',
  },
  {
    nome: 'MCT — Circuito Nacional de Trail Ultra',
    dataInicio: '2026-06-05',
    local: 'A confirmar',
    regiao: 'Nacional',
    tipo: 'Ultra Trail',
    distancias: ['58km'],
    desc: 'Prova de ultra trail de 58km do circuito nacional.',
  },
  {
    nome: 'DMUT — Trail Ultra',
    dataInicio: '2026-06-07',
    local: 'A confirmar',
    regiao: 'Nacional',
    tipo: 'Ultra Trail',
    distancias: ['51km'],
    desc: 'Ultra trail de 51km do circuito nacional.',
  },
  {
    nome: 'CMT — Circuito Nacional de Trail',
    dataInicio: '2026-06-19',
    local: 'A confirmar',
    regiao: 'Nacional',
    tipo: 'Trail',
    distancias: ['35km'],
    desc: 'Prova de trail de 35km do circuito nacional.',
  },
  {
    nome: 'Trail Ultra Médio',
    dataInicio: '2026-06-19',
    local: 'A confirmar',
    regiao: 'Nacional',
    tipo: 'Ultra Trail',
    distancias: ['60km'],
    desc: 'Ultra trail de distância média (60km) do circuito nacional.',
  },
  {
    nome: 'Ultra Trail Vila de Mouros',
    dataInicio: '2026-06-21',
    local: 'Vila de Mouros',
    regiao: 'Norte',
    tipo: 'Ultra Trail',
    distancias: ['45km'],
    desc: 'Ultra trail com percurso técnico na região de Vila de Mouros.',
  },
  {
    nome: 'Trail Longo — Circuito Nacional',
    dataInicio: '2026-06-21',
    local: 'A confirmar',
    regiao: 'Nacional',
    tipo: 'Trail',
    distancias: ['42km'],
    desc: 'Trail de distância longa (42km) do circuito nacional.',
  },
  {
    nome: 'Trail e Ultra Trail Serra da Freita',
    dataInicio: '2026-06-27',
    dataFim: '2026-06-28',
    local: 'Arouca, Serra da Freita',
    regiao: 'Norte',
    tipo: 'Ultra Trail',
    distancias: ['Trail', 'Ultra Trail'],
    desc: 'Evento de dois dias na Serra da Freita, com opções de trail e ultra trail na região de Arouca (Geopark Arouca).',
  },

  // ── Maratonas Internacionais ──
  // As 6 World Marathon Majors clássicas + Sydney (juntou-se recentemente ao
  // circuito Abbott World Marathon Majors) + Valência e Sevilha, as duas
  // maratonas europeias mais procuradas por corredores portugueses para
  // bater recordes pessoais (percursos rápidos e planos).
  {
    nome: 'Maratona de Tóquio',
    dataInicio: '2026-03-01',
    local: 'Tóquio, Japão',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    destaque: true,
    link: 'https://www.marathon.tokyo/en/',
    desc: 'Uma das 6 World Marathon Majors, a abrir a época de maratonas de topo em 2026.',
  },
  {
    nome: 'Maratona de Sevilha (Zurich Maratón de Sevilla)',
    dataInicio: '2026-02-15',
    local: 'Sevilha, Espanha',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    link: 'https://www.zurichmaratonsevilla.es/',
    desc: 'Uma das maratonas mais rápidas e planas da Europa, muito popular entre corredores portugueses à procura de recorde pessoal.',
  },
  {
    nome: 'Maratona de Boston',
    dataInicio: '2026-04-20',
    local: 'Boston, Estados Unidos',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    destaque: true,
    link: 'https://www.baa.org/races/boston-marathon/',
    desc: 'A maratona mais antiga do mundo em formato anual e uma das 6 World Marathon Majors — só se corre com tempo de qualificação.',
  },
  {
    nome: 'Maratona de Londres (TCS London Marathon)',
    dataInicio: '2026-04-26',
    local: 'Londres, Reino Unido',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    destaque: true,
    link: 'https://www.londonmarathonevents.co.uk/london-marathon',
    desc: 'Uma das 6 World Marathon Majors, com um dos ambientes mais emblemáticos do atletismo mundial.',
  },
  {
    nome: 'Maratona de Sydney',
    dataInicio: '2026-08-30',
    local: 'Sydney, Austrália',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    link: 'https://www.tcssydneymarathon.com/',
    desc: 'A mais recente adição ao circuito Abbott World Marathon Majors, a 7ª Major.',
  },
  {
    nome: 'Maratona de Berlim',
    dataInicio: '2026-09-27',
    local: 'Berlim, Alemanha',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    destaque: true,
    link: 'https://www.bmw-berlin-marathon.com/en/',
    desc: 'Uma das 6 World Marathon Majors e o percurso mais rápido do mundo — palco de vários recordes do mundo.',
  },
  {
    nome: 'Maratona de Chicago',
    dataInicio: '2026-10-11',
    local: 'Chicago, Estados Unidos',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    destaque: true,
    link: 'https://www.chicagomarathon.com/',
    desc: 'Uma das 6 World Marathon Majors, percurso rápido e plano pelo centro de Chicago.',
  },
  {
    nome: 'Maratona de Atenas',
    dataInicio: '2026-11-08',
    local: 'Atenas, Grécia',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    link: 'https://www.athensauthenticmarathon.gr/en',
    desc: 'A maratona original, sobre o percurso histórico de Maratona a Atenas, com chegada no Estádio Panatenaico. Fim de semana de 7-8 de novembro de 2026.',
  },
  {
    nome: 'Maratona de Budapeste',
    dataInicio: '2026-10-11',
    local: 'Budapeste, Hungria',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    link: 'https://marathon.runinbudapest.com/',
    desc: 'Maratona internacional com percurso pelas margens do Danúbio.',
  },
  {
    nome: 'Maratona de Amesterdão',
    dataInicio: '2026-10-18',
    local: 'Amesterdão, Países Baixos',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    link: 'https://www.tcsamsterdammarathon.eu/',
    desc: 'Uma das maratonas mais rápidas da Europa, com chegada no Estádio Olímpico de Amesterdão.',
  },
  {
    nome: 'Maratona de Frankfurt',
    dataInicio: '2026-10-25',
    local: 'Frankfurt, Alemanha',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    link: 'https://www.frankfurt-marathon.com/en/',
    desc: 'Maratona rápida e bem organizada no centro financeiro da Alemanha.',
  },
  {
    nome: 'Maratona de Nova Iorque (TCS New York City Marathon)',
    dataInicio: '2026-11-01',
    local: 'Nova Iorque, Estados Unidos',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    destaque: true,
    link: 'https://www.nyrr.org/tcsnycmarathon',
    desc: 'A 50ª edição da maior maratona do mundo em número de participantes, uma das 6 World Marathon Majors, atravessando os 5 bairros de Nova Iorque.',
  },
  {
    nome: 'Meia Maratona de Sevilha',
    dataInicio: '2026-11-29',
    local: 'Sevilha, Espanha',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['21km'],
    link: 'https://en.mediomaratondesevilla.es/',
    desc: '32ª edição de uma das meias maratonas mais rápidas de Espanha.',
  },
  {
    nome: 'Maratona de Valência (Maratón Valencia Trinidad Alfonso)',
    dataInicio: '2026-12-06',
    local: 'Valência, Espanha',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    destaque: true,
    link: 'https://www.valenciaciudaddelrunning.com/en/marathon/info-registration-2026/',
    desc: 'World Athletics Platinum Label, percurso plano e rápido — a maratona europeia preferida de muitos corredores portugueses para bater o recorde pessoal.',
  },
  // ── Época 2027 ──
  // Adicionadas a 2026-12-28. Cada data foi confirmada numa fonte do
  // organizador, regulamento oficial ou imprensa que cita a organização
  // (fonte indicada em comentário). Provas só confirmadas em agregadores
  // (ex.: Finishers) ficaram de fora até haver confirmação oficial.
  {
    // Fonte: regulamento oficial (Stopandgo), 8.ª edição
    nome: 'Vouga Trail',
    dataInicio: '2027-01-08',
    dataFim: '2027-01-10',
    local: 'Sever do Vouga, Aveiro',
    regiao: 'Centro',
    tipo: 'Ultra Trail',
    distancias: ['55km', '38km', '22km', '14km', '5km'],
    desc: '8.ª edição, organizada pela AZtrail e pelo Município de Sever do Vouga, com provas entre 8 e 10 de janeiro de 2027. A distância mais longa é o Ultra de 55 km.',
  },
  {
    // Fonte: comunicado do Montepio (patrocinador principal)
    nome: 'Montepio Meia Maratona de Cascais',
    dataInicio: '2027-02-06',
    dataFim: '2027-02-07',
    local: 'Cascais',
    regiao: 'Lisboa',
    tipo: 'Estrada',
    distancias: ['21km', '10km', '5km'],
    destaque: true,
    link: 'https://www.meiamaratonadecascais.pt/',
    desc: '11.ª edição na Baía de Cascais. Provas jovens a 6 de fevereiro; meia maratona, 10 km e 5 km a 7 de fevereiro de 2027.',
  },
  {
    // Fonte: andalucia.com («confirmed by official website») e calendário marathons.com
    nome: 'Maratona de Sevilha (Zurich Maratón de Sevilla)',
    dataInicio: '2027-02-21',
    local: 'Sevilha, Espanha',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    link: 'https://www.zurichmaratonsevilla.es/',
    desc: 'Uma das maratonas mais planas e rápidas da Europa e das mais procuradas por corredores portugueses. Em 2027 realiza-se a 21 de fevereiro.',
  },
  {
    // Fonte: regulamento oficial do Maratona Clube de Portugal (março de 2027)
    nome: 'EDP Meia Maratona de Lisboa',
    dataInicio: '2027-03-07',
    local: 'Almada – Lisboa (Ponte 25 de Abril)',
    regiao: 'Lisboa',
    tipo: 'Estrada',
    distancias: ['21km', '10km'],
    destaque: true,
    link: 'https://maratonaclubedeportugal.com',
    desc: 'A meia maratona com partida na Ponte 25 de Abril, agora com a EDP como patrocinador principal. Realiza-se a 7 de março de 2027, com a prova de 10 km no mesmo dia.',
  },
  {
    // Fonte: página oficial da prova
    nome: 'Maratona de Tóquio',
    dataInicio: '2027-03-07',
    local: 'Tóquio, Japão',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    destaque: true,
    link: 'https://www.marathon.tokyo/en/',
    desc: 'Uma das World Marathon Majors. Em 2027 realiza-se no domingo, 7 de março.',
  },
  {
    // Fonte: site oficial
    nome: 'Maratona de Barcelona (Zurich Marató de Barcelona)',
    dataInicio: '2027-03-14',
    local: 'Barcelona, Espanha',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    link: 'https://zurichmaratobarcelona.es/en',
    desc: 'Maratona urbana de Barcelona, a 14 de março de 2027, com inscrições já abertas no site oficial.',
  },
  {
    // Fonte: regulamento oficial RRTM27
    nome: 'Maratona de Roma (Run Rome The Marathon)',
    dataInicio: '2027-03-14',
    local: 'Roma, Itália',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    link: 'https://www.runromethemarathon.com',
    desc: 'Maratona pelo centro histórico de Roma, no domingo, 14 de março de 2027.',
  },
  {
    // Fonte: regulamento e site oficiais (Global Sport), lidos a 2026-12-30.
    // Locais de partida e chegada ainda por anunciar.
    nome: 'Meia Maratona de Gaia',
    dataInicio: '2027-03-14',
    local: 'Vila Nova de Gaia',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['21km', '10km'],
    link: 'https://gaia-half-marathon.com',
    desc: 'Meia maratona junto ao Atlântico, no domingo, 14 de março de 2027, às 9h00, com mini maratona de 10 km e caminhada solidária de 5 km. Fica seis semanas antes da Maratona da Europa, em Aveiro.',
  },
  {
    // Fonte: Stadion (imprensa desportiva, 09/09/2026) e Sortir à Paris
    nome: 'Maratona de Paris (50.ª edição)',
    dataInicio: '2027-04-04',
    local: 'Paris, França',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    desc: 'Edição comemorativa dos 50 anos, a 4 de abril de 2027, agora com organização da Cadence.',
  },
  {
    // Fonte: B.A.A. (organizador)
    nome: 'Maratona de Boston',
    dataInicio: '2027-04-19',
    local: 'Boston, Estados Unidos',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    destaque: true,
    link: 'https://www.baa.org',
    desc: '131.ª edição, no Patriots\u2019 Day, segunda-feira, 19 de abril de 2027. Exige tempo de qualificação.',
  },
  {
    // Fonte: regulamento oficial da 7.ª edição
    nome: 'Maratona da Europa – Aveiro',
    dataInicio: '2027-04-24',
    dataFim: '2027-04-25',
    local: 'Aveiro',
    regiao: 'Centro',
    tipo: 'Estrada',
    distancias: ['42km', '21km', '10km'],
    destaque: true,
    link: 'https://europemarathon.eu',
    desc: '7.ª edição, entre Aveiro e o concelho de Ílhavo: 10 km no sábado, 24 de abril; maratona, meia maratona e caminhada de 5 km no domingo, 25 de abril de 2027. Partidas às 8h00. A maratona tem 146 m de subida acumulada.',
  },
  {
    // Fonte: DN Madeira (13/10/2026), citando a organização
    nome: 'MIUT — Madeira Island Ultra Trail',
    dataInicio: '2027-04-24',
    dataFim: '2027-04-25',
    local: 'Ilha da Madeira',
    regiao: 'Madeira',
    tipo: 'Ultra Trail',
    distancias: ['110km (Legend)'],
    destaque: true,
    desc: 'O maior ultra trail de Portugal, a 24 e 25 de abril de 2027. As 800 vagas da MIUT Legend (110 km) esgotaram no primeiro dia de inscrições. Confirma as restantes distâncias no site da organização.',
  },
  {
    // Fonte: regulamento oficial (Lap2Go)
    nome: 'Trail Run Real Priolo',
    dataInicio: '2027-04-24',
    local: 'Nordeste, São Miguel',
    regiao: 'Açores',
    tipo: 'Trail',
    distancias: ['49km', '30km', '18km', '12km'],
    desc: 'Trail no concelho do Nordeste, em São Miguel, a 24 de abril de 2027. A prova mais longa tem cerca de 49 km.',
  },
  {
    // Fonte: Abbott World Marathon Majors
    nome: 'Maratona de Londres (TCS London Marathon)',
    dataInicio: '2027-04-24',
    dataFim: '2027-04-25',
    local: 'Londres, Reino Unido',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    destaque: true,
    desc: 'Pela primeira vez em dois dias, 24 e 25 de abril de 2027. Cada corredor corre só num dos dias.',
  },
  {
    // Fonte: esmadrid.com (turismo da Câmara de Madrid) e calendário marathons.com
    nome: 'Maratona de Madrid (Zurich Rock \u2019n\u2019 Roll Running Series)',
    dataInicio: '2027-04-25',
    local: 'Madrid, Espanha',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['42km'],
    desc: 'Maratona de Madrid, no domingo, 25 de abril de 2027.',
  },
  {
    // Fonte: site oficial UTMB
    nome: 'Oh Meu Deus by UTMB',
    dataInicio: '2027-04-30',
    dataFim: '2027-05-02',
    local: 'Serra da Estrela (Seia)',
    regiao: 'Centro',
    tipo: 'Ultra Trail',
    distancias: ['100 milhas', '100km', '50km', '20km'],
    destaque: true,
    link: 'https://ohmeudeus.utmb.world',
    desc: 'Prova do circuito UTMB World Series na Serra da Estrela, de 30 de abril a 2 de maio de 2027.',
  },
  {
    // Fonte: página de inscrição oficial (UltraSignup); distâncias ainda por publicar
    nome: 'Ultra Blue Island by Azores Trail Run',
    dataInicio: '2027-04-30',
    dataFim: '2027-05-02',
    local: 'Horta, Faial',
    regiao: 'Açores',
    tipo: 'Ultra Trail',
    distancias: [],
    desc: 'Ultra trail na ilha do Faial, de 30 de abril a 2 de maio de 2027. As distâncias da edição de 2027 ainda não estão publicadas; confirma junto da organização.',
  },
  {
    // Fonte: regulamento oficial (Global Sport), lido a 2026-12-30
    nome: 'Meia Maratona do Douro Vinhateiro',
    dataInicio: '2027-05-30',
    local: 'Peso da Régua',
    regiao: 'Norte',
    tipo: 'Estrada',
    distancias: ['21km'],
    destaque: true,
    link: 'https://douro-half-marathon.com',
    desc: '20.ª edição, no domingo, 30 de maio de 2027, às 9h00. Parte da Barragem de Bagaúste e termina na Avenida do Douro, em Peso da Régua, pela paisagem do Alto Douro Vinhateiro, Património Mundial. Há também uma caminhada de 5 km.',
  },
  {
    // Fonte: site oficial (Valencia Ciudad del Running)
    nome: 'Meia Maratona de Valência (Medio Maratón Valencia Trinidad Alfonso)',
    dataInicio: '2027-10-24',
    local: 'Valência, Espanha',
    regiao: 'Internacional',
    tipo: 'Estrada',
    distancias: ['21km'],
    link: 'https://www.valenciaciudaddelrunning.com',
    desc: 'Uma das meias maratonas mais rápidas do mundo, a 24 de outubro de 2027.',
  },
  {
    // Fonte: site oficial (Global Sport), lido a 2026-12-30. O regulamento
    // publicado ainda é o de 2026: só a distância da maratona é certa.
    nome: 'Maratona do Algarve',
    dataInicio: '2027-12-05',
    local: 'Vilamoura, Loulé',
    regiao: 'Algarve',
    tipo: 'Estrada',
    distancias: ['42km'],
    link: 'https://algarvemarathon.com',
    desc: '2.ª edição, no domingo, 5 de dezembro de 2027, com base na Marina de Vilamoura. O regulamento de 2027 ainda não está publicado; confirma as restantes distâncias e os horários no site da organização.',
  },
]

/** Devolve apenas as provas cuja data de início ainda não passou. */
export function provasFuturas(referencia: Date = new Date()): Prova[] {
  const hoje = new Date(referencia.getFullYear(), referencia.getMonth(), referencia.getDate())
  return PROVAS
    .filter((p) => new Date(p.dataInicio) >= hoje)
    .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio))
}

/** Devolve todas as provas ordenadas cronologicamente (passadas e futuras). */
export function todasProvasOrdenadas(): Prova[] {
  return [...PROVAS].sort((a, b) => a.dataInicio.localeCompare(b.dataInicio))
}

export const REGIOES = [
  'Todas', 'Lisboa', 'Norte', 'Centro', 'Alentejo', 'Algarve', 'Açores', 'Madeira', 'Nacional', 'Internacional',
] as const

export const TIPOS_PROVA = ['Todas', 'Estrada', 'Trail', 'Ultra Trail'] as const
