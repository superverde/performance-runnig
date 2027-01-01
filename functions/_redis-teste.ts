/**
 * Redis de faz de conta para a cópia de teste: guarda tudo em memória e
 * esquece quando a Cloudflare recicla a função. Só tem os comandos que as
 * funções em functions/ usam; nunca toca nos dados reais.
 */
const valores = new Map<string, unknown>()
const conjuntos = new Map<string, Set<string>>()
const listas = new Map<string, string[]>()
const tabelas = new Map<string, Record<string, number>>()

export const redisDeTeste = {
  async get<T>(chave: string): Promise<T | null> {
    return (valores.get(chave) as T | undefined) ?? null
  },
  async set(chave: string, valor: unknown): Promise<'OK'> {
    valores.set(chave, valor)
    return 'OK'
  },
  async incr(chave: string): Promise<number> {
    const n = Number(valores.get(chave) ?? 0) + 1
    valores.set(chave, n)
    return n
  },
  async scard(chave: string): Promise<number> {
    return conjuntos.get(chave)?.size ?? 0
  },
  async sismember(chave: string, membro: string): Promise<number> {
    return conjuntos.get(chave)?.has(membro) ? 1 : 0
  },
  async sadd(chave: string, membro: string): Promise<number> {
    const c = conjuntos.get(chave) ?? new Set<string>()
    const novo = c.has(membro) ? 0 : 1
    conjuntos.set(chave, c.add(membro))
    return novo
  },
  async srem(chave: string, membro: string): Promise<number> {
    return conjuntos.get(chave)?.delete(membro) ? 1 : 0
  },
  async lpush(chave: string, valor: string): Promise<number> {
    const l = [valor, ...(listas.get(chave) ?? [])]
    listas.set(chave, l)
    return l.length
  },
  async lrange(chave: string, de: number, ate: number): Promise<string[]> {
    return (listas.get(chave) ?? []).slice(de, ate + 1)
  },
  async hincrby(chave: string, campo: string, n: number): Promise<number> {
    const t = tabelas.get(chave) ?? {}
    t[campo] = (t[campo] ?? 0) + n
    tabelas.set(chave, t)
    return t[campo]
  },
  async hgetall<T>(chave: string): Promise<T | null> {
    return (tabelas.get(chave) as T | undefined) ?? null
  },
}
