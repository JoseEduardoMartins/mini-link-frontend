# Urlix — Web (mini-link-frontend)

> Seus links menores, suas possibilidades maiores.

Painel web do Urlix: encurtamento, gerenciamento e analytics de links.
React + Vite + TypeScript + Tailwind + shadcn/ui. A API fica em `mini-link-backend`.

## Rodando localmente

Requisitos: Node 20+ (`.nvmrc` = 22) e o backend (`mini-link-backend`) rodando em `localhost:3003`.

```bash
npm install
npm run dev        # http://localhost:5173 (proxy de /api → localhost:3003)
```

Usuários do seed do backend: `demo@urlix.dev` / `demo1234` e `admin@urlix.dev` / `admin123` (só dev).

Produção: defina `VITE_API_URL` (ex.: `https://api.urlix.app/api`). O `vercel.json` já faz o
fallback da SPA.

Testes: `npm test` · Lint: `npm run lint` · Build: `npm run build`.

### Identidade visual

O azul de hyperlink (`--primary`), o violeta de link visitado (`--visited`) e o amarelo da seleção
de texto (`--selection`, só para destacar o código curto). Bricolage Grotesque nos títulos,
Instrument Sans no texto e JetBrains Mono apenas para URLs e códigos.
