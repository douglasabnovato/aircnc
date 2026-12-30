# Histórico do README

Trechos que saíram do README em 25/12/2026, sem mudança no texto. O estado atual está no README e no [MVP.md](MVP.md).

## Estado e próximos passos (revisto em 11/12/2026)

Projeto de estudo (N1): 9 de 10 critérios aplicáveis atendidos. Finalizado: não. Em 21/12/2026, o critério 9 voltou a Parcial: 24 alertas abertos do Dependabot sem decisão (20 de produção e 4 de desenvolvimento; 2 críticos). Em 16/11/2026, o Dependabot tinha 3 alertas no app móvel: 1 corrigido na sprint-19, na `master` desde 19/11/2026, e 2 registrados na [ADR-06](adr/0006-aceitar-alertas-de-desenvolvimento-do-dependabot.md), porque ficam nas ferramentas de build e de teste e não entram no app. No ar em <https://aircnc-web.onrender.com>; a `master` é protegida (PR e CI obrigatórios).

**O que foi feito**
- Segurança da versão 2.0: senha do banco fora do código, token assinado e upload limitado (#82).
- API sem alerta alto: `zod` 4 (#85). App sem alerta alto na sprint de 09/11/2026: `expo` 57.0.32, que não traz mais o `zod` 3. O alerta do Dependabot fecha quando a mudança chegar à `master`; a #90 foi fechada em 18/11/2026 (o alerta alto saiu; a migração do SDK ficou na #97).
- Fluxo principal percorrido no navegador com Playwright: a empresa cadastra o spot, recebe o pedido em tempo real e aprova (#92). Roda no CI, no job `e2e`.
- A API recusa aprovar duas reservas no mesmo spot e data, e o MongoDB tem um índice para o caso de dois cliques ao mesmo tempo (#91). O índice ganhou teste com um MongoDB em memória (#100, PR #115).
- `npm run demo` sobe a API sem MongoDB, com dados em memória.
- Na `master` desde 19/11/2026 ([PR #116](https://github.com/douglasabnovato/aircnc/pull/116), commit `87254ae`, CI [run 44527862417](https://github.com/douglasabnovato/aircnc/actions/runs/44527862417) verde): #93 desconectar o tempo real quando o token expirar; #98 axe no teste de ponta a ponta; #100 testes do repositório do MongoDB e do índice de aprovação única (PR #115).
- #88 Publicação no Render: os dois serviços ficaram no ar em 09/11/2026 pelo Blueprint (`render.yaml`). Site: <https://aircnc-web.onrender.com> · API: <https://aircnc-api-45yf.onrender.com/health>. O nome `aircnc-api.onrender.com` pertence a outra conta, por isso a API ganhou o sufixo `-45yf`. Plano gratuito: a API dorme após 15 min e as imagens enviadas no ar somem quando ela reinicia.

**O que queremos fazer**
- #97 Migrar o app para o Expo SDK 58. Em 18/11/2026 restava 1 alerta do Dependabot (`minimatch`, na [ADR-06](adr/0006-aceitar-alertas-de-desenvolvimento-do-dependabot.md)); revisar nessa migração.

**Onde está a documentação**
- Estado e critérios: [docs/MVP.md](MVP.md)
- Plano, pesquisa e backlog: [docs/PLANO-DE-ACAO.md](PLANO-DE-ACAO.md) (seção "Ciclo de 07/11/2026")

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
- [x] 17 testes automatizados (API, tempo real e web)

Detalhes em [docs/ANALISE.md](ANALISE.md), [docs/ARQUITETURA.md](ARQUITETURA.md) e [docs/PLANO-DE-ACAO.md](PLANO-DE-ACAO.md).
