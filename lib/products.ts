/**
 * Inventário de produtos da página /equipamento, do comparador de
 * sapatilhas e dos blocos de parceiro i-Run.
 * ------------------------------------------------------------------
 * 2026-11-18 — TUDO DA i-RUN (decisão do Pedro: nada da Amazon).
 * Cada produto tem um deep link gerado no painel publisher.kwanko.com
 * (campanha i-Run PT P79921, site SA580541) em `linkIrun` (e `link`).
 * Preços e imagens lidos a 18/11/2026 na ficha real de cada produto no
 * i-run.pt (preço do modelo que abre por defeito; "desde" quando varia com
 * a cor ou a versão). Os produtos que a i-Run não vende foram substituídos
 * por equivalentes da i-Run, confirmados no feed de produtos da Kwanko.
 * 2026-11-28 (Black Friday): os 53 preços i-Run voltaram a ser confirmados na
 * ficha; mudaram Speedcross 6, Mafate 5, Speedgoat 7 e Peregrine 16.
 * Os preços mudam (promoções, stock): voltar a confirmar na i-Run antes de
 * mudar `preco`, nunca estimar.
 */

export interface SapatoProduto {
  name: string
  categoria: 'Estrada' | 'Trail' | 'Competição'
  rating: number
  preco: string
  precoVerificado: boolean
  badge: string
  badgeColor: string
  img: string
  desc: string
  pros: string[]
  contras: string[]
  link: string
  /** Deep link i-Run gerado no painel Kwanko (campanha i-Run PT P79921). Quando existe, passa a ser o único botão de compra. */
  linkIrun?: string
  /** Desconto mostrado pela própria i-Run na ficha ("Está a poupar N%"), lido a 2026-11-18. Só preencher com o valor da i-Run. */
  desconto?: number
  /** Preço de venda recomendado pela marca, em €, tal como aparece na ficha da i-Run (2026-11-18). */
  pvp?: number
  loja: string
  bestseller?: boolean
  /**
   * Marca este sapato como elegível para o bloco "Novidade do Dia" da
   * página /equipamento — lançamentos ou modelos em forte tendência em
   * 2026 (ver função getNovidadeDoDia em app/equipamento/page.tsx).
   * O texto é a etiqueta curta mostrada no hero (ex: "Lançamento 2026").
   */
  novidade?: string
}

export interface RelogioProduto {
  name: string
  rating: number
  preco: string
  precoVerificado: boolean
  badge: string
  badgeColor: string
  img: string
  desc: string
  pros: string[]
  contras: string[]
  link: string
  /** Deep link i-Run gerado no painel Kwanko (campanha i-Run PT P79921). Quando existe, passa a ser o único botão de compra. */
  linkIrun?: string
  /** Desconto mostrado pela própria i-Run na ficha ("Está a poupar N%"), lido a 2026-11-18. Só preencher com o valor da i-Run. */
  desconto?: number
  /** Preço de venda recomendado pela marca, em €, tal como aparece na ficha da i-Run (2026-11-18). */
  pvp?: number
  loja: string
  bestseller?: boolean
}

export interface SensorFcProduto {
  name: string
  tipo: string
  rating: number
  preco: string
  precoVerificado: boolean
  badge: string
  badgeColor: string
  img: string
  desc: string
  pros: string[]
  contras: string[]
  link: string
  /** Deep link i-Run gerado no painel Kwanko (campanha i-Run PT P79921). Quando existe, passa a ser o único botão de compra. */
  linkIrun?: string
  /** Desconto mostrado pela própria i-Run na ficha ("Está a poupar N%"), lido a 2026-11-18. Só preencher com o valor da i-Run. */
  desconto?: number
  /** Preço de venda recomendado pela marca, em €, tal como aparece na ficha da i-Run (2026-11-18). */
  pvp?: number
  loja: string
  porque: string
  bestseller?: boolean
}

export interface NutricaoProduto {
  name: string
  tipo: string
  rating: number
  preco: string
  precoVerificado: boolean
  badge: string
  badgeColor: string
  img: string
  desc: string
  pros: string[]
  contras: string[]
  link: string
  /** Deep link i-Run gerado no painel Kwanko (campanha i-Run PT P79921). Quando existe, passa a ser o único botão de compra. */
  linkIrun?: string
  /** Desconto mostrado pela própria i-Run na ficha ("Está a poupar N%"), lido a 2026-11-18. Só preencher com o valor da i-Run. */
  desconto?: number
  /** Preço de venda recomendado pela marca, em €, tal como aparece na ficha da i-Run (2026-11-18). */
  pvp?: number
  loja: string
  porque: string
  bestseller?: boolean
}

export interface AcessorioProduto {
  name: string
  tipo: string
  preco: string
  precoVerificado: boolean
  img: string
  desc: string
  link: string
  /** Deep link i-Run gerado no painel Kwanko (campanha i-Run PT P79921). Quando existe, passa a ser o único botão de compra. */
  linkIrun?: string
  /** Desconto mostrado pela própria i-Run na ficha ("Está a poupar N%"), lido a 2026-11-18. Só preencher com o valor da i-Run. */
  desconto?: number
  /** Preço de venda recomendado pela marca, em €, tal como aparece na ficha da i-Run (2026-11-18). */
  pvp?: number
  bestseller?: boolean
}

/* ── SAPATOS DE CORRIDA ────────────────────────────────────────────── */
export const sapatos: SapatoProduto[] = [
  {
    name: 'HOKA Clifton 10',
    categoria: 'Estrada',
    rating: 5,
    preco: 'desde ~118 €',
    precoVerificado: true,
    badge: 'Editor\'s Choice',
    badgeColor: '#00ff87',
    img: 'https://photo.i-run.fr/hoka-one-one-clifton-10-chaussures-homme-840098-1-z.jpg',
    desc: 'A 10.ª edição da sapatilha de treino diário mais popular da HOKA. Amortecimento leve e muito confortável para rodagens de todas as distâncias; na ficha da i-Run aparece com 260 g (homem).',
    pros: ['Amortecimento confortável e leve', 'Serve para todas as distâncias', 'Polivalente para treino diário'],
    contras: ['Pouco reativa para séries rápidas', 'Preço varia com a cor e o tamanho'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fhoka%2FClifton-10_fiche_144262.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fhoka%2FClifton-10_fiche_144262.html',
    loja: 'i-Run',
    desconto: 26,
    pvp: 160,
  },
  {
    name: 'On Cloudmonster 2',
    categoria: 'Estrada',
    rating: 4,
    preco: '~115,00 €',
    precoVerificado: true,
    badge: 'Geração Anterior',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/on-running-cloudmonster-2-chaussures-homme-759535-1-z.jpg',
    desc: 'Geração anterior da Cloudmonster, a sapatilha de estrada da On com muito amortecimento CloudTec, pensada para rodagens e treinos longos. A Cloudmonster 3 já a substituiu.',
    pros: ['Muito amortecimento', 'Pensada para treinos longos', 'Geração anterior, por isso mais barata que a Cloudmonster 3'],
    contras: ['Sensação de rolamento que pede adaptação', 'Já existe uma versão mais recente'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fon-running%2FCloudmonster-2_fiche_136633.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fon-running%2FCloudmonster-2_fiche_136633.html',
    loja: 'i-Run',
    desconto: 39,
    pvp: 190,
  },
  {
    name: 'ASICS Novablast 5',
    categoria: 'Estrada',
    rating: 5,
    preco: '~125,00 €',
    precoVerificado: true,
    badge: 'Geração Anterior',
    badgeColor: '#00ff87',
    img: 'https://photo.i-run.fr/asics-novablast-5-chaussures-homme-854332-1-z.jpg',
    desc: 'Geração anterior da Novablast, a sapatilha de treino diário da ASICS, macia e versátil também em ritmos moderados. Já foi substituída pela Novablast 6.',
    pros: ['Amortecimento macio', 'Versátil: rodagem e ritmos moderados', 'Geração anterior, por isso costuma ser mais barata'],
    contras: ['Já existe uma versão mais recente', 'Menos estável do que sapatilhas mais baixas'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fasics%2FNovablast-5_fiche_142960.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fasics%2FNovablast-5_fiche_142960.html',
    loja: 'i-Run',
    bestseller: true,
    desconto: 16,
    pvp: 150,
  },
  {
    name: 'Nike Vomero Plus',
    categoria: 'Estrada',
    rating: 5,
    preco: '~130,00 €',
    precoVerificado: true,
    badge: 'Amortecimento Alto',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/nike-vomero-plus-chaussures-homme-882002-1-z.jpg',
    desc: 'Sapatilha de treino da Nike com espuma ZoomX a todo o comprimento e 10 mm de drop, pensada para quilómetros longos e rodagens confortáveis.',
    pros: ['Espuma ZoomX a todo o comprimento', 'Boa para longos e rodagens', 'Muito amortecimento'],
    contras: ['Preço elevado', 'Menos indicada para ritmos rápidos'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fnike%2FVomero-Plus_fiche_145032.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fnike%2FVomero-Plus_fiche_145032.html',
    loja: 'i-Run',
    bestseller: true,
    novidade: 'Novidade',
    desconto: 27,
    pvp: 180,
  },
  {
    name: 'Nike Pegasus 41',
    categoria: 'Estrada',
    rating: 4,
    preco: '~112,00 €',
    precoVerificado: true,
    badge: 'Geração Anterior',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/nike-pegasus-41-chaussures-homme-733731-1-z.jpg',
    desc: 'Geração anterior da Pegasus, a sapatilha de treino diário da Nike, com espuma ReactX, unidades Air Zoom e 10 mm de drop. A Pegasus 42 já a substituiu.',
    pros: ['Versátil para treino diário', 'Geração anterior, por isso mais barata', 'Drop de 10 mm para quem está habituado'],
    contras: ['Não se destaca em nenhum tipo de treino', 'Drop de 10 mm pode não agradar a todos'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fnike%2FPegasus-41_fiche_141717.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fnike%2FPegasus-41_fiche_141717.html',
    loja: 'i-Run',
    desconto: 20,
    pvp: 140,
  },
  {
    name: 'Salomon Speedcross 6',
    categoria: 'Trail',
    rating: 5,
    preco: '~110,00 €',
    precoVerificado: true,
    badge: 'Lama e Terreno Mole',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/salomon-speedcross-6-chaussures-homme-837684-1-z.jpg',
    desc: 'Sapatilha de trail da Salomon com pitões de 5 mm, sola Mud Contagrip e 10 mm de drop, pensada para lama e terreno mole.',
    pros: ['Pitões de 5 mm para lama', 'Sola Mud Contagrip', 'Proteção para terreno técnico'],
    contras: ['Firme e pouco aderente em alcatrão e rocha lisa', 'Drop alto para quem prefere sentir o terreno'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Ftrail-running%2Fsalomon%2FSpeedcross-6_fiche_141202.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Ftrail-running%2Fsalomon%2FSpeedcross-6_fiche_141202.html',
    loja: 'i-Run',
    desconto: 26,
    pvp: 150,
  },
  {
    name: 'HOKA Mafate 5',
    categoria: 'Trail',
    rating: 5,
    preco: '~140,00 €',
    precoVerificado: true,
    badge: 'Trail Longo',
    badgeColor: '#00ff87',
    img: 'https://photo.i-run.fr/hoka-one-one-mafate--5-chaussures-homme-879076-1-z.jpg',
    desc: 'Sapatilha de trail técnico da HOKA com muito amortecimento e sola Vibram Megagrip, para distâncias longas em montanha.',
    pros: ['Muito amortecimento para distâncias longas', 'Sola Vibram Megagrip', 'Pensada para terreno técnico'],
    contras: ['Pesada face a modelos mais leves', 'Sola alta reduz a sensibilidade ao terreno'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Ftrail-running%2Fhoka%2FMafate-5_fiche_144983.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Ftrail-running%2Fhoka%2FMafate-5_fiche_144983.html',
    loja: 'i-Run',
    bestseller: true,
    novidade: 'Trail técnico',
    desconto: 26,
    pvp: 190,
  },
  {
    name: 'La Sportiva Bushido III',
    categoria: 'Trail',
    rating: 4,
    preco: '~140,00 €',
    precoVerificado: true,
    badge: 'Trail Técnico',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/la-sportiva-bushido-iii-chaussures-de-sport-femme-885245-1-z.jpg',
    desc: 'Sapatilha de trail da La Sportiva para terreno técnico, justa e protegida, com 6 mm de drop, pitões de 4 mm e sola FriXion Red.',
    pros: ['Encaixe justo e preciso', 'Sola FriXion Red para terreno técnico', 'Boa proteção'],
    contras: ['Encaixe estreito', 'Pitões moderados para lama funda'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fmulher%2Fcalcados%2Ftrail-running%2Fla-sportiva%2FBushido-III_fiche_139117.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fmulher%2Fcalcados%2Ftrail-running%2Fla-sportiva%2FBushido-III_fiche_139117.html',
    loja: 'i-Run',
    desconto: 20,
    pvp: 175,
  },
  {
    name: 'New Balance Fresh Foam X Hierro v9',
    categoria: 'Trail',
    rating: 4,
    preco: '~118,00 €',
    precoVerificado: true,
    badge: 'Conforto no Trail',
    badgeColor: '#8b5cf6',
    img: 'https://photo.i-run.fr/new-balance-fresh-foam-x-hierro-v9-chaussures-homme-846705-1-z.jpg',
    desc: 'Sapatilha de trail da New Balance com espuma Fresh Foam X e sola Vibram Megagrip, pensada para conforto em distâncias longas e caminhos mistos.',
    pros: ['Espuma Fresh Foam X confortável', 'Sola Vibram Megagrip', 'Boa para caminhos mistos'],
    contras: ['Menos agressiva em lama funda', 'Mais pesada do que sapatilhas de trail rápidas'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Ftrail-running%2Fnew-balance%2FFresh-Foam-X-Hierro-V9_fiche_143489.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Ftrail-running%2Fnew-balance%2FFresh-Foam-X-Hierro-V9_fiche_143489.html',
    loja: 'i-Run',
    desconto: 26,
    pvp: 160,
  },
  {
    name: 'Nike Vaporfly 3',
    categoria: 'Competição',
    rating: 5,
    preco: '~135,00 €',
    precoVerificado: true,
    badge: 'Competição',
    badgeColor: '#ef4444',
    img: 'https://photo.i-run.fr/nike-zoomx-vaporfly-next-3-chaussures-homme-724224-1-z.jpg',
    desc: 'Sapatilha de competição da Nike com espuma ZoomX e placa de carbono a todo o comprimento, para provas de estrada do 5 km à maratona.',
    pros: ['Placa de carbono e espuma ZoomX', 'Leve para a categoria', 'Pensada para provas de estrada'],
    contras: ['Feita para competição, não para rodar', 'Menos durável do que uma sapatilha de treino', 'Preço elevado'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fnike%2FZoomX-Vaporfly-Next--3_fiche_139772.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fnike%2FZoomX-Vaporfly-Next--3_fiche_139772.html',
    loja: 'i-Run',
    desconto: 48,
    pvp: 260,
  },
  {
    name: 'Nike Alphafly 3',
    categoria: 'Competição',
    rating: 5,
    preco: '~220,00 €',
    precoVerificado: true,
    badge: 'Maratona',
    badgeColor: '#ef4444',
    img: 'https://photo.i-run.fr/nike-air-zoom-alphafly-next--3-chaussures-homme-874565-1-z.jpg',
    desc: 'Sapatilha de competição da Nike que junta placa de carbono e unidades Air Zoom, pensada para a meia maratona e a maratona.',
    pros: ['Placa de carbono e unidades Air Zoom', 'Pensada para meia e maratona'],
    contras: ['A mais cara da seleção', 'Pede adaptação: testa-a em treino antes da prova'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fnike%2FAir-Zoom-Alphafly-Next--3_fiche_138328.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fnike%2FAir-Zoom-Alphafly-Next--3_fiche_138328.html',
    loja: 'i-Run',
    bestseller: true,
    novidade: 'Competição',
    desconto: 29,
    pvp: 310,
  },
  {
    name: 'Adidas Adizero Adios Pro 4',
    categoria: 'Competição',
    rating: 5,
    preco: '~179,00 €',
    precoVerificado: true,
    badge: 'Competição',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/adidas-adizero-adios-pro-4-chaussures-homme-834603-1-z.jpg',
    desc: 'Sapatilha de competição da Adidas com hastes de carbono, 6 mm de drop e 193 g no tamanho 42. Já existe a Adios Pro 5.',
    pros: ['Hastes de carbono', 'Pensada para provas de estrada', 'Geração anterior, por isso mais barata'],
    contras: ['Já existe uma versão mais recente', 'Preço elevado'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fadidas%2Fadizero-Adios-Pro-4_fiche_142982.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fadidas%2Fadizero-Adios-Pro-4_fiche_142982.html',
    loja: 'i-Run',
    desconto: 28,
    pvp: 250,
  },
  {
    name: 'ASICS Novablast 6',
    categoria: 'Estrada',
    rating: 5,
    preco: '~125,00 €',
    precoVerificado: true,
    badge: 'Treino Diário',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/asics-novablast-6-chaussures-homme-885508-1-z.jpg',
    desc: 'Sapatilha de estrada da ASICS para treino diário, com espuma FF Blast Max e 8 mm de drop.',
    pros: ['Espuma FF Blast Max', 'Versátil: treino diário e ritmos moderados'],
    contras: ['Preço mais alto do que a Novablast 5', 'Muito macia para quem prefere sentir o chão'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fasics%2FNovablast-6_fiche_147450.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fasics%2FNovablast-6_fiche_147450.html',
    loja: 'i-Run',
    desconto: 21,
    pvp: 160,
  },
  {
    name: 'Nike Pegasus 42',
    categoria: 'Estrada',
    rating: 4,
    preco: '~140,00 €',
    precoVerificado: true,
    badge: 'Treino Diário',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/nike-pegasus-42-chaussures-homme-893832-1-z.jpg',
    desc: 'Sapatilha de treino diário da Nike, com 10 mm de drop, espuma ReactX e unidade Air Zoom a todo o comprimento.',
    pros: ['Versátil para treino diário', 'Espuma ReactX e unidade Air Zoom'],
    contras: ['Mais pesada do que alternativas de treino rápido', 'Drop de 10 mm pode não agradar a todos'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fnike%2FPegasus-42_fiche_146443.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fnike%2FPegasus-42_fiche_146443.html',
    loja: 'i-Run',
  },
  {
    name: 'ASICS Gel-Nimbus 28',
    categoria: 'Estrada',
    rating: 5,
    preco: '~135,00 €',
    precoVerificado: true,
    badge: 'Amortecimento Alto',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/asics-gel-nimbus-28-chaussures-homme-847208-1-z.jpg',
    desc: 'Sapatilha de amortecimento alto da ASICS, com FlyteFoam Blast+, PureGEL no calcanhar e 8 mm de drop, para rodagens longas e confortáveis.',
    pros: ['Muito amortecimento', 'FlyteFoam Blast+ e PureGEL', 'Boa para rodagens longas'],
    contras: ['Pesada para ritmos rápidos', 'Preço elevado'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fasics%2FGel-Nimbus-28_fiche_145675.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fasics%2FGel-Nimbus-28_fiche_145675.html',
    loja: 'i-Run',
    desconto: 32,
    pvp: 200,
  },
  {
    name: 'On Cloudmonster 3',
    categoria: 'Estrada',
    rating: 4,
    preco: '~143,00 €',
    precoVerificado: true,
    badge: 'Amortecimento Alto',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/on-running-cloudmonster-3-chaussures-homme-844492-1-z.jpg',
    desc: 'Sapatilha de estrada da On com amortecimento máximo, tripla camada CloudTec, placa Speedboard e 6 mm de drop, para rodagens e treinos longos.',
    pros: ['Amortecimento máximo', 'Placa Speedboard', 'Pensada para treinos longos'],
    contras: ['Preço elevado', 'Sensação de rolamento que pede adaptação'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fon-running%2FCloudmonster-3_fiche_146463.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fon-running%2FCloudmonster-3_fiche_146463.html',
    loja: 'i-Run',
    desconto: 28,
    pvp: 200,
  },
  {
    name: 'HOKA Speedgoat 7',
    categoria: 'Trail',
    rating: 5,
    preco: '~110,00 €',
    precoVerificado: true,
    badge: 'Trail',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/hoka-one-one-speedgoat-7-chaussures-homme-879095-1-z.jpg',
    desc: 'Sapatilha de trail da HOKA com 5 mm de drop e sola Vibram Megagrip com pitões de 5 mm, para montanha e distâncias longas.',
    pros: ['Sola Vibram Megagrip', 'Amortecimento para distâncias longas', 'Pitões de 5 mm'],
    contras: ['Menos ágil em trilhos técnicos rápidos', 'Largura justa para alguns pés'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Ftrail-running%2Fhoka%2FSpeedgoat-7_fiche_146376.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Ftrail-running%2Fhoka%2FSpeedgoat-7_fiche_146376.html',
    loja: 'i-Run',
    desconto: 33,
    pvp: 165,
  },
  {
    name: 'Saucony Peregrine 16',
    categoria: 'Trail',
    rating: 4,
    preco: '~99,00 €',
    precoVerificado: true,
    badge: 'Trail Versátil',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/saucony-peregrine-16-chaussures-homme-878494-1-z.jpg',
    desc: 'Sapatilha de trail da Saucony com 4 mm de drop, sola Vibram Megagrip e pitões de 4 mm, versátil em vários terrenos.',
    pros: ['Sola Vibram Megagrip', 'Versátil em vários terrenos', 'Preço mais baixo da seleção de trail'],
    contras: ['Pouca proteção para ultra distância', 'Drop baixo pede adaptação a quem vem de drops altos'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Ftrail-running%2Fsaucony%2FPeregrine-16_fiche_145819.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Ftrail-running%2Fsaucony%2FPeregrine-16_fiche_145819.html',
    loja: 'i-Run',
    desconto: 38,
    pvp: 160,
  },
  {
    name: 'Saucony Endorphin Pro 5',
    categoria: 'Competição',
    rating: 5,
    preco: '~189,00 €',
    precoVerificado: true,
    badge: 'Competição',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/saucony-endorphin-pro-5-chaussures-homme-883394-1-z.jpg',
    desc: 'Sapatilha de competição da Saucony com placa de carbono e 8 mm de drop, para provas de estrada.',
    pros: ['Placa de carbono', 'Pensada para provas de estrada'],
    contras: ['Menos durável do que uma sapatilha de treino', 'Preço elevado'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fsaucony%2FEndorphin-Pro-5_fiche_146484.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fsaucony%2FEndorphin-Pro-5_fiche_146484.html',
    loja: 'i-Run',
    desconto: 30,
    pvp: 270,
  },
  {
    name: 'Brooks Ghost Max 3',
    categoria: 'Estrada',
    rating: 4,
    preco: 'desde ~118 €',
    precoVerificado: true,
    badge: 'Conforto Máximo',
    badgeColor: '#8b5cf6',
    img: 'https://photo.i-run.fr/brooks-ghost-max-3-chaussures-homme-826035-1-z.jpg',
    desc: 'Versão de amortecimento máximo da Ghost. Pensada para quem quer proteção em quilometragens altas, com a transição suave típica da Brooks; 294 g (homem) segundo a ficha da i-Run.',
    pros: ['Amortecimento protetor', 'Boa para volumes altos e corredores pesados', 'Transição suave'],
    contras: ['Peso acima da média', 'Menos ágil em ritmos rápidos'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fbrooks%2FGhost-Max-3_fiche_145046.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fhomem%2Fcalcados%2Fcorrida%2Fbrooks%2FGhost-Max-3_fiche_145046.html',
    loja: 'i-Run',
    desconto: 26,
    pvp: 160,
  },
]

/* ── RELÓGIOS GPS ──────────────────────────────────────────────────── */
export const relogios: RelogioProduto[] = [
  {
    name: 'Coros Pace 3',
    rating: 5,
    preco: '~229,00 €',
    precoVerificado: true,
    badge: 'Relação Qualidade/Preço',
    badgeColor: '#00ff87',
    img: 'https://photo.i-run.fr/coros-pace-3-electronique-817326-1-z.jpg',
    desc: 'Relógio de corrida leve da COROS, com GPS e muita autonomia para o preço. Já existe o Pace 4, que acrescenta ecrã AMOLED e mapas.',
    pros: ['Muito leve', 'Boa autonomia para o preço', 'App COROS completa'],
    contras: ['Ecossistema mais pequeno do que o da Garmin', 'Sem mapas'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fcoros%2FPace-3_fiche_133690.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fcoros%2FPace-3_fiche_133690.html',
    loja: 'i-Run',
    desconto: 8,
    pvp: 249,
  },
  {
    name: 'Coros Apex 2',
    rating: 4,
    preco: '~299,00 €',
    precoVerificado: true,
    badge: 'Trail',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/coros-apex-2-electronique-817327-1-z.jpg',
    desc: 'Relógio de trail da COROS com aro em titânio e boa autonomia. Já existe o Apex 4.',
    pros: ['Construção robusta', 'Boa autonomia', 'Pensado para trail'],
    contras: ['Já existe uma versão mais recente', 'App com menos métricas do que a Garmin Connect'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fcoros%2FApex-2_fiche_124643.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fcoros%2FApex-2_fiche_124643.html',
    loja: 'i-Run',
    desconto: 25,
    pvp: 399,
  },
  {
    name: 'Garmin Forerunner 55',
    rating: 4,
    preco: '~159 €',
    precoVerificado: true,
    badge: 'Entrada Garmin',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/garmin-forerunner-55-electronique-483653-1-z.jpg',
    desc: 'O relógio GPS de corrida mais simples da Garmin: GPS, frequência cardíaca no pulso e sugestões de treino diárias. Ideal para quem está a começar e quer o ecossistema Garmin Connect.',
    pros: ['Simples de usar', 'Ecossistema Garmin Connect', 'Preço de entrada'],
    contras: ['Ecrã básico (sem AMOLED)', 'Menos métricas avançadas que a gama 200/900'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fgarmin%2FForerunner-55_fiche_107704.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fgarmin%2FForerunner-55_fiche_107704.html',
    loja: 'i-Run',
    desconto: 20,
    pvp: 199,
  },
  {
    name: 'COROS Pace 4',
    rating: 5,
    preco: '~269 €',
    precoVerificado: true,
    badge: 'Novo',
    badgeColor: '#00ff87',
    img: 'https://photo.i-run.fr/coros-pace-4-electronique-826418-1-z.jpg',
    desc: 'O sucessor do Pace 3: leve e versátil, e agora com cartografia. Para corredores de estrada e trail que querem um relógio de treino completo sem pagar preço de topo de gama.',
    pros: ['Leve', 'Passa a ter mapas', 'App COROS muito completa'],
    contras: ['Ecossistema mais pequeno que o da Garmin', 'Algumas versões de edição especial custam mais'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fcoros%2FPace-4_fiche_146077.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fcoros%2FPace-4_fiche_146077.html',
    loja: 'i-Run',
  },
  {
    name: 'Polar Vantage M3',
    rating: 4,
    preco: '~299 €',
    precoVerificado: true,
    badge: 'Treino Completo',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/polar-vantage-m3-electronique-817369-1-z.jpg',
    desc: 'Relógio multidesporto compacto e leve da Polar, com as ferramentas de treino e recuperação da marca. Uma boa opção para quem treina por frequência cardíaca e quer análise da carga de treino.',
    pros: ['Compacto e leve', 'Ferramentas de treino e recuperação da Polar', 'Multidesporto'],
    contras: ['App menos popular que Garmin Connect', 'Preço acima dos modelos de entrada'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fpolar%2FVantage-M3_fiche_142790.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fpolar%2FVantage-M3_fiche_142790.html',
    loja: 'i-Run',
    desconto: 25,
    pvp: 399,
  },
  {
    name: 'Polar Grit X2',
    rating: 4,
    preco: '~359 €',
    precoVerificado: true,
    badge: 'Outdoor',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/polar-grit-x2-electronique-817364-1-z.jpg',
    desc: 'Relógio outdoor resistente e compacto da Polar para trail e montanha, com ferramentas para analisar o corpo e a recuperação. Para quem passa muitas horas nos trilhos.',
    pros: ['Construção resistente', 'Pensado para trail e montanha', 'Análise de recuperação Polar'],
    contras: ['Mais caro que um relógio de estrada', 'Maior do que precisa quem só corre em estrada'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fpolar%2FGrit-X2_fiche_144870.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fpolar%2FGrit-X2_fiche_144870.html',
    loja: 'i-Run',
    desconto: 25,
    pvp: 479,
  },
  {
    name: 'COROS Apex 4',
    rating: 5,
    preco: 'desde ~449 €',
    precoVerificado: true,
    badge: 'Ultra Trail',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/coros-apex-4-electronique-819625-1-z.jpg',
    desc: 'Relógio da COROS para alta montanha e trilhos remotos, com chip GNSS All-Satellite para um GPS fiável em zonas isoladas. Existe em 42 mm e 46 mm (o de 46 mm custa mais).',
    pros: ['GPS fiável em zonas isoladas', 'Feito para trail e caminhada de montanha', 'Duas medidas de caixa'],
    contras: ['Preço elevado', 'Excessivo para quem só corre em estrada'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fcoros%2FApex-4_fiche_145805.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fcoros%2FApex-4_fiche_145805.html',
    loja: 'i-Run',
  },
]

/* ── SENSORES DE FREQUÊNCIA CARDÍACA ──────────────────────────────── */
export const sensoresFc: SensorFcProduto[] = [
  {
    name: 'Polar H10',
    tipo: 'Cinta peitoral',
    rating: 5,
    preco: '~79,00 €',
    precoVerificado: true,
    badge: 'Banda de Peito',
    badgeColor: '#00ff87',
    img: 'https://photo.i-run.fr/polar-h10-m-xxl-electronique-308349-1-z.jpg',
    desc: 'Banda de peito da Polar que mede a frequência cardíaca a partir do sinal elétrico do coração. É muito usada em estudos e em validações de outros sensores. Liga por Bluetooth e ANT+.',
    pros: ['Banda de peito: mais fiável do que sensores óticos em mudanças rápidas de intensidade', 'Bluetooth e ANT+', 'Compatível com a maioria dos relógios e aplicações'],
    contras: ['Banda no peito é menos confortável', 'Pode precisar de humedecer os elétrodos no início'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Fcintos-cardio%2Fpolar%2FH10-M-XXL_fiche_86142.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Fcintos-cardio%2Fpolar%2FH10-M-XXL_fiche_86142.html',
    loja: 'i-Run',
    porque: 'Se treinas por zonas de FC ou fazes testes de VO2max, o H10 é insubstituível. Os sensores de pulso têm erro de ±5-10% — o H10 tem ±1 bpm.',
    desconto: 20,
    pvp: 99,
  },
  {
    name: 'Polar Verity Sense',
    tipo: 'Sensor de braço',
    rating: 4,
    preco: '~89,00 €',
    precoVerificado: true,
    badge: 'Sensor Ótico',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/polar-verity-sense-electronique-641164-1-z.jpg',
    desc: 'Sensor ótico da Polar que mede a frequência cardíaca no braço, sem banda no peito. Resistente à água até 50 m, com modo de natação, até 30 horas de treino e memória para 600 horas.',
    pros: ['Sem banda no peito', 'Serve para nadar', 'Memória interna para treinar sem telemóvel'],
    contras: ['Ótico: menos preciso do que a H10 em intervalos curtos', 'Precisa de ficar bem posicionado no braço'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Fsensores%2Fpolar%2FVerity-Sense_fiche_131635.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Fsensores%2Fpolar%2FVerity-Sense_fiche_131635.html',
    loja: 'i-Run',
    porque: 'A alternativa ao H10 para quem não quer cinta peitoral. Excelente para trail (movimento irregular) e natação.',
    desconto: 10,
    pvp: 99,
  },
  {
    name: 'Polar Pacer Pro',
    tipo: 'Relógio GPS',
    rating: 4,
    preco: '~199,00 €',
    precoVerificado: true,
    badge: 'Corrida',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/polar-pacer-pro-electronique-817365-1-z.jpg',
    desc: 'Relógio de corrida da Polar com GPS, potência de corrida medida no pulso, análise de recuperação Nightly Recharge e estimativa do VO2max.',
    pros: ['Potência de corrida no pulso', 'Nightly Recharge', 'Leve'],
    contras: ['Sem mapas', 'Ecrã sem AMOLED', 'App menos popular do que a Garmin Connect'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fpolar%2FPacer-Pro_fiche_116503.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frelogios%2Fpolar%2FPacer-Pro_fiche_116503.html',
    loja: 'i-Run',
    porque: 'Para quem prefere o ecossistema Polar e quer Running Power + HRV num relógio leve e acessível.',
    desconto: 42,
    pvp: 349,
  },
  {
    name: 'COROS Sensor de frequência cardíaca',
    tipo: 'Braçadeira ótica',
    rating: 4,
    preco: 'desde ~89 €',
    precoVerificado: true,
    badge: 'Sem Cinta no Peito',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/coros-capteur-de-frequence-cardiaque-electronique-860670-1-z.jpg',
    desc: 'Sensor ótico multicanal usado no braço. Liga e desliga sozinho quando o pões e tiras, e emparelha com até três dispositivos Bluetooth ao mesmo tempo.',
    pros: ['Confortável (no braço, sem cinta)', 'Liga e desliga automaticamente', 'Até 3 dispositivos Bluetooth'],
    contras: ['Ótico: menos preciso que cinta peitoral em intervalos curtos', 'A edição especial custa mais'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Fcintos-cardio%2Fcoros%2FSensor-de-frequencia-cardiaca_fiche_134725.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Fcintos-cardio%2Fcoros%2FSensor-de-frequencia-cardiaca_fiche_134725.html',
    loja: 'i-Run',
    porque: 'Para quem não tolera a cinta no peito mas quer dados de frequência cardíaca mais estáveis do que os do pulso.',
  },
]

/* ── NUTRIÇÃO PARA CORREDORES ──────────────────────────────────────── */
export const nutricao: NutricaoProduto[] = [
  {
    name: 'Maurten Gel 100',
    tipo: 'Gel de energia',
    rating: 5,
    preco: '~3,70 € / un.',
    precoVerificado: true,
    badge: 'Gel',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/maurten-gel-100-dietetique-du-sport-816737-1-z.jpg',
    desc: 'Gel da Maurten com 25 g de hidratos e textura de hidrogel. A marca associa o hidrogel a melhor digestão, mas a evidência ainda não mostrou vantagem no rendimento face a produtos com os mesmos hidratos.',
    pros: ['25 g de hidratos por gel', 'Sabor neutro', 'Poucos ingredientes'],
    contras: ['Caro por unidade', 'Só 25 g de hidratos por gel'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fgeis%2Fmaurten%2FGel-100_fiche_90959.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fgeis%2Fmaurten%2FGel-100_fiche_90959.html',
    loja: 'i-Run',
    porque: 'Para quem tem estômago sensível ou quer o que a elite mundial usa. A tecnologia Hydrogel elimina o risco de mal-estar mesmo no calor.',
  },
  {
    name: 'Maurten Gel 160',
    tipo: 'Gel de energia',
    rating: 5,
    preco: '~5 € / un.',
    precoVerificado: true,
    badge: 'Longas Distâncias',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/maurten-gel-160-dietetique-du-sport-816763-1-z.jpg',
    desc: 'A versão mais concentrada do gel Maurten, com tecnologia Hydrogel. Pensada para sessões longas em que precisas de mais hidratos de carbono por toma.',
    pros: ['Mais hidratos de carbono por gel', 'Tecnologia Hydrogel', 'Sabor neutro'],
    contras: ['Caro por unidade', 'Mais volume para engolir'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fgeis%2Fmaurten%2FGel-160_fiche_134440.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fgeis%2Fmaurten%2FGel-160_fiche_134440.html',
    loja: 'i-Run',
    porque: 'Para maratona e ultra, quando queres atingir doses altas de hidratos por hora com menos tomas.',
  },
  {
    name: 'Maurten Drink Mix 160',
    tipo: 'Bebida energética',
    rating: 5,
    preco: '~2,50 € / saqueta',
    precoVerificado: true,
    badge: 'Hidratação + Energia',
    badgeColor: '#00ff87',
    img: 'https://photo.i-run.fr/maurten-drink-mix-160-dietetique-du-sport-816777-1-z.jpg',
    desc: 'Mistura para bebida com tecnologia Hydrogel, à base de maltodextrina e frutose. Junta hidratação e energia no mesmo bidão.',
    pros: ['Energia e líquido ao mesmo tempo', 'Tecnologia Hydrogel', 'Fácil de dosear'],
    contras: ['Caro por saqueta', 'Precisas de levar líquido'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fbebidas%2Fmaurten%2FMistura-para-Bebida-160_fiche_90822.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fbebidas%2Fmaurten%2FMistura-para-Bebida-160_fiche_90822.html',
    loja: 'i-Run',
    porque: 'Para treinos longos e provas em que queres resolver hidratação e energia com o bidão, sem depender só de géis.',
  },
  {
    name: 'Maurten Drink Mix 320',
    tipo: 'Bebida energética',
    rating: 4,
    preco: '~3,65 € / saqueta',
    precoVerificado: true,
    badge: 'Dose Alta',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/maurten-drink-mix-320-dietetique-du-sport-852375-1-z.jpg',
    desc: 'A versão mais concentrada da bebida Maurten: o dobro da 160 por saqueta. Para provas longas e atletas que já treinaram o intestino para doses altas.',
    pros: ['Muito energia por bidão', 'Tecnologia Hydrogel', 'Menos géis necessários'],
    contras: ['Exige treino do intestino', 'Caro'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fbebidas%2Fmaurten%2FBebida-Mix-320_fiche_90830.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fbebidas%2Fmaurten%2FBebida-Mix-320_fiche_90830.html',
    loja: 'i-Run',
    porque: 'Para maratona e ultra, quando precisas de muitos hidratos por hora e já testaste doses altas em treino.',
  },
  {
    name: 'OVERSTIMS Gel Energix',
    tipo: 'Gel de energia',
    rating: 4,
    preco: '~2,50 € / un.',
    precoVerificado: true,
    badge: 'Bom Preço',
    badgeColor: '#00ff87',
    img: 'https://photo.i-run.fr/overstims-gel-energix---citron-dietetique-du-sport-690364-1-z.jpg',
    desc: 'Gel francês para esforços longos, com hidratos de carbono, vitaminas e minerais. Uma opção mais barata que os géis premium.',
    pros: ['Preço acessível', 'Vários sabores', 'Vitaminas e minerais'],
    contras: ['Textura mais espessa', 'Testar antes de usar em prova'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fgeis%2Foverstims%2FGel-Energix---Limao_fiche_137359.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fgeis%2Foverstims%2FGel-Energix---Limao_fiche_137359.html',
    loja: 'i-Run',
    porque: 'Para quem consome muitos géis em treino e quer reduzir o custo sem abdicar de um gel pensado para endurance.',
  },
  {
    name: 'Apurna Energia Longas Distâncias',
    tipo: 'Gel de energia',
    rating: 4,
    preco: '~2,50 € / un.',
    precoVerificado: true,
    badge: '+2 Horas',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/apurna-energie-longues-distances-agrumes-dietetique-du-sport-225419-1-z.jpg',
    desc: 'Gel para treinos e provas com mais de 2 horas. Junta hidratos de carbono e BCAA.',
    pros: ['Pensado para esforços longos', 'Preço acessível', 'Com BCAA'],
    contras: ['Menos conhecido que as marcas premium', 'Testar a tolerância em treino'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fgeis%2Fapurna%2FEnergia-Longuas-Distancias---Citrinos_fiche_72513.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fgeis%2Fapurna%2FEnergia-Longuas-Distancias---Citrinos_fiche_72513.html',
    loja: 'i-Run',
    porque: 'Para trail e ultra, quando o esforço passa as 2 horas.',
  },
  {
    name: 'Naak Gel Ultra Energy',
    tipo: 'Gel de energia',
    rating: 4,
    preco: '~3,50 € / un.',
    precoVerificado: true,
    badge: 'Ultra Trail',
    badgeColor: '#f59e0b',
    img: 'https://photo.i-run.fr/naak-gel-ultra-energy---sirop-d-erable-sale-dietetique-du-sport-883601-1-z.jpg',
    desc: 'Gel com hidratos de carbono simples e complexos, BCAA e proteína, com sabor a xarope de ácer salgado. Pensado para sessões longas de resistência.',
    pros: ['Sabor salgado (alternativa aos doces)', 'Hidratos simples e complexos', 'Com BCAA e proteína'],
    contras: ['Mais caro que géis básicos', 'Sabor não agrada a todos'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fgeis%2Fnaak%2FGel-Ultra-Energy---xarope-de-acer-salgado_fiche_140834.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fgeis%2Fnaak%2FGel-Ultra-Energy---xarope-de-acer-salgado_fiche_140834.html',
    loja: 'i-Run',
    porque: 'Para ultras e treinos muito longos, quando os sabores doces começam a enjoar.',
  },
  {
    name: 'Ta Energy Comprimidos de Eletrólitos',
    tipo: 'Eletrólitos',
    rating: 4,
    preco: '~9,90 €',
    precoVerificado: true,
    badge: 'Hidratação',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/ta-energy-electrolytes-tabs---citron-dietetique-du-sport-538713-1-z.jpg',
    desc: 'Pastilhas efervescentes com sódio, potássio, magnésio e cálcio, e vitaminas C e B. Para repor minerais depois de esforços intensos e no dia a dia.',
    pros: ['Práticas de transportar', 'Sódio, potássio, magnésio e cálcio', 'Baixas calorias'],
    contras: ['Não dão energia (só eletrólitos)', 'Preço por embalagem'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fbebidas%2Fta-energy%2FComprimidos-de-Eletrolitos---Limao_fiche_115292.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fbebidas%2Fta-energy%2FComprimidos-de-Eletrolitos---Limao_fiche_115292.html',
    loja: 'i-Run',
    porque: 'Para dias de calor e treinos com muito suor, quando a água sozinha não chega para repor o sódio.',
  },
  {
    name: 'Ta Energy Gomas Energéticas',
    tipo: 'Gomas de energia',
    rating: 4,
    preco: '~2 € / un.',
    precoVerificado: true,
    badge: 'Alternativa ao Gel',
    badgeColor: '#00ff87',
    img: 'https://photo.i-run.fr/ta-energy-energie-gommes---cola-dietetique-du-sport-606904-1-z.jpg',
    desc: 'Gomas para comer durante o esforço, com hidratos de carbono, potássio e sódio. A versão de cola tem cafeína.',
    pros: ['Mais fáceis de dosear que um gel', 'Com sódio e potássio', 'Versão com cafeína'],
    contras: ['Mastigar a ritmo alto custa', 'Atenção à cafeína se fores sensível'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fbarras%2Fta-energy%2FGomas-Energeticas---Cola_fiche_116878.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fbarras%2Fta-energy%2FGomas-Energeticas---Cola_fiche_116878.html',
    loja: 'i-Run',
    porque: 'Para quem não gosta da textura dos géis e prefere algo para mastigar.',
  },
  {
    name: 'Apurna Whey Proteína',
    tipo: 'Proteína',
    rating: 4,
    preco: '~28,50 € (720 g)',
    precoVerificado: true,
    badge: 'Recuperação',
    badgeColor: '#8b5cf6',
    img: 'https://photo.i-run.fr/apurna-whey-proteines-vanille-720-g-dietetique-du-sport-406488-1-z.jpg',
    desc: 'Proteína whey sabor baunilha, com vitamina B6 e vitaminas C e E. Ajuda a atingir a dose de proteína no pós-treino.',
    pros: ['Prática no pós-treino', 'Vários sabores', 'Formato de 720 g'],
    contras: ['Não substitui uma refeição completa', 'Escolhe o sabor antes de comprar'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fproteinas%2Fapurna%2FProteinas-Whey-Baunilha---720-g_fiche_96912.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fproteinas%2Fapurna%2FProteinas-Whey-Baunilha---720-g_fiche_96912.html',
    loja: 'i-Run',
    porque: 'Quando não consegues comer proteína suficiente nas refeições a seguir aos treinos.',
  },
  {
    name: 'SANTAMADRE Creatina Monohidratada',
    tipo: 'Creatina',
    rating: 4,
    preco: '~25,90 €',
    precoVerificado: true,
    badge: 'Força',
    badgeColor: '#8b5cf6',
    img: 'https://photo.i-run.fr/santamadre-creatine-100--monohydrate-dietetique-du-sport-855434-1-z.jpg',
    desc: 'Creatina monohidratada, o suplemento com mais evidência para esforços curtos e intensos repetidos, como séries, sprints e trabalho de força.',
    pros: ['Forma de creatina mais estudada', 'Útil no treino de força e séries curtas', 'Preço acessível'],
    contras: ['Pode aumentar ligeiramente o peso (água)', 'Efeito pequeno em esforços longos e contínuos'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fcomplementos%2Fsantamadre%2FCreatina-100--Monohidratada_fiche_147361.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fcomplementos%2Fsantamadre%2FCreatina-100--Monohidratada_fiche_147361.html',
    loja: 'i-Run',
    porque: 'Para corredores que fazem treino de força ou séries curtas e querem melhorar a qualidade dessas sessões.',
  },
  {
    name: 'Apurna Eletrólitos',
    tipo: 'Eletrólitos',
    rating: 4,
    preco: '~6,50 €',
    precoVerificado: true,
    badge: 'Sabor Neutro',
    badgeColor: '#3b82f6',
    img: 'https://photo.i-run.fr/apurna-electrolytes-neutre-dietetique-du-sport-488122-1-z.jpg',
    desc: 'Bebida de eletrólitos com sabor neutro, com magnésio e potássio. Para repor minerais em esforços intensos, em qualquer desporto.',
    pros: ['Sabor neutro', 'Magnésio e potássio', 'Preço baixo'],
    contras: ['Não dá energia', 'Precisas de levar líquido'],
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fbebidas%2Fapurna%2FEletrolitos---Neutro_fiche_108082.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Fnutricao-desportiva%2Fbebidas%2Fapurna%2FEletrolitos---Neutro_fiche_108082.html',
    loja: 'i-Run',
    porque: 'Para quem quer repor minerais sem açúcar nem sabor forte, sobretudo em treinos longos com calor.',
  },
]

/* ── ACESSÓRIOS ESSENCIAIS ─────────────────────────────────────────── */
export const acessorios: AcessorioProduto[] = [
  {
    name: 'Salomon Active Skin 8',
    tipo: 'Mochila hidratação',
    preco: '~80,00 €',
    precoVerificado: true,
    img: 'https://photo.i-run.fr/salomon-active-skin-8-accessoires-692619-1-z.jpg',
    desc: 'Colete de trail da Salomon com 8 L de capacidade e ajuste próximo do corpo, para treinos e provas longas.',
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Fmochilas-de-hidratacao%2Fsalomon%2FActive-Skin-8_fiche_137827.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Fmochilas-de-hidratacao%2Fsalomon%2FActive-Skin-8_fiche_137827.html',
    desconto: 30,
    pvp: 115,
  },
  {
    name: 'Buff Original',
    tipo: 'Bandana multifunções',
    preco: '~12,00 €',
    precoVerificado: true,
    img: 'https://photo.i-run.fr/buff-original-accessoires-597549-1-z.jpg',
    desc: 'Bandana tubular multiusos que protege do sol, do frio e do vento.',
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Fgolas%2Fbuff%2FOriginal_fiche_124521.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Fgolas%2Fbuff%2FOriginal_fiche_124521.html',
    bestseller: true,
    desconto: 33,
    pvp: 18,
  },
  {
    name: 'Oakley Radar EV Path',
    tipo: 'Óculos de sol desportivos',
    preco: '~171,00 €',
    precoVerificado: true,
    img: 'https://photo.i-run.fr/oakley-lunettes-radar-ev-path-prizm-road-accessoires-242700-1-z.jpg',
    desc: 'Óculos desportivos da Oakley com lente Prizm e encaixe pensado para não escorregar com o suor.',
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Foculos%2Foakley%2FOculos-Radar-EV-Path-Prizm-Road_fiche_55909.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Foculos%2Foakley%2FOculos-Radar-EV-Path-Prizm-Road_fiche_55909.html',
    desconto: 20,
    pvp: 214,
  },
  {
    name: 'Black Diamond Distance Carbon Z',
    tipo: 'Bastões de trekking',
    preco: '~144,00 €',
    precoVerificado: true,
    img: 'https://photo.i-run.fr/black-diamond-distance-carbon-z-accessoires-770567-1-z.jpg',
    desc: 'Bastões dobráveis de carbono da Black Diamond, para trail e ultra trail com muito desnível. Podem ajudar nas subidas longas e a aliviar as pernas nas descidas; a evidência sobre poupança de energia é mista.',
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Fbastoes-de-caminhada%2Fblack-diamond%2FDistance-Carbon-Z_fiche_144035.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Fbastoes-de-caminhada%2Fblack-diamond%2FDistance-Carbon-Z_fiche_144035.html',
    desconto: 10,
    pvp: 160,
  },
  {
    name: 'Compressport Pro Racing V4.0 Run High',
    tipo: 'Meias de corrida',
    preco: '~13 €',
    precoVerificado: true,
    img: 'https://photo.i-run.fr/compressport-pro-racing-v-4-0-run-high-accessoires-530627-1-z.jpg',
    desc: 'Meias técnicas de corrida da Compressport, com reforço na respirabilidade, para treinos longos e provas.',
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Fmeias%2Fcompressport%2FPro-Racing-V-4.0-Run-High_fiche_113946.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Fmeias%2Fcompressport%2FPro-Racing-V-4.0-Run-High_fiche_113946.html',
    desconto: 35,
    pvp: 20,
  },
  {
    name: 'Therabody Wave Roller',
    tipo: 'Rolo vibratório',
    preco: '~119 €',
    precoVerificado: true,
    img: 'https://photo.i-run.fr/therabody-wave-roller-electronique-452382-1-z.jpg',
    desc: 'Rolo de espuma de alta densidade com vibração e superfície em ondas. Para libertação miofascial no aquecimento e na recuperação.',
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frecuperacao-muscular%2Ftherabody%2FWave-Roller_fiche_103284.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frecuperacao-muscular%2Ftherabody%2FWave-Roller_fiche_103284.html',
    desconto: 20,
    pvp: 149,
  },
  {
    name: 'Therabody Theragun Prime Plus',
    tipo: 'Massajador percussivo',
    preco: '~339 €',
    precoVerificado: true,
    img: 'https://photo.i-run.fr/therabody-theragun-prime-plus-electronique-758010-1-z.jpg',
    desc: 'Massajador percussivo da Theragun que junta percussão e calor, com vários acessórios. Pode ajudar a sentir a musculatura mais solta; a evidência de que acelera a recuperação é limitada.',
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frecuperacao-muscular%2Ftherabody%2FTheragun-Prime-Plus_fiche_143369.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Frecuperacao-muscular%2Ftherabody%2FTheragun-Prime-Plus_fiche_143369.html',
    desconto: 19,
    pvp: 419,
  },
  {
    name: 'Petzl Iko Core',
    tipo: 'Lanterna frontal',
    preco: '~54 €',
    precoVerificado: true,
    img: 'https://photo.i-run.fr/petzl-iko-core-electronique-833554-1-z.jpg',
    desc: 'Lanterna frontal com a fita AirFit da Petzl, semi-rígida e muito fina, que fica estável na cabeça. Para treinos de trail ao amanhecer, ao fim do dia e provas noturnas.',
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Flanternas-frontais%2Fpetzl%2FIko-Core_fiche_97060.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Feletronica%2Flanternas-frontais%2Fpetzl%2FIko-Core_fiche_97060.html',
    desconto: 40,
    pvp: 90,
  },
  {
    name: 'Salomon Pulse',
    tipo: 'Cinto de corrida',
    preco: '~28 €',
    precoVerificado: true,
    img: 'https://photo.i-run.fr/salomon-pulse-accessoires-786253-1-z.jpg',
    desc: 'Cinto de trail leve, em malha perfurada e tecido elástico em quatro direções, para levar telemóvel, géis e chaves sem saltar.',
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Fcintos%2Fsalomon%2FPulse_fiche_137763.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Fcintos%2Fsalomon%2FPulse_fiche_137763.html',
    desconto: 20,
    pvp: 35,
  },
  {
    name: 'Sidas Creme anti-fricção',
    tipo: 'Anti-atrito',
    preco: '~15 € (75 ml)',
    precoVerificado: true,
    img: 'https://photo.i-run.fr/sidas-creme-anti-frottements-75ml-accessoires-152606-1-z.jpg',
    desc: 'Creme preventivo com manteiga de karité, colagénio marinho e óleos essenciais. Aplicado antes do esforço, ajuda a proteger a pele das bolhas e do atrito.',
    link: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Fprotecao-muscular-articular%2Fsidas%2FCreme-anti-friccao---75ml_fiche_59648.html',
    linkIrun: 'https://sln.i-run.pt/?P51383158DBBD1F1&redir=https%3A%2F%2Fwww.i-run.pt%2Facessorios%2Fprotecao-muscular-articular%2Fsidas%2FCreme-anti-friccao---75ml_fiche_59648.html',
  },
]

/* ── LOJA PRINCIPAL ────────────────────────────────────────────────── */
/**
 * 2026-11-11 — a i-Run (programa de afiliados via Kwanko, 15% CPA, cookie de
 * 30 dias) passa a ser a loja principal do site.
 *
 * - `linkIrun` tem de ser um deep link gerado no painel publisher.kwanko.com
 *   (campanha i-Run PT, P79921) — nunca um link copiado de um anúncio, que
 *   traz o tracking de outro afiliado e não nos paga nada.
 * - Quando um produto tem `linkIrun`, é o único botão de compra mostrado
 *   (atualizar também `preco` para o preço confirmado no i-run.pt).
 * - 2026-11-18: decisão do Pedro — nada da Amazon no site, tudo da i-Run.
 *   Todos os produtos têm `linkIrun` (e `link` aponta para o mesmo deep
 *   link). Produto que deixe de existir na i-Run sai do inventário em vez de
 *   cair para outra loja.
 */
export interface LinkCompra {
  url: string
  loja: string
  afiliado: boolean
  rel: string
}

export function linkCompra(p: { link: string; loja?: string; linkIrun?: string }): LinkCompra {
  return { url: p.linkIrun || p.link, loja: 'i-Run', afiliado: true, rel: 'noopener noreferrer sponsored' }
}
