> **Projeto de estudo.** No ar desde 09/11/2026, no plano gratuito do Render (conferido com `curl` em 11/12/2026: site e API responderam 200). Detalhes em [docs/AVALIACAO.md](docs/AVALIACAO.md) e próximos passos em [docs/PLANO-ESTRATEGICO.md](docs/PLANO-ESTRATEGICO.md).

<h1 align="center">
    <img alt="Aircnc" title="#Aircnc" src=".github/logo.png" width="250px" />
</h1> 

<p align="center">
  <img alt="Painel da empresa no computador: um pedido de reserva com os botões Aceitar e Rejeitar, e quatro espaços de exemplo com preço e tecnologias" src=".github/painel-computador-2026-12-26.jpg" width="620">
  <img alt="O mesmo painel no celular, a 375 px, com o pedido no topo e os espaços em uma coluna" src=".github/painel-celular-2026-12-26.jpg" width="190">
</p>

*Telas de 26/12/2026, com os dados de exemplo do `npm run demo`. Mais telas em [Layout](#-layout).*

## 🧠 O que aprendi

> Proposta de 01/11/2026, escrita a partir do código e das dependências. Ajuste com a sua experiência.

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

## Estado e próximos passos (revisto em 26/12/2026)

Projeto de estudo (N1): 9 de 10 critérios aplicáveis atendidos. Finalizado: não. O critério 9 está Parcial, com 24 alertas do Dependabot sem decisão em 26/12/2026. Em 16/11/2026, o Dependabot tinha 3 alertas no app móvel: 1 corrigido na sprint-19 e 2 aceitos na [ADR-06](docs/adr/0006-aceitar-alertas-de-desenvolvimento-do-dependabot.md), porque ficam nas ferramentas de build e de teste e não entram no app. No ar em <https://aircnc-web.onrender.com>; a `master` é protegida (PR e CI obrigatórios).

**O que foi feito**
- Segurança da versão 2.0: senha do banco fora do código, token assinado e upload limitado (#82).
- API sem alerta alto: `zod` 4 (#85). App sem alerta alto na sprint de 09/11/2026: `expo` 57.0.32, que não traz mais o `zod` 3. O alerta do Dependabot fecha quando a mudança chegar à `master`; a #90 foi fechada em 18/11/2026 (o alerta alto saiu; a migração do SDK ficou na #97).
- Fluxo principal percorrido no navegador com Playwright: a empresa cadastra o spot, recebe o pedido em tempo real e aprova (#92). Roda no CI, no job `e2e`.
- A API recusa aprovar duas reservas no mesmo spot e data, e o MongoDB tem um índice para o caso de dois cliques ao mesmo tempo (#91). O índice ganhou teste com um MongoDB em memória (#100, PR #115).
- `npm run demo` sobe a API sem MongoDB, com dados em memória e quatro espaços de exemplo, com ilustrações próprias. Para vê-los no painel, entre como `empresa@demo.test`; a senha do primeiro acesso passa a valer até a API parar.
- Na `master` desde 19/11/2026 ([PR #116](https://github.com/douglasabnovato/aircnc/pull/116), commit `87254ae`, CI [run 44527862417](https://github.com/douglasabnovato/aircnc/actions/runs/44527862417) verde): #93 desconectar o tempo real quando o token expirar; #98 axe no teste de ponta a ponta; #100 testes do repositório do MongoDB e do índice de aprovação única (PR #115).
- #88 Publicação no Render: os dois serviços ficaram no ar em 09/11/2026 pelo Blueprint (`render.yaml`). Site: <https://aircnc-web.onrender.com> · API: <https://aircnc-api-45yf.onrender.com/health>. O nome `aircnc-api.onrender.com` pertence a outra conta, por isso a API ganhou o sufixo `-45yf`. Plano gratuito: a API dorme após 15 min e as imagens enviadas no ar somem quando ela reinicia.

**O que queremos fazer**
- #97 Migrar o app para o Expo SDK 58. Em 18/11/2026 restava 1 alerta do Dependabot (`minimatch`, na [ADR-06](docs/adr/0006-aceitar-alertas-de-desenvolvimento-do-dependabot.md)); revisar nessa migração.

**Onde está a documentação**
- Estado e critérios: [docs/MVP.md](docs/MVP.md)
- Plano, pesquisa e backlog: [docs/PLANO-DE-ACAO.md](docs/PLANO-DE-ACAO.md) (seção "Ciclo de 07/11/2026")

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

#### Conhecendo a Omnistack 9.0
- [x] Aplicação que será desenvolvida
- [x] Tecnologias utilizadas
- [x] Configuração de Ambiente
- [x] Npm[6.14.6], Node[14.16.1], Yarn[1.22.10]
- [x] VSCode, Drácula Oficial, Material Icon Theme, Rocketseat Reactjs, Fira Code
- [x] Expo

#### Criando a base da aplicação
- [x] construir o back-end da sua aplicação
- [x] api rest: um backend separado do frontend 
- [x] `yarn add express` ou `npm add express` - localhost:3333 : rotas
- [x] `npm install nodemon -D` - reiniciar servidor node a cada alteração : error
- [x] `yarn dev` - rodar aplicação com o nodemon - `npm run dev`: error
- [x] mongoose : `yarn add mongoose` : editar o mongoDB 
- [x] Partner - MVC : estrutura de pastas 
- [x] Testar requisições Http: get, post, put, delete no insominia
- [x] Parâmetros - req.query: acessar query params para filtros
- [x] Parâmetros - req.params: acessar route params para edição e deleção
- [x] Parâmetros - req.body: acessar o corpo da requisição para criação e edição  
- [x] banco de dados: mongoDB atlas cloud 
- [x] Multer: armazenar arquivos: `npm install multer`

#### Construindo a interface web 
- [x] criar o projeto: `yarn create react-app frontend` 
- [x] rodar a aplicação frontend: `yarn run start`
- [x] iniciar projeto: `npm start`
- [x] Estrutura App.js e Estilização App.css
- [x] Primeira tela
- [x] Chamadas API: axios ou fetch
- [x] Fundamentos: componentização e estado
- [x] Configurar o cors no backend: `npm install cors`
- [x] comunicação com a api
- [x] salvando informações no localstorage
- [x] instalar e configurar sistema de rotas: `npm install react-router-dom`
- [x] instalar e configurar sistema de arquivo: useMemo
- [x] mudado de history.push() para navigate()

#### Desenvolvendo o app mobile  
- [x] Instalar expo: `npm install -g expo-cli` 
- [x] Criar projeto com expo: `expo init mobile --template blank` 
- [x] Navegação: `yarn add react-navigation` 
- [x] Animações Navegação: `expo install react-native-gesture-handler react-native-reanimated` 
- [x] Estilização da page Login
- [x] axios - conectar a aplicação com o api: `yarn add axios`
- [x] services/api - baseURL: 'http://192.168.0.31:3333'. Esse ip pode mudar.
- [x] configurar axios na função handleSubmit
- [x] AsyncStorage agora é `@react-native-async-storage/async-storage`

#### Funcionalidades avançadas 
- [x] Sincronizar realtime o front mobile e o front web com a lib socket.io.
- [x] socket.io no backend: `yarn add socket.io` 
- [x] socket.io no frontend: `yarn add socket.io-client` 
- [x] socket.io: comunicação ponta a ponta
- [x] socket.io: identificar qual é o usuário que está fazendo a conexão.
- [x] notificação do real time de adição de spot.
- [x] estilização da notificação
- [x] socket.io: configuração dentro do backend
- [x] socket.io: configuração dentro do frontend
- [x] socket.io: configuração dentro do mobile
- #omnistacknextlevel

#### Versão 2.0 (revisão de qualidade)
- [x] Senha do banco removida do código; configuração por `.env`
- [x] Sessão com token assinado; só o dono do spot aprova ou rejeita (antes qualquer pessoa, via GET)
- [x] Reserva e aprovação voltaram a funcionar; pedidos pendentes aparecem mesmo após recarregar
- [x] Upload só de imagens até 2 MB; tempo real autenticado (cada um recebe só os próprios avisos)
- [x] Web em Vite 8 + React 18, acessível (WCAG AA); app em Expo SDK 57 + React Navigation 7
- [x] Testes automatizados (API, tempo real e web)

Detalhes em [docs/ANALISE.md](docs/ANALISE.md), [docs/ARQUITETURA.md](docs/ARQUITETURA.md) e [docs/PLANO-DE-ACAO.md](docs/PLANO-DE-ACAO.md).

## 🚀 Como executar

Requisitos: Node 20+, uma conta gratuita no MongoDB Atlas e o app Expo Go no celular.

```bash
# API (http://localhost:3333)
cd backend && cp .env.example .env   # preencha MONGODB_URI e AUTH_SECRET
npm install && npm run dev
npm test

# Sem MongoDB: API de demonstração em memória (os dados somem ao parar)
cd backend && npm install && npm run demo

# Web (http://localhost:5173)
cd frontend && cp .env.example .env
npm install && npm run dev
npm test
npx playwright install chromium && npm run test:e2e   # fluxo principal no navegador; sobe a API de demonstração sozinho

# App (Expo Go)
cd mobile && cp .env.example .env    # EXPO_PUBLIC_API_URL = IP da sua máquina na rede
npm install && npx expo start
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
