# JAIF 2026 · Central dos Jogos (site)

Front-end da **Central dos Jogos Acadêmicos do IF Baiano — JAIF 2026** (2ª edição, Campus Itapetinga).
Reúne programação das partidas, mapa dos locais, resultados, modalidades, delegações, link da
transmissão e um painel administrativo para a comissão organizadora.

**Stack:** React 18 · Vite 5 · Tailwind (classes utilitárias no CSS do projeto) · Leaflet + OpenStreetMap · lucide-react

---

## Sumário

- [Telas](#telas)
- [Requisitos](#requisitos)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Build e publicação](#build-e-publicação)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Mapa das partidas](#mapa-das-partidas)
- [Painel administrativo](#painel-administrativo)

---

## Telas

| Aba | O que mostra |
| --- | --- |
| **Início** | Destaques do evento, números da edição e faixa com o link da transmissão |
| **Programação** | Todas as partidas por dia, com horário, local e status |
| **Mapa** | Locais das partidas em um mapa interativo com as partidas de cada ponto |
| **Resultados** | Quadro de medalhas por campi e pódios por modalidade |
| **Modalidades** | As oito modalidades e as regras da edição |
| **Delegações** | Os 12 campi participantes |

O painel administrativo fica em `/admin` (login em `/login`) e consome a mesma API.

---

## Requisitos

- **Node.js 20 ou superior**
- A **API** deste evento rodando (veja o repositório do back-end)

---

## Como rodar

```bash
# 1. Instale as dependências
npm install

# 2. Configure a URL da API
Copy-Item .env.example .env      # PowerShell
cp .env.example .env            # bash

# 3. Suba o servidor de desenvolvimento em http://localhost:5173
npm run dev
```

Durante o desenvolvimento, o Vite faz proxy de `/api` para `http://localhost:3001`
(ou para o valor de `API_PROXY_TARGET`), então basta a API estar na porta padrão.

---

## Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | URL da API em produção (ex.: `https://api.seudominio.com/api`). Vazio = mesmo domínio do site |
| `API_PROXY_TARGET` | `http://localhost:3001` | Destino do proxy `/api` no servidor de desenvolvimento |

---

## Build e publicação

```bash
npm run build     # gera a pasta dist/
npm run preview   # serve o build localmente
```

O site é uma SPA estática servida em `dist/`. Duas opções de publicação:

1. **Hospedagem estática** (Vercel, Netlify, GitHub Pages): publique `dist/` e defina
   `VITE_API_BASE_URL` com a URL pública da API.
2. **Servida pela própria API**: com `NODE_ENV=production`, o back-end entrega o conteúdo de
   `../frontend/dist`, mantendo site e API no mesmo domínio (sem CORS).

---

## Estrutura do projeto

```
.
├── public/                  # imagens e marca do evento
├── src/
│   ├── components/          # seções do site, cards, mapa e painel administrativo
│   │   ├── admin/           # painéis do escritório (programação, resultados, usuários...)
│   │   └── home/            # blocos da página inicial
│   ├── data/
│   │   ├── constants.js     # modalidades, destaques, links (site oficial, transmissão)
│   │   ├── navigation.js    # abas do menu
│   │   └── venues.js        # locais e coordenadas usados pelo mapa
│   ├── lib/
│   │   ├── api.js           # cliente HTTP (base `/api`, cookies de sessão)
│   │   └── text.js          # normalização de nomes
│   ├── pages/               # Home, Login e Admin
│   ├── styles/index.css     # tema e classes utilitárias
│   ├── main.jsx
│   └── root.jsx
└── vite.config.js           # proxy /api e build
```

---

## Mapa das partidas

A aba **Mapa** usa Leaflet com blocos do OpenStreetMap e mostra um pino por local de partida.
As coordenadas ficam em `src/data/venues.js`; a quantidade de partidas de cada ponto vem da
programação carregada pela API. Ao tocar em um pino, abre-se um resumo com as partidas daquele
local e o link para abrir a rota.

---

## Painel administrativo

Depois de entrar em `/login` com uma conta cadastrada na API:

- **Visão geral** — números do evento e últimos registros de auditoria.
- **Programação** — criar, editar e excluir partidas, além de lançar placares.
- **Resultados** — montar os pódios de cada modalidade e os alunos premiados.
- **Delegações** — situação dos campi e quadro de medalhas.
- **Usuários** *(admin)* — contas do painel e perfis de acesso.

---

Instituto Federal de Educação, Ciência e Tecnologia Baiano — JAIF 2026 · Campus Itapetinga.
