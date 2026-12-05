# Saga Detective Web

Front-end em Angular da **Saga Detective**, plataforma interativa de investigação de crimes.
O jogador escolhe um caso, interroga suspeitos (cada pergunta custa horas), reúne pistas e faz a acusação final.
O administrador monta os casos pelo painel admin.

Este repositório é só o front-end. A API REST está em outro repositório: **saga-detective** (Spring Boot).

## Tecnologias

- Angular 21 (componentes standalone, signals, rotas com guards)
- TypeScript, SCSS
- HttpClient com interceptor funcional (Bearer token e renovação automática)
- Node.js 20 ou superior e npm

## Como executar

1. Suba a API (veja o README do repositório `saga-detective`). Ela deve responder em `http://localhost:8080`.
2. Instale as dependências:
   ```
   npm install
   ```
3. Crie o arquivo de configuração a partir do modelo:
   ```
   copy src\app\core\config.example.ts src\app\core\config.ts
   ```
   (no Linux/macOS: `cp src/app/core/config.example.ts src/app/core/config.ts`)
4. Abra `src/app/core/config.ts` e troque `COLOQUE_O_SEGREDO_DO_CLIENTE_ANGULAR` pelo valor de
   `app.oauth.clients[0].secret` do `application.properties` da API. Esse arquivo está no `.gitignore`.
5. Rode o front:
   ```
   npm start
   ```
   e abra http://localhost:4200

A API só aceita chamadas vindas de `http://localhost:4200` (CORS). Para outra origem, ajuste `app.cors.allowed-origins` na API.

## Usuários iniciais

- **Administrador:** `admin@saga.test`, senha `SagaAdmin123`
- **Jogador:** `jogador@saga.test`, senha `senha123`

Qualquer pessoa também pode criar uma conta de jogador na tela **Cadastro**.

## Autenticação

- Login OAuth2 (grant `password`) em `POST /oauth/token`, com o cliente `angular` (Basic Auth).
- O **access token** (JWT, 15 minutos) fica só em memória e vai no header `Authorization: Bearer`.
- O **refresh token** fica num cookie `HttpOnly` enviado pelo navegador (por isso `withCredentials`).
  Quando a API responde 401, o interceptor renova o token e repete a chamada; se a renovação falhar, volta ao login.
  Ao recarregar a página, o app tenta restaurar a sessão pelo cookie.
- Rotas protegidas por guards: `authGuard` (logado) e `adminGuard` (permissão `ROLE_CADASTRAR_CASO`).
- O segredo do cliente `angular` é visível no código de qualquer SPA. É uma limitação conhecida deste modelo de login.

## Telas

- **Início**: apresentação do jogo, como funciona e casos em destaque
- **Login e Cadastro**: layout em duas colunas; o login tem botões de conta de demonstração
- **Casos**: busca, filtro por dificuldade e por tempo, ordenação; inicia ou continua uma investigação
- **Mesa de investigação**: o crime, suspeitos, interrogatório, pistas, horas restantes e acusação
- **Histórico** das investigações e **Ranking** dos detetives
- **Admin** (menu lateral): painel com números, e gerenciamento dos casos (suspeitos, armas, motivações, pistas, depoimentos e solução)

## Visual

Tema "noir": fundo carvão, textos em prata e destaque em amarelo-fita e âmbar. As cores ficam em variáveis no topo de `src/styles.scss`.
As imagens ficam em `public/img` (capas dos casos, hero, login e suspeitos). A capa de cada caso é escolhida pelo título em `src/app/shared/capas.ts`
(ou pelo campo `imagemCapa`, se o caso tiver um).

## Estrutura

```
src/app/
  core/     api.service, auth.service, auth.interceptor, guards, models, config
  pages/    telas (início, login, cadastro, casos, mesa, histórico, ranking, admin)
  shared/   navbar, rodapé, ícones, capas
public/img/ imagens do site
```

## Créditos das imagens

As ilustrações em `public/img` são de terceiros e foram usadas apenas neste trabalho acadêmico. **Preencher** com a fonte e o autor de cada uma antes de publicar o repositório.
