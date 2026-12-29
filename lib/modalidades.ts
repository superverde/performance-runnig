// Conteúdo das páginas /metodologias e /modalidades/[slug].
//
// Regra (Pedro, 29/12/2026): nada inventado. Cada número ou relação de causa
// tem de vir de um estudo listado em `refs`, com preferência por revisões
// sistemáticas, meta-análises e consensos. Onde não há estudo, o texto diz que
// é prática de treino ou que a resposta não está demonstrada.
import type { EstudoId } from '@/lib/estudos'

export interface Modalidade {
  id: string
  name: string
  tag: string
  headline: string
  /** Texto curto usado em /metodologias. */
  description: string
  physiology: string
  zones: string[]
  trainings: string[]
  volume: string
  errors: string[]
  refs: EstudoId[]
  img: string
}

export interface ModalidadePagina extends Modalidade {
  seoTitle: string
  seoDescription: string
  /** Texto de abertura de /modalidades/[slug]. */
  intro: string
  faq: { q: string; a: string }[]
  category: string
}

export const NOTA_ESTUDOS =
  'As sessões de exemplo são prática de treino: mostram como aplicar os princípios, mas nenhum estudo testou exatamente estas combinações. As afirmações sobre fisiologia, intensidade, força, nutrição e lesões assentam nestes estudos:'

const IMG = 'https://www.performancerunning.pt/pool-images'

const DISTRIBUICAO =
  'Cerca de 80% das sessões a baixa intensidade e cerca de 20% intensas é o padrão observado em atletas de resistência de alto nível (Seiler, 2010)'

const PICO_DE_SESSAO =
  'Fazer de repente uma corrida muito mais longa: passar em mais de 10% a maior corrida dos últimos 30 dias associou-se a mais lesões de sobrecarga (Frandsen et al., 2025)'

const FORCA =
  'Força com cargas altas e pliometria: a combinação dos dois métodos melhorou a economia de corrida numa meta-análise (Llanos-Lagos et al., 2024)'

export const MODALIDADES: ModalidadePagina[] = [
  {
    id: '5km',
    name: '5 km',
    tag: 'VELOCIDADE',
    headline: 'Máxima Potência Aeróbia',
    seoTitle: 'Treino para 5km — Metodologia Científica',
    seoDescription:
      'Guia científico de treino para o 5 km. VO2max, zonas de intensidade, tipos de sessão e como melhorar o teu tempo nos 5 km de forma baseada em ciência.',
    description:
      'O 5 km corre-se depressa, mas é uma prova aeróbia. O caminho para melhorar passa por muito treino fácil, intervalos que puxam pelo VO2max e trabalho de força para gastar menos energia ao mesmo ritmo.',
    intro:
      'O 5 km parece uma prova de velocidade, mas o motor é aeróbio. Já nos 3000 m, uma prova mais curta, a via aeróbia fornece 86% da energia nos homens e 94% nas mulheres (Duffield et al., 2005). O rendimento na corrida de resistência explica-se sobretudo por três fatores: o VO2max, o limiar de lactato e a economia de corrida (Joyner & Coyle, 2008). Um bom plano de 5 km trabalha os três.',
    physiology:
      'O VO2max dita o teto, o limiar dita a fração desse teto que aguentas e a economia dita a velocidade a que isso te leva (Joyner & Coyle, 2008). O treino intervalado sobe o VO2max: numa meta-análise de 37 estudos, a subida média foi de 0,51 L/min em programas de 6 a 13 semanas (Bacon et al., 2013).',
    zones: [
      DISTRIBUICAO,
      'Corredores de elite fazem pelo menos uma sessão de limiar e uma de intervalos rápidos por semana (Casado et al., 2022)',
      'Entre modelo polarizado e piramidal não há um vencedor geral; em atletas recreativos o piramidal poderá render mais (Rosenblat et al., 2025)',
    ],
    trainings: [
      '4 × 4 min a 90-95% da FC máxima, com 3 min leves: subiu o VO2max 7,2% em 8 semanas, mais do que o mesmo trabalho feito em ritmo contínuo (Helgerud et al., 2007)',
      'Repetições de 800 a 1000 m a ritmo de 5 km',
      'Corrida contínua de 20 a 30 min a ritmo de limiar',
      'Corrida longa e fácil para manter a base aeróbia',
      FORCA,
    ],
    volume:
      'não há um número de quilómetros demonstrado como ideal para o 5 km. Parte do que já corres e sobe com calma.',
    errors: [
      'Transformar os dias fáceis em dias moderados: o padrão dos atletas de alto nível é a maioria das sessões ser mesmo leve (Seiler, 2010)',
      PICO_DE_SESSAO,
      'Deixar a força de fora, quando ela melhora a economia de corrida (Blagrove et al., 2018)',
    ],
    faq: [
      {
        q: 'Quanto tempo demora a melhorar significativamente o 5 km?',
        a: 'Depende do ponto de partida, e nenhum estudo permite prometer segundos por semana. O que está medido é que programas de treino intervalado de 6 a 13 semanas já sobem o VO2max (Bacon et al., 2013) e que programas de força de 6 a 24 semanas melhoram a economia de corrida (Llanos-Lagos et al., 2024).',
      },
      {
        q: 'É melhor fazer muitos treinos de velocidade ou focar na base aeróbia?',
        a: 'As duas coisas, com muito mais treino fácil do que rápido. Nos atletas de resistência de alto nível, cerca de 80% das sessões são de baixa intensidade e cerca de 20% são intensas (Seiler, 2010). Uma meta-análise de 2025 não encontrou diferença geral entre o modelo polarizado e o piramidal; os atletas mais competitivos poderão ganhar mais com o primeiro e os recreativos com o segundo (Rosenblat et al., 2025).',
      },
    ],
    refs: ['duffield2005', 'joyner2008', 'bacon2013', 'helgerud2007', 'seiler2010', 'casado2022', 'rosenblat2025', 'llanos2024', 'blagrove2018', 'frandsen2025'],
    img: `${IMG}/photo-1552674605-db6ffd4facb5.jpg`,
    category: 'Treino',
  },
  {
    id: '10km',
    name: '10 km',
    tag: 'LIMIAR',
    headline: 'Equilíbrio entre Potência e Resistência',
    seoTitle: 'Treino para 10km — Metodologia Científica',
    seoDescription:
      'Guia científico de treino para os 10 km. Fisiologia do limiar, zonas de treino, tipos de sessão e como melhorar o teu tempo nos 10 km.',
    description:
      'Nos 10 km contam o VO2max, o limiar de lactato e a economia de corrida. Uma base larga de treino fácil, uma sessão de limiar, uma de intervalos e força regular cobrem os três.',
    intro:
      'O 10 km pede velocidade e resistência ao mesmo tempo. O rendimento explica-se sobretudo por três fatores: o VO2max, o limiar de lactato e a economia de corrida (Joyner & Coyle, 2008). O limiar é a intensidade a partir da qual o lactato começa a acumular-se no sangue, e quanto mais alto estiver, mais depressa consegues correr sem quebrar.',
    physiology:
      'Dois corredores com o mesmo VO2max podem ter tempos bem diferentes, porque também contam a fração do VO2max que cada um aguenta e a energia que gasta a cada ritmo (Joyner & Coyle, 2008). A economia melhora com treino de resistência, com treino intervalado em plano e em subida e com força (Barnes & Kilding, 2015).',
    zones: [
      DISTRIBUICAO,
      'Os corredores de elite seguem tipicamente uma pirâmide: muito treino fácil, menos treino de limiar e ainda menos treino acima dele (Casado et al., 2022)',
      'Em atletas recreativos, a distribuição piramidal poderá subir mais o VO2max do que a polarizada (Rosenblat et al., 2025)',
    ],
    trainings: [
      'Corrida contínua de 20 a 40 min a ritmo de limiar, ou intervalos longos ao mesmo ritmo',
      'Intervalos de 1000 m a ritmo de 5 km, para puxar pelo VO2max',
      'Fartlek: 8 a 10 × 1 min rápido com 1 min fácil',
      'Corrida longa e fácil',
      FORCA,
    ],
    volume:
      'não há um número de quilómetros demonstrado como ideal para os 10 km. Parte do que já corres e sobe com calma.',
    errors: [
      'Correr os treinos fáceis demasiado depressa, longe do padrão de cerca de 80% de sessões leves (Seiler, 2010)',
      'Deixar a força de fora, quando ela melhora a economia de corrida (Blagrove et al., 2018)',
      PICO_DE_SESSAO,
    ],
    faq: [
      {
        q: 'Como melhorar o tempo nos 10 km?',
        a: 'Faz a maior parte das corridas a ritmo fácil, junta uma sessão de limiar e uma de intervalos por semana, que é o mínimo que os corredores de elite fazem de cada uma (Casado et al., 2022), e acrescenta força. Os programas de força que melhoraram a economia de corrida duraram 6 a 24 semanas, com 1 a 4 sessões semanais (Llanos-Lagos et al., 2024). Quantos minutos vais ganhar ninguém te pode garantir: depende do teu ponto de partida.',
      },
      {
        q: 'Qual é a cadência ideal para correr 10 km?',
        a: 'Não há um número mágico de passos por minuto que sirva a todos. O que está medido é que subir a tua própria cadência em 5 a 10%, à mesma velocidade, reduz a carga no joelho e na anca (Heiderscheit et al., 2011). Uma revisão com meta-análise confirma que o treino da cadência baixa a carga de impacto, mas não encontrou melhoria no rendimento, e os dados sobre lesões ainda são poucos (Doyle et al., 2022).',
      },
    ],
    refs: ['joyner2008', 'barnes2015', 'seiler2010', 'casado2022', 'rosenblat2025', 'llanos2024', 'blagrove2018', 'frandsen2025', 'heiderscheit2011', 'doyle2022'],
    img: `${IMG}/photo-1476480862126-209bfaa8edc8.jpg`,
    category: 'Treino',
  },
  {
    id: 'meia-maratona',
    name: 'Meia Maratona',
    tag: 'EFICIÊNCIA',
    headline: 'Limiar e Economia de Corrida',
    seoTitle: 'Treino para Meia Maratona — Metodologia Científica',
    seoDescription:
      'Guia completo de treino para meia maratona baseado em ciência. Fisiologia, zonas de treino, plano de preparação e os erros mais comuns nos 21 km.',
    description:
      'Na meia maratona ganha importância correr depressa sem gastar muito. Limiar de lactato e economia de corrida pesam tanto como o VO2max, e em prova já compensa tomar hidratos de carbono.',
    intro:
      'A meia maratona é uma prova de resistência corrida a um ritmo exigente. Além do VO2max, contam a fração desse máximo que consegues manter e a economia de corrida, ou seja, o oxigénio que gastas a cada velocidade (Joyner & Coyle, 2008). É por isso que dois corredores com o mesmo VO2max podem chegar com minutos de diferença.',
    physiology:
      'O glicogénio, a reserva de hidratos de carbono dos músculos e do fígado, é um combustível central neste tipo de esforço. Em provas com mais de uma hora, tomar 30 a 60 g de hidratos de carbono por hora é a recomendação adequada; perto de uma hora, pequenas quantidades, ou até só bochechar, já ajudam (Burke et al., 2011).',
    zones: [
      DISTRIBUICAO,
      'Pelo menos uma sessão de limiar e uma de intervalos por semana é o que fazem os corredores de elite (Casado et al., 2022)',
      'Em atletas recreativos, a distribuição piramidal poderá subir mais o VO2max do que a polarizada (Rosenblat et al., 2025)',
    ],
    trainings: [
      'Corrida longa, em algumas semanas com os últimos quilómetros a ritmo de prova',
      'Corrida contínua ou intervalos longos a ritmo de limiar',
      'Intervalos de 1 a 2 km a ritmo de 10 km',
      'Treino da nutrição: testar nas corridas longas os géis e a bebida da prova',
      FORCA,
    ],
    volume:
      'não há um número de quilómetros demonstrado como ideal para a meia maratona. Parte do que já corres e sobe com calma.',
    errors: [
      PICO_DE_SESSAO,
      'Estrear géis ou bebidas no dia da prova',
      'Deixar a força de fora, quando ela melhora a economia de corrida (Blagrove et al., 2018)',
      'Chegar cansado à partida: reduzir o volume 41 a 60% nas últimas semanas, sem baixar a intensidade nem a frequência, melhora o rendimento (Wang et al., 2023)',
    ],
    faq: [
      {
        q: 'Quantas semanas de preparação são necessárias para uma meia maratona?',
        a: 'Não há um estudo que diga o número certo. Na prática, quem já corre com regularidade costuma preparar-se em 12 a 16 semanas, e quem começa do zero precisa de mais. O que tem apoio científico é a forma de progredir: evita que uma corrida passe em mais de 10% a mais longa dos últimos 30 dias (Frandsen et al., 2025).',
      },
      {
        q: 'Qual é o ritmo ideal para treinar para uma meia maratona?',
        a: 'A maior parte das corridas deve ser fácil, a um ritmo em que consegues conversar. Nos atletas de alto nível, cerca de 80% das sessões são assim (Seiler, 2010). O resto divide-se entre o ritmo de limiar e intervalos mais rápidos (Casado et al., 2022).',
      },
      {
        q: 'Preciso de comer durante uma meia maratona?',
        a: 'Se demoras mais de uma hora, o que é o caso de quase todos, tomar 30 a 60 g de hidratos de carbono por hora é a recomendação adequada (Burke et al., 2011). Experimenta sempre nos treinos longos antes de o fazeres em prova.',
      },
    ],
    refs: ['joyner2008', 'burke2011', 'seiler2010', 'casado2022', 'rosenblat2025', 'llanos2024', 'blagrove2018', 'frandsen2025', 'wang2023'],
    img: `${IMG}/photo-1613936360976-8f35cf0e5461.jpg`,
    category: 'Treino',
  },
  {
    id: 'maratona',
    name: 'Maratona',
    tag: 'PERIODIZAÇÃO',
    headline: 'Gestão de Energia e Resistência à Fadiga',
    seoTitle: 'Treino para Maratona — Metodologia Científica',
    seoDescription:
      'Guia científico completo de treino para maratona. Fisiologia, zonas de treino, periodização, nutrição e os erros mais comuns. Baseado em investigação científica.',
    description:
      'A maratona é um problema de energia. O ritmo que escolhes, os hidratos de carbono que levas e tomas e o treino acumulado decidem se chegas ao fim a correr ou se bates no muro.',
    intro:
      'A maratona é um problema de energia. Mais de dois em cada cinco maratonistas batem no "muro", quando as reservas de hidratos de carbono se esgotam (Rapoport, 2010). A boa notícia é que o risco se gere: com um ritmo ajustado, com hidratos de carbono antes e durante a prova e com treino. Uma análise de 85 estudos associa mais quilómetros por semana, mais corridas longas e ritmos de treino mais rápidos a melhores tempos (Doherty et al., 2020).',
    physiology:
      'O quilómetro em que o glicogénio acaba não é igual para todos: depende da intensidade a que corres, da massa muscular das pernas e das reservas com que partes (Rapoport, 2010). O VO2max, o limiar e a economia continuam a mandar no ritmo possível (Joyner & Coyle, 2008). Em 16 corredores de nível mundial, manter o ritmo de uma maratona de duas horas exigia, em média, 94% do VO2pico (Jones et al., 2021); a maioria de nós corre bem abaixo disso.',
    zones: [
      DISTRIBUICAO,
      'Entre os corredores de elite, os maratonistas são os que mais seguem a pirâmide: muito treino fácil, algum limiar e pouco acima dele (Casado et al., 2022)',
      'Em atletas recreativos, a distribuição piramidal poderá subir mais o VO2max do que a polarizada (Rosenblat et al., 2025)',
    ],
    trainings: [
      'Corrida longa, aumentada aos poucos, em algumas semanas com blocos a ritmo de maratona',
      'Corrida contínua ou intervalos longos a ritmo de limiar',
      'Treino da nutrição: praticar nas corridas longas os hidratos de carbono por hora que vais tomar em prova',
      FORCA,
    ],
    volume:
      'mais quilómetros por semana associam-se a melhores tempos na maratona (Doherty et al., 2020), mas isso não prova que o teu corpo aguente mais já. Sobe a partir do que fazes hoje.',
    errors: [
      'Partir depressa demais: numa análise de grande escala a corredores recreativos, quem começou rápido acabou mais lento (Smyth, 2018)',
      PICO_DE_SESSAO,
      'Não treinar a nutrição: em esforços acima de 2h30 podem compensar até 90 g de hidratos de carbono por hora (Burke et al., 2011), e isso pratica-se',
      'Cortar a intensidade no taper: o que se reduz é o volume (Bosquet et al., 2007)',
    ],
    faq: [
      {
        q: 'Quantas semanas demora um plano de treino para maratona?',
        a: 'Os planos mais usados têm 16 a 20 semanas, mas isso é prática de treino: não há um estudo que demonstre a duração certa. O que a investigação mostra é que o volume semanal, o número de corridas longas e o ritmo de treino acumulados antes da prova se associam ao tempo final (Doherty et al., 2020).',
      },
      {
        q: 'Qual é o ritmo ideal de treino para maratona?',
        a: 'A maior parte do treino é fácil, bem abaixo do ritmo de maratona: cerca de 80% das sessões nos atletas de alto nível (Seiler, 2010). O ritmo de maratona e o de limiar entram em sessões próprias. Para definir o teu ritmo de prova, usa um resultado recente noutra distância e confirma-o nas corridas longas.',
      },
      {
        q: 'Como evitar o "muro" nos 30 km?',
        a: 'Três coisas com apoio científico: partir com reservas cheias e a um ritmo que as tuas reservas aguentem (Rapoport, 2010), não começar mais rápido do que o previsto (Smyth, 2018) e tomar hidratos de carbono durante a prova, 30 a 60 g por hora, ou até 90 g por hora em esforços acima de 2h30 se o tiveres treinado (Burke et al., 2011).',
      },
      {
        q: 'Quando devo fazer o taper antes da maratona?',
        a: 'Até três semanas antes. Uma meta-análise de 2023 mostra que reduzir o volume 41 a 60%, mantendo a intensidade e a frequência dos treinos, durante um máximo de 21 dias melhora o rendimento (Wang et al., 2023). Uma meta-análise anterior aponta para cerca de duas semanas (Bosquet et al., 2007).',
      },
    ],
    refs: ['rapoport2010', 'doherty2020', 'joyner2008', 'jones2021', 'seiler2010', 'casado2022', 'rosenblat2025', 'burke2011', 'smyth2018', 'frandsen2025', 'llanos2024', 'wang2023', 'bosquet2007'],
    img: `${IMG}/photo-1543051932-6ef9fecfbc80.jpg`,
    category: 'Treino',
  },
  {
    id: 'trail-running',
    name: 'Trail Running',
    tag: 'TÉCNICA',
    headline: 'Técnica de Montanha e Adaptação ao Terreno',
    seoTitle: 'Trail Running — Metodologia Científica de Treino',
    seoDescription:
      'Guia completo de treino para trail running. Técnica de montanha, desnível, zonas de treino, força específica e preparação para provas de trail baseados em ciência.',
    description:
      'No trail, o ritmo por quilómetro diz pouco: subir custa muito mais energia e descer castiga os músculos. Pernas que resistem à fadiga e boa economia em subida contam tanto como o VO2max.',
    intro:
      'O trail não é estrada com pedras. Num estudo com nove atletas muito treinados, numa prova de 27 km, as variáveis clássicas da corrida em plano previam mal o resultado; a previsão só ficou boa quando se juntou a resistência à fadiga dos músculos da coxa e a economia em subida (Ehrström et al., 2018). É um estudo pequeno, mas aponta para o que qualquer trailista sente: as pernas contam tanto como o motor.',
    physiology:
      'Correr numa subida de 45% custa mais de cinco vezes a energia de correr em plano, e o custo é mínimo numa descida de cerca de 20% (Minetti et al., 2002). A subir, os passos são mais frequentes e a anca faz mais trabalho (Vernillo et al., 2017). A descer, os músculos travam o corpo enquanto alongam, o que causa dano muscular, sobretudo em quem está menos habituado (Bontemps et al., 2020).',
    zones: [
      DISTRIBUICAO + '; não há uma distribuição própria demonstrada para o trail',
      'Nas subidas, guia-te pelo esforço percebido ou pela frequência cardíaca, porque o ritmo por quilómetro deixa de ser comparável',
      'Quando a inclinação passa dos 16 graus (cerca de 28%), caminhar pode gastar menos energia do que correr à mesma velocidade vertical (Giovanelli et al., 2016)',
    ],
    trainings: [
      'Repetições em subida de 3 a 8 min a intensidade elevada, com descida fácil',
      'Descidas em terreno variado, com aumento gradual da inclinação e da duração: a habituação protege do dano muscular (Bontemps et al., 2020)',
      'Saída longa com desnível parecido com o da prova, incluindo caminhada nas subidas mais duras',
      'Força: agachamentos, lunges e step-ups, com cargas altas à medida que ganhas experiência',
    ],
    volume:
      'conta o tempo e o desnível, além dos quilómetros. Não há um valor semanal demonstrado como ideal.',
    errors: [
      'Treinar sem um plano próprio para o trail e saltar o aquecimento: os dois aparecem associados a mais lesões numa revisão sistemática (Viljoen et al., 2022)',
      'Fazer quase tudo em asfalto: também surge associado a lesão em trailistas (Viljoen et al., 2022)',
      'Chegar à prova sem ter treinado descidas (Bontemps et al., 2020)',
      'Usar o ritmo por quilómetro como medida de esforço em terreno inclinado',
    ],
    faq: [
      {
        q: 'Como treinar as subidas para trail running?',
        a: 'Junta repetições em subida a força para as pernas. O treino intervalado em subida e o treino de força estão entre as estratégias que podem melhorar a economia de corrida (Barnes & Kilding, 2015), e a economia em subida ajuda a prever o resultado em provas curtas de trail (Ehrström et al., 2018). Um exemplo prático: 6 a 8 repetições de 3 a 5 minutos em esforço elevado, com descida leve. Treina também a caminhada rápida para as inclinações maiores.',
      },
      {
        q: 'O desnível conta para o volume semanal?',
        a: 'Conta, e muito. O custo de energia sobe com a inclinação: a 45% é mais de cinco vezes o de correr em plano (Minetti et al., 2002). A conta popular de somar 1 km por cada 100 m de subida é uma regra prática, não uma medição: serve para comparar treinos teus, não para igualar uma prova de montanha a uma de estrada.',
      },
    ],
    refs: ['ehrstrom2018', 'minetti2002', 'vernillo2017', 'bontemps2020', 'giovanelli2016', 'seiler2010', 'viljoen2022', 'barnes2015'],
    img: `${IMG}/photo-1504025468847-0e438279542c.jpg`,
    category: 'Trail Running',
  },
  {
    id: 'ultra-trail',
    name: 'Ultra Trail',
    tag: 'MENTAL',
    headline: 'Preparação Mental, Logística e Nutrição',
    seoTitle: 'Ultra Trail — Metodologia Científica de Preparação',
    seoDescription:
      'Guia completo de preparação para ultra trail. Fisiologia do esforço prolongado, nutrição, gestão mental, treino e estratégias de prova baseados em ciência.',
    description:
      'Quanto mais longa a prova, menos os testes de laboratório dizem sobre quem chega à frente. Comer e beber sem o estômago falhar, gerir o ritmo e chegar com treino acumulado passam para primeiro plano.',
    intro:
      'Num ultra, o motor deixa de explicar tudo. Num estudo em trail, a velocidade máxima atingida no teste de VO2max previa o resultado nos 50 e nos 80 km, mas nenhuma das variáveis medidas previu o resultado nos 160 km (Coates et al., 2021). Numa prova de 161 km, a razão mais apontada para desistir foi náusea ou vómitos, referida por 23% dos que não terminaram (Hoffman & Fogard, 2011). Saber comer e beber em movimento treina-se como as pernas.',
    physiology:
      'O défice de energia é inevitável, por isso o objetivo é atenuá-lo. A Sociedade Internacional de Nutrição Desportiva recomenda 150 a 400 kcal por hora em prova, com 30 a 50 g de hidratos de carbono e 5 a 10 g de proteína, e 450 a 750 mL de líquidos por hora, mais com calor (Tiller et al., 2019). As descidas acumulam dano muscular, maior em quem está menos habituado (Bontemps et al., 2020).',
    zones: [
      'A maior parte do treino a baixa intensidade, como nos restantes atletas de resistência (Seiler, 2010)',
      'Caminhar nas subidas mais duras: acima de 16 graus (cerca de 28%) pode gastar menos energia do que correr à mesma velocidade vertical (Giovanelli et al., 2016)',
      'Em prova, começa a um esforço em que consigas conversar e comer',
    ],
    trainings: [
      'Saídas longas em terreno e desnível parecidos com os da prova',
      'Dois dias longos seguidos, em semanas escolhidas: prática comum nos ultras, ainda sem estudos que a comparem com outras opções',
      'Treino do intestino: praticar a comida e a bebida de prova, uma estratégia com apoio científico para reduzir queixas gastrointestinais (Tiller et al., 2019)',
      'Algumas saídas noturnas, para testar frontal, roupa e ritmo no escuro',
      'Descidas progressivas e força, para preparar os músculos (Bontemps et al., 2020)',
    ],
    volume:
      'numa prova de 161 km, quem tinha treinado mais foi mais rápido (Hoffman & Fogard, 2011), mas não há um número de horas ideal demonstrado.',
    errors: [
      'Não treinar a nutrição e a hidratação antes da prova (Tiller et al., 2019)',
      'Começar depressa demais, numa prova em que o cansaço se acumula durante horas',
      'Chegar sem descidas nas pernas (Bontemps et al., 2020)',
      PICO_DE_SESSAO,
    ],
    faq: [
      {
        q: 'Como escolher o primeiro ultra trail?',
        a: 'Aqui a resposta é experiência de treino, não um estudo: escolhe uma distância pouco acima da maior que já fizeste bem, com desnível parecido com o terreno onde treinas, e aponta para terminar, não para um tempo. Confirma também os cortes horários e o material obrigatório.',
      },
      {
        q: 'O que comer durante um ultra trail?',
        a: 'A posição da Sociedade Internacional de Nutrição Desportiva é de 150 a 400 kcal por hora, com 30 a 50 g de hidratos de carbono e 5 a 10 g de proteína, a partir de alimentos variados e ao teu gosto, já que nas provas mais longas costuma crescer a vontade de salgados. Para beber, 450 a 750 mL por hora, com sódio, e mais se estiver calor (Tiller et al., 2019). Testa tudo nos treinos longos.',
      },
    ],
    refs: ['coates2021', 'hoffman2011', 'tiller2019', 'bontemps2020', 'seiler2010', 'giovanelli2016', 'frandsen2025'],
    img: `${IMG}/photo-1513593771513-7b58b6c4af38.jpg`,
    category: 'Trail Running',
  },
  {
    id: 'corrida-montanha',
    name: 'Corrida de Montanha',
    tag: 'FORÇA',
    headline: 'Explosividade, Técnica e Força Específica',
    seoTitle: 'Corrida de Montanha — Metodologia Científica',
    seoDescription:
      'Treino científico para corrida de montanha e sky running. Força específica, técnica de subida, preparação para vertical kilometer e sky races.',
    description:
      'Subir depressa é, antes de tudo, capacidade aeróbia aplicada a uma inclinação. Saber quando caminhar, ter pernas fortes e aguentar as descidas completa o trabalho.',
    intro:
      'A corrida de montanha, do quilómetro vertical às sky races, mede-se em metros de subida. E a subir nem sempre correr é o mais inteligente: em inclinações acima de 16 graus (cerca de 28%), caminhar gastou cerca de 8% menos energia do que correr à mesma velocidade vertical, e o custo de ganhar altura foi mais baixo entre os 20 e os 35 graus (Giovanelli et al., 2016).',
    physiology:
      'Subir obriga a mais trabalho das articulações das pernas, sobretudo da anca, com passos mais frequentes do que em plano (Vernillo et al., 2017). O custo de energia cresce com a inclinação, até mais de cinco vezes o do plano a 45% (Minetti et al., 2002). Nas descidas, a energia gasta baixa, mas o dano muscular sobe (Bontemps et al., 2020).',
    zones: [
      DISTRIBUICAO + '; não há uma distribuição própria demonstrada para a montanha',
      'Subidas intensas em 1 a 2 sessões por semana, no lugar dos intervalos em plano',
      'Nas subidas, usa o esforço percebido ou a frequência cardíaca, não o ritmo por quilómetro',
    ],
    trainings: [
      'Subidas de 4 a 10 min a intensidade elevada, a alternar corrida e caminhada rápida conforme a inclinação',
      'Subidas curtas de 10 a 30 segundos, com recuperação completa',
      'Descidas com progressão gradual, porque a habituação reduz o dano muscular (Bontemps et al., 2020)',
      FORCA,
    ],
    volume:
      'conta o tempo e o desnível, além dos quilómetros. Não há um valor semanal demonstrado como ideal.',
    errors: [
      'Teimar em correr inclinações em que caminhar gasta menos (Giovanelli et al., 2016)',
      'Treinar só a subida e esquecer a descida (Bontemps et al., 2020)',
      'Deixar a força de fora (Blagrove et al., 2018)',
    ],
    faq: [
      {
        q: 'Como treinar para um Vertical Kilometer?',
        a: 'Treina em subida, a intensidade alta, e pratica a caminhada rápida: acima de 16 graus (cerca de 28%) ela pode gastar menos energia do que a corrida à mesma velocidade vertical (Giovanelli et al., 2016). Mantém uma base de corrida fácil e junta força. Antes da prova, reduz o volume 41 a 60% durante uma a três semanas, sem baixar a intensidade nem a frequência (Wang et al., 2023).',
      },
    ],
    refs: ['giovanelli2016', 'vernillo2017', 'minetti2002', 'bontemps2020', 'seiler2010', 'llanos2024', 'blagrove2018', 'wang2023'],
    img: `${IMG}/photo-1461897104016-0b3b00cc81ee.jpg`,
    category: 'Trail Running',
  },
  {
    id: 'meio-fundo',
    name: 'Meio Fundo',
    tag: 'VO2MAX',
    headline: 'Potência Aeróbia Máxima e Velocidade',
    seoTitle: 'Meio-Fundo no Atletismo: Provas, Treino e Fisiologia',
    seoDescription:
      'O meio-fundo junta as provas entre os 800 m e os 3000 m. Vê o que exigem do corpo, as zonas de treino, as sessões-chave, a periodização e os erros comuns.',
    description:
      'Dos 800 aos 3000 m corre-se perto do limite, mas a energia vem sobretudo da via aeróbia: cerca de dois terços nos 800 m e mais de três quartos nos 1500 m. É por isso que o meio-fundista também precisa de base.',
    intro:
      'O meio-fundo junta as provas entre os 800 m e os 3000 m. Corre-se depressa, mas o motor aeróbio domina: em atletas muito treinados, a via aeróbia forneceu 66% da energia nos 800 m e 84% nos 1500 m (Spencer & Gastin, 2001). Noutro estudo, nos 3000 m, foram 86% nos homens e 94% nas mulheres (Duffield et al., 2005).',
    physiology:
      'Nos 800 m, cerca de um terço da energia ainda vem da via anaeróbia, e essa parte encolhe à medida que a distância cresce (Spencer & Gastin, 2001). Daí a mistura própria do meio-fundo: VO2max alto, velocidade e boa economia de corrida (Joyner & Coyle, 2008). A força melhora a economia, sobretudo a velocidades altas quando se usam cargas pesadas (Llanos-Lagos et al., 2024).',
    zones: [
      DISTRIBUICAO,
      'Os corredores de 1500 m de elite tendem mais para o modelo polarizado do que os maratonistas (Casado et al., 2022)',
      'A revisão da literatura aconselha uma base piramidal na preparação e um modelo mais polarizado na época de provas (Casado et al., 2022)',
    ],
    trainings: [
      'Repetições de 400 a 600 m a ritmo de prova ou ligeiramente mais rápidas',
      'Intervalos longos a 90-95% da FC máxima: 4 × 4 min subiu o VO2max 7,2% em 8 semanas (Helgerud et al., 2007)',
      'Corrida contínua de 15 a 25 min a ritmo de limiar',
      'Velocidade: 100 a 200 m com recuperação longa',
      FORCA,
    ],
    volume:
      'não há um número de quilómetros demonstrado como ideal. Nos atletas de elite, o padrão é alternar dias duros e dias fáceis (Casado et al., 2022).',
    errors: [
      'Tratar os 1500 m como uma prova de velocidade e deixar a base de lado, quando mais de três quartos da energia são aeróbios (Spencer & Gastin, 2001; Duffield et al., 2005)',
      'Fazer dias duros seguidos, em vez de alternar com dias fáceis (Casado et al., 2022)',
      'Deixar a força de fora (Blagrove et al., 2018)',
    ],
    faq: [
      {
        q: 'Como melhorar o VO2max para o meio fundo?',
        a: 'Com treino intervalado. Num ensaio de 8 semanas, 4 × 4 minutos a 90-95% da FC máxima subiu o VO2max 7,2%, mais do que o mesmo trabalho total feito em ritmo contínuo (Helgerud et al., 2007). Uma meta-análise de 37 estudos encontrou uma subida média de 0,51 L/min em 6 a 13 semanas (Bacon et al., 2013). O teu ganho pode ser maior ou menor.',
      },
    ],
    refs: ['spencer2001', 'duffield2005', 'joyner2008', 'casado2022', 'seiler2010', 'helgerud2007', 'bacon2013', 'llanos2024', 'blagrove2018'],
    img: `${IMG}/photo-1567427018141-0584cfcbf1b8.jpg`,
    category: 'Treino',
  },
]

/** Só existe em /metodologias: não tem página própria em /modalidades. */
export const JOVENS_ATLETAS: Modalidade = {
  id: 'jovens-atletas',
  name: 'Jovens Atletas',
  tag: 'DESENVOLVIMENTO',
  headline: 'Desenvolvimento a Longo Prazo para Jovens',
  description:
    'Nos jovens, a prioridade é crescer com saúde, gosto e variedade. O Comité Olímpico Internacional defende um desenvolvimento inclusivo, sustentável e agradável, que forme atletas saudáveis e resilientes (Bergeron et al., 2015).',
  physiology:
    'O modelo LTAD, muito usado para planear por idades, tem pouca base empírica: as chamadas "janelas de oportunidade" não estão demonstradas, e o modelo é genérico, não um plano individual (Ford et al., 2011). Melhor olhar para cada jovem do que para uma tabela de idades.',
  zones: [
    'Não há uma percentagem de treino fácil e intenso demonstrada para jovens corredores',
    'A maior parte das corridas deve ser confortável, a dar para conversar',
    'A intensidade entra em jogos, estafetas e repetições curtas, com supervisão',
  ],
  trainings: [
    'Atletismo variado: saltos, lançamentos, barreiras e corridas',
    'Outros desportos ao longo do ano, em vez de uma só modalidade (Jayanthi et al., 2013)',
    'Corridas fáceis e curtas, sem pressão de ritmo',
    'Treino de força com técnica correta e supervisão qualificada, matéria com um consenso internacional próprio (Lloyd et al., 2014)',
  ],
  volume:
    'não há um número de quilómetros demonstrado como seguro ou ideal por idade. O bem-estar, o crescimento e a vontade do jovem contam mais.',
  errors: [
    'Especializar cedo: na maioria dos desportos convém adiar até ao fim da adolescência (Jayanthi et al., 2013)',
    'Ignorar os riscos dessa especialização: mais lesões, mais stress psicológico e abandono precoce (Jayanthi et al., 2013)',
    'Aplicar a um jovem o plano de um adulto',
  ],
  refs: ['bergeron2015', 'ford2011', 'jayanthi2013', 'lloyd2014'],
  img: `${IMG}/photo-1571019614242-c5c5dee9f50b.jpg`,
}
