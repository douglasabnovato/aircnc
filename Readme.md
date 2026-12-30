> **Projeto de estudo, no ar:** https://aircnc-web.onrender.com. No plano gratuito, a API dorme; o primeiro acesso pode levar cerca de 1 minuto.

<h1 align="center">
    <img alt="Aircnc" title="#Aircnc" src=".github/logo.png" width="250px" />
</h1> 

<p align="center">
  <img alt="Painel da empresa no computador: um pedido de reserva com os botões Aceitar e Rejeitar, e quatro espaços de exemplo com preço e tecnologias" src=".github/painel-computador-2026-12-26.jpg" width="620">
  <img alt="O mesmo painel no celular, a 375 px, com o pedido no topo e os espaços em uma coluna" src=".github/painel-celular-2026-12-26.jpg" width="190">
</p>

*Telas de 26/12/2026, com os dados de exemplo do `npm run demo`. Mais telas em [Layout](#-layout).*

## Estado

Critérios, testes e medições: [docs/MVP.md](docs/MVP.md). O que falta: [issues abertas](https://github.com/douglasabnovato/aircnc/issues). Ciclos anteriores: [docs/HISTORICO.md](docs/HISTORICO.md). Documentação: [arquitetura](docs/ARQUITETURA.md), [plano de ação](docs/PLANO-DE-ACAO.md) e [publicação](docs/DEPLOY.md).

Projeto de estudo (N1): 9 de 10 critérios aplicáveis atendidos. Finalizado: não. As dependências desta versão corrigem a maior parte dos alertas do Dependabot. Ficam os do `mongodb`, que pedem o Mongoose 9, e os do `node-forge`, no app.

## 🧠 O que aprendi

- Dividir um produto em API, web e app móvel que usam o mesmo contrato.
- Enviar notificações em tempo real com Socket.IO.
- Receber uploads com Multer e modelar dados com Mongoose.
- Testar a API com `node --test` e o front com Vitest.

## 💻 Projeto

O Aircnc é um projeto que visa conectar empresas que querem abrir spots e desenvolvedores que procuram um lugar para trocar ideias com devs, conhecer a empresa e trabalhar lá por um período. 

Compartilhar espaços de empresas para programadores externos conhecerem ou até mesmo, trabalharem. Promover esses espaços de forma gratuita ou alugada.

Um módulo para a empresa cadastrar seus espaços. E o outro módulo para quem está interessado em usar esse espaço.

## 🌐 Publicação

- No ar desde 09/11/2026: site em <https://aircnc-web.onrender.com> e API em <https://aircnc-api-45yf.onrender.com/health> (conferidos com `curl` em 11/12/2026, HTTP 200; a API levou cerca de 22 s para acordar). No plano gratuito, a API dorme após 15 min: o primeiro acesso pode levar cerca de um minuto. Entre 31/10 e 09/11/2026 o projeto ficou fora do ar.
- Passo a passo do deploy: [docs/DEPLOY.md](docs/DEPLOY.md). O app mobile não é publicado: roda no Expo Go apontando para a API.

App móvel: Expo 57, React Native 0.86. O CI instala, testa e empacota para Android.

- Limites do plano gratuito: a API dorme após 15 min sem acesso (cerca de 1 min para acordar) e as imagens enviadas ficam em disco temporário.

## :rocket: Tecnologias

Esse projeto foi desenvolvido com as seguintes tecnologias:

- [Node.js](https://nodejs.org/en/)
- [React](https://reactjs.org)
- [React Native](https://facebook.github.io/react-native/)
- [Expo](https://expo.io/)

## 🎨 Layout

🎨 Aircnc - Web

<p align="center" style="display: flex; align-items: flex-start; justify-content: center;">
  <img alt="Entrada no computador: a chamada para oferecer spots e os campos e-mail e senha, sobre a ilustração de um escritório" src=".github/entrada-computador-2026-12-26.jpg" width="500px">
  <img alt="Cadastro de spot no celular, a 375 px: imagem, empresa, tecnologias e valor da diária" src=".github/cadastro-celular-2026-12-26.jpg" width="190px">
</p> 

🚀 Aircnc - Ambiente em desenvolvimento

<p align="center" style="display: flex; align-items: flex-start; justify-content: center;">
  <img alt="Quatro terminais com o banco, a API e o site em desenvolvimento, em 2022" title="#Aircnc-ambiente" src="./.github/aircnc-ambiente.jpg" width="400px">
</p> 

## 🚀 Como executar

Requisitos: Node 22.13 ou mais novo dentro do 22, ou 24.3 ou mais novo, uma conta gratuita no MongoDB Atlas e o app Expo Go no celular.

```bash
# API (http://localhost:3333)
cd backend && cp .env.example .env   # preencha MONGODB_URI e AUTH_SECRET
npm ci && npm run dev
npm test

# Sem MongoDB: API de demonstração em memória (os dados somem ao parar)
cd backend && npm ci && npm run demo   # painel com exemplos: entre como empresa@demo.test; a senha do primeiro acesso vale até a API parar

# Web (http://localhost:5173)
cd frontend && cp .env.example .env
npm ci && npm run dev
npm test
npx playwright install chromium && npm run test:e2e   # fluxo principal no navegador; sobe a API de demonstração sozinho

# App (Expo Go)
cd mobile && cp .env.example .env    # EXPO_PUBLIC_API_URL = IP da sua máquina na rede
npm ci && npx expo start
```

Deploy gratuito: `render.yaml` cria a API e o web no Render; o banco fica no MongoDB Atlas M0. Passo a passo em [docs/DEPLOY.md](docs/DEPLOY.md).

## 🤔 Como contribuir

- Faça um fork desse repositório;
- Cria uma branch com a sua feature: `git checkout -b minha-feature`;
- Faça commit das suas alterações: `git commit -m 'feat: Minha nova feature'`;
- Faça push para a sua branch: `git push origin minha-feature`.

Depois que o merge da sua pull request for feito, você pode deletar a sua branch.

## :memo: Licença

Esse projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE.md) para mais detalhes.

--- 

:. Feito com ♥ by [Douglas A B Novato](https://www.linkedin.com/in/douglasabnovato/) :wave: 

Fonte do Projeto: [Diego Fernandes - Rocketseat na Semana Omnistack 9.0](https://rocketseat.com.br/week-9/aulas)
