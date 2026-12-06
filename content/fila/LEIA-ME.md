# Fila de artigos

Artigos já escritos e verificados (regras em `scripts/auditoria/REVISAO_CIENTIFICA.md`), à espera de publicação.

- Nome do ficheiro: `NNN-<slug>.md` — `NNN` define a ordem (001 sai primeiro).
- Frontmatter completo com `date: 'PENDENTE'`; a data é posta no dia da publicação.
- A tarefa diária (`.github/workflows/daily-articles.yml`) corre `scripts/publicar-da-fila.mjs`, que publica 1 científico + 1 comercial (categoria Equipamento) por dia e move-os para `content/blog/<slug>.md`.
- Se a fila esvaziar, nesse dia não sai nenhum artigo: o gerador automático (Groq) está desligado desde 2026-12-06 e o workflow só deixa um aviso.
- Os ficheiros desta pasta não aparecem no site.
