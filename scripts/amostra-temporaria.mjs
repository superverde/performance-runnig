// Temporário: lê a tradução de três partes de artigos na cópia de teste.
const S = process.argv[2]
for (const [s, p] of [['plano-maratona-sub-3h30', 5]]) {
  const a = await (await fetch(`${S}/traducao/${s}.json`)).json()
  for (const l of ['zh', 'de']) {
    const j = await (await fetch(`${S}/api/traduzir/${s}?l=${l}&p=${p}`)).json()
    console.log('@@', s, l, j.error ? `${j.error} ${String(j.detalhe).slice(0, 80)}` : `suplente=${j.porSuplente} falta=${j.porTraduzir}`)
    a.partes[p].forEach((t, i) => /4:2|a RM|1,2|perna inchada|limiar/.test(t) && console.log(`@@${l}`, j.traducoes?.[i]))
  }
}
