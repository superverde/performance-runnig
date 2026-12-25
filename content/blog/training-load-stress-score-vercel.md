---
title: "Training Load e ATL/CTL: Como Gerir a Carga de Treino com Dados"
date: '2026-08-29'
category: "Treino"
excerpt: "Carga de treino com dados: vê o que são TSS, ATL, CTL e TSB, como são calculados, como os ler no relógio ou no TrainingPeaks e quais são os seus limites."
seoTitle: "Carga de Treino, ATL e CTL: Como Gerir com Dados"
keyword: "carga de treino atl ctl"
keywords: ["training load", "atl e ctl", "gerir a carga de treino"]
readTime: 7
faqs:
  - q: "Como se calcula o TSS de uma corrida?"
    a: "Na lógica da TrainingPeaks, o TSS é a duração em horas × o fator de intensidade ao quadrado × 100, em que uma hora ao esforço máximo sustentável vale 100. Uma corrida de 45 minutos com fator de intensidade de 0,90 dá cerca de 0,75 × 0,81 × 100 ≈ 61 pontos."
  - q: "O que fazer se o ATL está muito acima do CTL?"
    a: "Um TSB muito negativo durante vários dias indica fadiga acumulada. Se coincide com cansaço persistente, sono pior ou dores, alivia a carga durante alguns dias. Não há um limiar validado para todos: usa os números em conjunto com o que sentes."
  - q: "Preciso de um medidor de potência para usar ATL e CTL?"
    a: "Não. A carga pode ser estimada pelo ritmo, pela frequência cardíaca ou pela perceção de esforço multiplicada pela duração da sessão. O essencial é usar sempre o mesmo método e manter os limiares atualizados."
---

Gerir a carga de treino com dados é tentar responder a duas perguntas: quanto treinaste nas últimas semanas, e quanto desse treino ainda está a pesar nas tuas pernas? As métricas TSS, ATL, CTL e TSB são uma forma de pôr números nessas perguntas. São úteis, mas são modelos simplificados. Perceber como são calculadas e o que não conseguem medir é o que te permite usá-las sem cair em armadilhas.

## A base: medir a carga de cada sessão

Tudo começa por atribuir um valor de carga a cada treino, combinando duração e intensidade. Há várias formas de o fazer:

- **TSS (Training Stress Score)**: popularizado pela TrainingPeaks. Uma hora ao esforço máximo sustentável (aproximadamente o limiar) vale 100 pontos. A fórmula é a duração em horas × o fator de intensidade (IF) ao quadrado × 100, em que o IF é a intensidade relativa ao teu limiar. Na corrida, a plataforma calcula-o a partir do ritmo (rTSS), da frequência cardíaca (hrTSS) ou da potência.
- **Perceção de esforço da sessão (sRPE)**: Foster et al. (2001) propuseram multiplicar a classificação global do esforço da sessão, dada cerca de 30 minutos depois de terminar, pela duração em minutos. Não exige equipamento e é uma das formas mais simples de quantificar a carga interna.
- **Métricas dos relógios**: Garmin, COROS, Polar e Suunto têm as suas próprias métricas de carga. Os nomes e as escalas mudam de marca para marca, pelo que os valores não são comparáveis entre si.

Seja qual for o método, a regra é a mesma: usa sempre o mesmo e mantém os limiares (ritmo, frequência cardíaca ou potência) atualizados. Um limiar desatualizado distorce todas as contas. Para a diferença entre carga interna e externa, lê o nosso artigo sobre [carga interna vs. externa](/blog/carga-interna-vs-externa-monitorizar).

## ATL, CTL e TSB: o que são

O modelo da TrainingPeaks deriva do modelo impulso-resposta de Banister, que trata a performance como o resultado de uma componente de «forma» que se constrói devagar e de uma componente de «fadiga» que sobe e desce depressa. Na versão simplificada:

- **CTL (Chronic Training Load, «Fitness»)**: média ponderada exponencialmente da carga diária, com constante de tempo de 42 dias. Representa a carga a que o teu corpo está habituado.
- **ATL (Acute Training Load, «Fatigue»)**: a mesma média, mas com constante de 7 dias. Representa a carga recente.
- **TSB (Training Stress Balance, «Form»)**: CTL − ATL. Valores negativos indicam que a carga recente está acima da habitual (fadiga); positivos, que estás mais fresco.

Ponderação exponencial significa que os dias mais recentes contam mais, mas nenhum dia desaparece de repente. Não é uma soma dos últimos 7 dias nem uma média simples de 42. A fórmula diária é:

- CTL de hoje = CTL de ontem + (carga de hoje − CTL de ontem) / 42
- ATL de hoje = ATL de ontem + (carga de hoje − ATL de ontem) / 7

### Exemplo

Um corredor com CTL e ATL de 50 faz esta semana:

| Dia | Treino | Carga | ATL | CTL | TSB |
|---|---|---|---|---|---|
| 1 | Intervalos | 90 | 56 | 51 | −5 |
| 2 | Fácil | 40 | 53 | 51 | −3 |
| 3 | Descanso | 0 | 46 | 49 | +4 |
| 4 | Limiar | 100 | 54 | 51 | −3 |
| 5 | Fácil | 40 | 52 | 50 | −1 |
| 6 | Descanso | 0 | 44 | 49 | +5 |
| 7 | Longo | 150 | 59 | 52 | −8 |

Repara como o ATL reage depressa a cada sessão, enquanto o CTL quase não se mexe numa semana. É precisamente por isso que a forma demora meses a construir e a fadiga se dissipa em dias.

## Como usar estas métricas

### Progressão da carga

O CTL é útil para veres se a carga está a subir de forma gradual. Num artigo da TrainingPeaks sobre a ciência do modelo, sugere-se que subidas do CTL acima de cerca de 5 a 7 pontos por semana, mantidas durante quatro ou mais semanas, levam muitas vezes a doença ou sobrecarga. É uma orientação prática, não um limiar validado em ensaios. Para corredores amadores, aumentos mais suaves e semanas de alívio regulares são o mais prudente.

### Leitura do TSB

Segundo a mesma fonte, um TSB abaixo de cerca de −10 indica normalmente que não estás fresco, entre −10 e +10 é uma zona neutra e acima de +10 estás geralmente descansado. O próprio autor avisa que estes valores não devem ser aplicados de forma literal. Um TSB negativo durante um bloco de treino é normal e desejável; o que preocupa é um TSB muito negativo durante muito tempo, sobretudo se acompanhado de sinais de fadiga.

### Taper

Antes de uma prova importante, o objetivo é deixar o ATL baixar mais depressa do que o CTL, para o TSB ficar positivo. A meta-análise de Bosquet et al. (2007) concluiu que a estratégia mais eficaz foi um taper de cerca de duas semanas, com redução do volume de 41–60% e mantendo a intensidade e a frequência dos treinos. Lê o nosso guia de [taper de duas semanas](/blog/taper-duas-semanas-como-fazer).

### Distribuição da intensidade

As métricas de carga dizem quanto treinaste, não como distribuíste o esforço. Nos atletas de endurance de alto nível, cerca de 80% das sessões são de baixa intensidade e as restantes são dominadas por trabalho intenso (Seiler, 2010). Uma carga elevada feita quase toda a intensidade moderada não é equivalente à mesma carga com uma boa base de treino fácil. Vê também [treino polarizado vs. limiar](/blog/treino-polarizado-vs-limiar-evidencia).

## Os limites destes números

- **São modelos, não medições fisiológicas.** O CTL não é o teu VO2max e o TSB não mede diretamente a fadiga.
- **Não veem o resto da tua vida.** Sono, trabalho, stress e doença mudam a forma como toleras a mesma carga. Lê [stress do trabalho e carga de treino](/blog/stress-trabalho-carga-treino).
- **Tratam todo o esforço da mesma forma.** Uma descida longa num trail pode ter uma carga baixa em TSS e provocar muito dano muscular.
- **A relação com as lesões é incerta.** O rácio agudo:crónico foi muito usado para prever lesões, mas Impellizzeri et al. (2020) mostraram que os estudos têm problemas conceptuais e metodológicos sérios (janelas de tempo arbitrárias, categorias arbitrárias, ausência de um modelo causal) e que não permitem ainda dizer como mexer na carga para reduzir lesões. Mais sobre isto no artigo [rácio agudo:crónico e risco de lesão](/blog/carga-treino-risco-lesao-acwr).

## Erros comuns

| Erro | Consequência | Como evitar |
|---|---|---|
| Limiares desatualizados | Carga sobre ou subestimada | Reavalia o limiar a cada 6–8 semanas ou depois de uma prova |
| Perseguir o CTL | Subidas rápidas, fadiga e risco de lesão | Progride devagar e faz semanas de alívio |
| Ignorar o que sentes | Os números parecem bem, mas estás exausto | Junta a perceção de esforço, o sono e a vontade de treinar |
| Comparar métricas entre marcas | Conclusões erradas | Usa sempre a mesma plataforma |
| Tapers bruscos | Perda de sensações de ritmo | Reduz o volume, mantém alguma intensidade |

## Protocolo prático

1. **Escolhe um método** (rTSS, hrTSS, sRPE ou a métrica do teu relógio) e mantém-no.
2. **Atualiza os limiares** regularmente.
3. **Regista tudo**, incluindo treino cruzado e força, se a plataforma o permitir.
4. **Revê a tendência semanal** do CTL e do TSB, não o número de cada dia.
5. **Cruza com sinais subjetivos**: cansaço, dores, sono e motivação.
6. **Planeia o taper** com redução de volume e manutenção da intensidade.

Bem usados, ATL, CTL e TSB ajudam-te a progredir com consistência e a chegar fresco às provas. Mal usados, transformam-se em mais um número para perseguir.

## Fontes

- TrainingPeaks — The Science of the Performance Manager: https://www.trainingpeaks.com/learn/articles/the-science-of-the-performance-manager/
- TrainingPeaks — Glossary of TrainingPeaks Metrics: https://www.trainingpeaks.com/learn/articles/glossary-of-trainingpeaks-metrics/

## Referências Científicas

1. Bosquet, L., Montpetit, J., Arvisais, D., & Mujika, I. (2007). Effects of tapering on performance: A meta-analysis. *Medicine & Science in Sports & Exercise*, 39(8), 1358–1365. https://doi.org/10.1249/mss.0b013e31806010e0
2. Foster, C., Florhaug, J. A., Franklin, J., Gottschall, L., Hrovatin, L. A., Parker, S., Doleshal, P., & Dodge, C. (2001). A new approach to monitoring exercise training. *Journal of Strength and Conditioning Research*, 15(1), 109–115.
3. Impellizzeri, F. M., McCall, A., Ward, P., Bornn, L., & Coutts, A. J. (2020). Training load and its role in injury prevention, part 2: Conceptual and methodologic pitfalls. *Journal of Athletic Training*, 55(9), 893–901. https://doi.org/10.4085/1062-6050-501-19
4. Seiler, S. (2010). What is best practice for training intensity and duration distribution in endurance athletes? *International Journal of Sports Physiology and Performance*, 5(3), 276–291. https://doi.org/10.1123/ijspp.5.3.276
