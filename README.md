# mini-link — Web (mini-link-frontend)

> Seus links menores, suas possibilidades maiores.

Painel web do mini-link: encurtamento, gerenciamento e analytics de links.
React + Vite + TypeScript + Tailwind + shadcn/ui. A API fica em `mini-link-backend`.

## Rodando localmente

Requisitos: Node 20+ (`.nvmrc` = 22) e o backend (`mini-link-backend`) rodando em `localhost:3003`.

```bash
npm install
npm run dev        # http://localhost:5173 (proxy de /api → localhost:3003)
```

Usuários do seed do backend: `demo@mini-link.dev` / `demo1234` e `admin@mini-link.dev` / `admin123` (só dev).

## Deploy (Vercel)

Importe o repositório na Vercel (preset Vite, comandos padrão) e defina:

| Variável | Exemplo |
|---|---|
| `VITE_API_URL` | `https://mini-link-backend-az1e.onrender.com/api` |
| `VITE_SHORT_BASE_URL` | `https://mini-link-backend-az1e.onrender.com` (o domínio dos links curtos, igual ao `SHORT_BASE_URL` da API) |

Sem as duas, o build na Vercel falha de propósito (`vite.config.ts`). O `vercel.json` já faz o fallback da SPA
e manda os cabeçalhos de segurança. Depois do primeiro deploy, coloque a URL da Vercel em `FRONTEND_URL` na API.

Testes: `npm test` · Lint: `npm run lint` · Build: `npm run build`.

### Identidade visual

O azul de hyperlink (`--primary`), o violeta de link visitado (`--visited`) e o amarelo da seleção
de texto (`--selection`, só para destacar o código curto). Bricolage Grotesque nos títulos,
Instrument Sans no texto e JetBrains Mono apenas para URLs e códigos.
