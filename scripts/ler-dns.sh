#!/usr/bin/env bash
# Lê os registos públicos do domínio num servidor de nomes. Uso: scripts/ler-dns.sh <servidor>
# Serve para comparar os da Vercel com os da Cloudflare antes de trocar.
set -u
D=performancerunning.pt; NS=${1:-ns1.vercel-dns.com}
echo "== $NS"
ler() { dig +noall +answer +time=5 "@$NS" "$1" "$2" | awk 'NF' ; }
for t in A AAAA MX TXT CAA NS; do ler $D $t; done
for n in www send resend._domainkey _dmarc _domainkey default._domainkey google._domainkey dkimprovmx1._domainkey dkimprovmx2._domainkey mail email _vercel _acme-challenge; do
  for t in CNAME A MX TXT; do ler $n.$D $t; done
done
echo "== nome inventado (há registo para todos os subdomínios?)"; ler nome-inventado-9z7.$D A
echo "== DNSSEC no .pt"; dig +short DS $D
echo "== servidores de nomes no .pt"; dig +short NS $D
