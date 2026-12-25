---
title: "VO2max no Relógio GPS: O Quanto É Fiável?"
date: '2026-08-17'
category: "Fisiologia"
excerpt: "O VO2max do relógio é uma estimativa, não uma medição. Vê como a Garmin e a Polar o calculam, qual a margem de erro e como usar o valor no treino."
keyword: "vo2max no relógio"
keywords: ["vo2max garmin", "precisão vo2max relógio", "estimativa vo2max"]
readTime: 6
faqs:
  - q: "O VO2max do meu Garmin é igual ao de um teste de laboratório?"
    a: "Não. O relógio estima o VO2max a partir da relação entre a frequência cardíaca e a velocidade. Em média, os métodos baseados em exercício quase não têm desvio, mas num corredor concreto o erro pode chegar a vários ml/kg/min para cima ou para baixo."
  - q: "Porque é que o VO2max do relógio baixou depois de um treino no calor ou num trilho?"
    a: "Calor, desidratação, subidas, terreno técnico, vento ou um sensor de pulso mal ajustado aumentam a frequência cardíaca para a mesma velocidade, e o algoritmo interpreta isso como menor aptidão. É uma variação da estimativa, não uma perda real de forma em poucos dias."
  - q: "Vale a pena acompanhar o VO2max do relógio?"
    a: "Sim, como tendência ao longo de semanas e meses, sempre com o mesmo relógio, o mesmo sensor e corridas comparáveis. Para definir ritmos de treino, um teste de campo ou uma prova recente são referências mais fiáveis."
---

Abres a aplicação depois de uma corrida e o relógio diz que o teu VO2max subiu de 52 para 53. Boa notícia? Talvez. Antes de celebrares (ou de te preocupares quando desce), convém perceber o que está por trás desse número: o relógio **não mede** o consumo de oxigénio — **estima-o**. E a qualidade dessa estimativa depende muito do método, das condições e de ti.

## O Que É o VO2max (e Como Se Mede a Sério)

O VO2max é o consumo máximo de oxigénio que o organismo consegue atingir num esforço máximo, expresso normalmente em ml de oxigénio por kg de peso por minuto (ml/kg/min). Nos atletas treinados, é sobretudo limitado pela capacidade do sistema cardiorrespiratório de entregar oxigénio aos músculos — em particular pelo débito cardíaco máximo (Bassett & Howley, 2000).

A medição de referência faz-se em laboratório: um teste progressivo até à exaustão, em passadeira, com análise dos gases expirados (espirometria). É este o padrão contra o qual se avaliam os relógios.

## Como É Que o Relógio Estima o VO2max

Os relógios de consumo usam dois tipos de abordagem.

### Estimativas baseadas em exercício (ex.: Garmin)

Nos relógios Garmin, a estimativa é fornecida pela Firstbeat Analytics e baseia-se na relação entre a frequência cardíaca e a velocidade durante a corrida. Segundo o manual da marca, para gerar uma estimativa de corrida o relógio precisa de:

- frequência cardíaca (sensor de pulso ou banda peitoral compatível);
- perfil de utilizador completo e frequência cardíaca máxima definida;
- uma corrida ao ar livre, com GPS, a intensidade moderada ou elevada (pelo menos 70% da FCmáx);
- pelo menos 10 minutos de corrida.

A própria Garmin avisa que a estimativa pode parecer pouco precisa no início e que o relógio precisa de algumas corridas para «aprender» o teu desempenho. Permite também excluir atividades de trail e ultra do cálculo.

A lógica é simples: se, para a mesma frequência cardíaca, corres mais depressa, o algoritmo assume que a tua capacidade aeróbia aumentou.

### Estimativas em repouso (ex.: Polar Fitness Test)

O Fitness Test da Polar é feito **deitado e em repouso**. O resultado (OwnIndex, comparável ao VO2max) é calculado a partir da frequência cardíaca de repouso, da variabilidade da frequência cardíaca, da idade, do sexo, da altura, do peso e do historial de treino que indicaste nas definições. A Polar recomenda repetir o teste sempre no mesmo local, à mesma hora, sem refeições pesadas, álcool ou esforço intenso nas horas anteriores.

Como não há qualquer esforço, este método depende muito dos dados que introduzes — em especial o nível de atividade declarado.

## O Que Diz a Ciência Sobre a Fiabilidade

A melhor síntese disponível é a revisão sistemática com meta-análise da rede INTERLIVE (Molina-García et al., 2022), que reuniu 14 estudos de validação (403 participantes, maioritariamente adultos jovens e saudáveis):

| Método | Desvio médio face ao laboratório | Limites de concordância (95%) |
|--------|----------------------------------|-------------------------------|
| Em repouso | sobrestima cerca de +2,2 ml/kg/min | aprox. −13 a +17 ml/kg/min |
| Em exercício | praticamente nulo (cerca de −0,1 ml/kg/min) | aprox. −10 a +10 ml/kg/min |

O que isto quer dizer na prática:

- **Em média**, os métodos baseados em exercício acertam bem. Para estudar grupos grandes de pessoas, são razoáveis.
- **Individualmente**, o erro pode ser grande. Limites de ±10 ml/kg/min significam que um corredor com 50 ml/kg/min em laboratório pode ver no relógio valores bem diferentes.
- Os autores concluem que os métodos em exercício são mais precisos, mas que ambos precisam de melhorar antes de servirem para fins desportivos ou clínicos a nível individual.

Um exemplo concreto: Passler et al. (2019) compararam, em 24 adultos saudáveis, a espirometria com dois relógios desportivos. O Garmin Forerunner 920XT teve um erro percentual absoluto médio de 7,3%, mas subestimou o VO2max de forma significativa (cerca de −2,1 ml/kg/min); o Polar V800 teve um erro médio de 13,2%. Os autores concluíram que nenhum dos aparelhos era suficientemente preciso para uso desportivo ou clínico. São modelos antigos e os algoritmos evoluíram, mas faltam estudos independentes sobre muitos modelos atuais — e a revisão de 2022 não encontrou, por exemplo, nenhuma validação científica do VO2max do Apple Watch nos estudos incluídos.

## O Que Faz a Estimativa Oscilar

Se a estimativa depende da relação frequência cardíaca–velocidade, tudo o que altere essa relação sem mudar a tua aptidão real vai mexer no número:

- **Calor e humidade** — a frequência cardíaca sobe para o mesmo ritmo (ver [deriva cardíaca](/blog/deriva-cardiaca-cardiac-drift-corrida-longa)).
- **Desidratação, cansaço acumulado, doença ou cafeína.**
- **Subidas, vento, terreno técnico** — o ritmo baixa sem que a frequência cardíaca baixe.
- **Sensor de pulso mal ajustado** — leituras erradas, sobretudo em intervalos e no frio. Uma [banda peitoral](/blog/melhores-bandas-peitorais-frequencia-cardiaca) reduz este problema.
- **FCmáx mal definida no perfil** — afeta a forma como o algoritmo interpreta a intensidade (ver [como calcular a frequência cardíaca máxima](/blog/frequencia-cardiaca-maxima-calcular)).
- **GPS impreciso** — em cidade, florestas densas ou vales, o ritmo registado pode estar errado.

## Como Usar o VO2max do Relógio de Forma Inteligente

1. **Olha para a tendência, não para o valor do dia.** Uma variação de 1 ponto de uma semana para a outra está dentro do «ruído» da estimativa.
2. **Mantém as condições comparáveis.** Mesmo relógio, mesmo sensor, perfil atualizado, corridas em plano e em condições semelhantes.
3. **Não compares o teu número com o de outra pessoa** (ou com outra marca). Algoritmos diferentes dão valores diferentes.
4. **Não uses o VO2max do relógio para definir ritmos de treino.** Um [teste de campo](/blog/teste-vo2max-campo-protocolos) ou o resultado de uma prova recente dão referências mais diretas.
5. **Lembra-te que o VO2max não é tudo.** O rendimento em fundo depende também do limiar e da economia de corrida (ver [os três pilares da performance](/blog/tres-pilares-performance-vo2max-limiar-economia)). Dois corredores com o mesmo VO2max podem ter marcas muito diferentes na maratona.

Se queres melhorar o valor real — e não apenas o número do ecrã — vê o nosso guia sobre [como melhorar o VO2max com evidência científica](/blog/como-melhorar-o-vo2max-protocolos-com-evidencia-cientifica).

## Conclusão

O VO2max do relógio é uma ferramenta útil para acompanhar a evolução ao longo de meses, desde que saibas o que ele é: uma estimativa com uma margem de erro individual considerável. Os métodos baseados em corrida (como o da Garmin) acertam, em média, melhor do que os de repouso, mas nenhum substitui um teste com análise de gases. Usa-o como indicador de tendência, mantém as condições estáveis e não deixes que uma descida pontual depois de uma corrida no calor te faça duvidar do teu treino.

## Fontes

- Garmin — Manual do Forerunner 255, «About VO2 Max. Estimates»: https://www8.garmin.com/manuals/webhelp/GUID-676967A0-1B23-4384-9BC9-76F3D643F1C8/EN-US/GUID-3E971364-A756-4057-B22D-C41250B2A82B.html
- Polar — Manual do Polar Unite, «Fitness Test with wrist-based heart rate»: https://support.polar.com/e_manuals/unite/polar-unite-user-manual-english/fitness-test.htm

## Referências Científicas

1. Molina-García, P., Notbohm, H. L., Schumann, M., et al. (2022). Validity of estimating the maximal oxygen consumption by consumer wearables: a systematic review with meta-analysis and expert statement of the INTERLIVE Network. *Sports Medicine*, 52(7), 1577–1597. https://doi.org/10.1007/s40279-021-01639-y
2. Passler, S., Bohrer, J., Blöchinger, L., & Senner, V. (2019). Validity of wrist-worn activity trackers for estimating VO2max and energy expenditure. *International Journal of Environmental Research and Public Health*, 16(17), 3037. https://doi.org/10.3390/ijerph16173037
3. Bassett, D. R., & Howley, E. T. (2000). Limiting factors for maximum oxygen uptake and determinants of endurance performance. *Medicine & Science in Sports & Exercise*, 32(1), 70–84. https://doi.org/10.1097/00005768-200001000-00012
