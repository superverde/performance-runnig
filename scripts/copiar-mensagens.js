// Copia messages/*.json para public/messages/, de onde o LocaleProvider as lê
// no browser. Corre antes de cada build (prebuild), por isso nunca fica velho.
const fs = require('fs')
const path = require('path')
const raiz = path.join(__dirname, '..')
fs.cpSync(path.join(raiz, 'messages'), path.join(raiz, 'public', 'messages'), { recursive: true })
