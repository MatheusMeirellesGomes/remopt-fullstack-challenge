# 🍃 Quitanda: mercado online (teste técnico REMOPT 2027)

Mercado online full-stack feito para o teste técnico de estágio em desenvolvimento web da REMOPT.
A pessoa vê os produtos, monta o carrinho, finaliza a compra e consulta o histórico. A compra é
registrada no PostgreSQL dentro de uma **transação** (tudo ou nada) e o estoque diminui sem nunca
ficar negativo, mesmo com compras simultâneas.

| | Endereço |
|---|---|
| **Tela (Next.js)** | http://localhost:3000 |
| **API (Express)** | http://localhost:3001/api |
| Healthcheck da API | http://localhost:3001/api/health |

---

## Sumário

1. [Como rodar](#como-rodar)
2. [Como rodar os testes](#como-rodar-os-testes)
3. [Funcionalidades](#funcionalidades)
4. [Tecnologias](#tecnologias)
5. [Arquitetura](#arquitetura)
6. [Estrutura de pastas](#estrutura-de-pastas)
7. [Banco de dados](#banco-de-dados)
8. [Rotas da API](#rotas-da-api)
9. [Decisões técnicas e por quê](#decisões-técnicas-e-por-quê)
10. [O que ficou faltando / o que eu faria com mais tempo](#o-que-ficou-faltando--o-que-eu-faria-com-mais-tempo)
11. [Uso de inteligência artificial](#uso-de-inteligência-artificial)

---

## Como rodar

Pré-requisito: **somente Docker** (com Docker Compose). Não é preciso instalar Node, rodar
`npm install` nem criar o banco.

```bash
git clone https://github.com/MatheusMeirellesGomes/remopt-fullstack-challenge.git
cd remopt-fullstack-challenge
docker compose up --build
```

Quando aparecer `[api] rodando em http://localhost:3001/api` e o frontend subir, abra
**http://localhost:3000**.

O que acontece na subida:

1. `db` (PostgreSQL 16) sobe e o healthcheck espera ele aceitar conexões. Na primeira vez também é
   criado o banco `mercado_test`, usado só pelos testes.
2. `backend` espera o banco ficar saudável, **roda as migrations** (cria as tabelas) e os
   **seeders** (29 produtos de exemplo, com estoques diferentes e um esgotado) e sobe a API.
   Migrations e seeders ficam registrados em tabelas de controle, então reiniciar o container
   não duplica produtos nem "reseta" o estoque.
3. `frontend` espera a API ficar saudável e sobe o Next.js em modo produção.

Comandos úteis:

```bash
docker compose down        # para tudo (mantém os dados)
docker compose down -v     # para tudo e APAGA o banco (volta ao estado inicial na próxima subida)
docker compose exec db psql -U postgres mercado   # abre o psql no banco principal
```

> A porta do PostgreSQL não é publicada no computador para não conflitar com um Postgres
> instalado localmente. Use o `docker compose exec` acima para acessar o banco.

### Rodar sem Docker (opcional, para desenvolvimento)

Com Node 20+ e um PostgreSQL local:

```bash
cd backend && npm install
DB_HOST=localhost DB_USER=postgres DB_PASSWORD=postgres DB_NAME=mercado npm run dev
# em outro terminal
cd frontend && npm install && npm run dev
```

---

## Como rodar os testes

**Via Docker (recomendado):**

```bash
# Backend: sobe o banco se precisar e roda os testes no banco mercado_test
docker compose --profile test run --rm backend-tests

# Frontend
docker compose --profile test run --rm frontend-tests
```

**Sem Docker:** `cd backend && npm test` (precisa de um PostgreSQL com o banco `mercado_test`) e
`cd frontend && npm test`.

### Teste ponta a ponta (Chromium)

Em uma instância de demonstração com o catálogo inicial, suba o Compose e rode os comandos abaixo.
O teste cria um pedido real e baixa o estoque. Use um banco descartável.

```bash
cd frontend
npm ci
npx playwright install chromium
npm run test:e2e
```

O cenário monta uma cesta de jantar, simula aumento de preço, confirma que a primeira tentativa
preserva o estoque e finaliza após revisar o novo total. Ele verifica também o histórico.
Use `E2E_WEB_URL` e `E2E_API_URL` para apontar para portas alternativas.

### O que os testes cobrem

**Backend: 47 testes** (Vitest + Supertest, contra um PostgreSQL de verdade, não mock)

| Cenário | Arquivo |
|---|---|
| ✅ Compra com sucesso diminui o estoque, grava compra e itens com preço unitário | `tests/orders.test.ts` |
| ✅ Compra recusada por falta de estoque (409) **não altera nada no banco**, nem o item que tinha estoque | `tests/orders.test.ts` |
| ✅ Dados inválidos (400): carrinho vazio, sem `items`, quantidade 0, negativa, decimal, texto, `productId` inválido, JSON quebrado | `tests/orders.test.ts` |
| ✅ Produto inexistente (404) sem alterar nada | `tests/orders.test.ts` |
| ✅ **Concorrência:** 10 compras simultâneas de um produto com 5 unidades → exatamente 5 aceitas, 5 recusadas, estoque 0 | `tests/orders.test.ts` |
| ✅ Concorrência cruzada (A+B e B+A ao mesmo tempo) sem deadlock | `tests/orders.test.ts` |
| ✅ **Rollback:** falha simulada no meio da transação não deixa compra nem baixa de estoque | `tests/orders.test.ts` |
| ✅ CHECK do banco impede estoque negativo mesmo fora do service | `tests/orders.test.ts` |
| ✅ Preço vem do banco (preço enviado pelo frontend é ignorado) e o histórico guarda o preço da época | `tests/orders.test.ts` |
| ✅ Precisão: 0,10 + 0,20 = 0,30 e 3 × 0,10 = 0,30 | `tests/orders.test.ts`, `tests/money.test.ts` |
| ✅ Produtos: listagem, busca, categorias, paginação, cadastro, edição, classificação e opções de cesta, validações, nome repetido (409) | `tests/products.test.ts` |

**Frontend: 35 testes** (Vitest + Testing Library)

| Cenário | Arquivo |
|---|---|
| Carrinho: adicionar, somar, limitar ao estoque, mínimo 1, remover, esvaziar, total em centavos, sincronizar com o estoque do backend | `src/__tests__/cartSlice.test.ts` |
| Persistência no `localStorage` e proteção contra dados corrompidos | `src/__tests__/cartStorage.test.ts` |
| Conversão e formatação de dinheiro (`"12,90"` → `1290`) | `src/__tests__/money.test.ts` |
| `ProductCard`: "Esgotado" desabilitado, escolher quantidade, limite do estoque | `src/__tests__/ProductCard.test.tsx` |
| `CartItemRow`: subtotal, alterar quantidade, remover | `src/__tests__/CartItemRow.test.tsx` |
| Recompra: saldo disponível, preço atualizado, produto indisponível e confirmação | `src/__tests__/ReorderDialog.test.tsx` |
| Cestas: seleção da opção mais barata, teto exato e distinção entre estoque e orçamento | `src/__tests__/mealBasket.test.ts` |

---

## Funcionalidades

**Obrigatórias (todas implementadas)**

- Lista de produtos com nome, preço e quantidade disponível; produto sem estoque aparece como
  **"Esgotado"** e o botão fica desabilitado.
- Carrinho: adicionar escolhendo a quantidade, alterar quantidade, remover, subtotal por item e
  total; a quantidade nunca passa do estoque.
- Finalizar compra: o backend confere existência e estoque, registra data, total e itens (com
  preço unitário do momento), baixa o estoque, tudo em uma transação. Se faltar estoque, nada é
  gravado e a tela mostra qual produto faltou. Se o total mudar, o carrinho exibe os preços
  atualizados e pede uma nova confirmação.
- Após a compra: carrinho esvaziado, diálogo de confirmação e estoque do catálogo atualizado.
- Histórico de compras com data, total e itens.

**Extras opcionais (todos implementados)**

- 🔎 Busca de produtos por nome (sem diferenciar maiúsculas, com *debounce*).
- 🗂️ Filtro por categoria combinado com a busca por nome e a paginação do catálogo.
- 📄 Paginação no catálogo e no painel admin.
- 🛠️ Painel administrativo (`/admin`) para cadastrar e editar produtos.
- 🧠 Redux Toolkit (carrinho, notificações e RTK Query para a API).
- 💾 Carrinho mantido depois de recarregar a página (`localStorage`).
- 🧪 Testes no frontend.

**Comprar novamente:** em **Minhas compras**, abra um pedido e clique em **Comprar novamente**.
A revisão mostra os preços atuais, destaca mudanças em relação ao pedido original e informa quantas
unidades podem entrar no carrinho, considerando estoque e itens já adicionados. Produtos esgotados
ficam fora. **Adicionar disponíveis** leva ao carrinho, onde a compra ainda precisa ser confirmada.
O backend revalida todos os itens na finalização.

**Monte sua cesta:** no catálogo, abra **Monte sua cesta** (`/cestas`), selecione café da manhã,
almoço ou jantar e informe quanto quer gastar. A sugestão prioriza cobrir o maior número de
grupos da refeição com uma unidade comercial por grupo, usando a opção disponível de menor preço.
O cálculo é em centavos e o limite vale para os itens da cesta. A tela mostra o total, o saldo e
os grupos que ficaram de fora por estoque ou orçamento. Itens que já estão no carrinho reduzem
o saldo de estoque. A cesta pode ser adicionada ao carrinho para edição e confirmação.

- **Café da manhã:** pão, laticínio e fruta.
- **Almoço:** carne, base da refeição, feijão e verdura ou legume.
- **Jantar:** carne, acompanhamento (como batata frita) e verdura ou legume.

Para a demo, experimente **Jantar** com **R$ 40,00**. Com o catálogo inicial, a cesta tem bisteca,
batata frita e alface por **R$ 29,29**. O checkout continua conferindo os preços e o estoque no
servidor. O painel administrativo permite classificar qualquer produto em **Grupo nas cestas**.

**Experiência de uso:** layout responsivo com banner compacto no celular e ilustrações locais nos 29
produtos de exemplo. Em caso de conflito de estoque, a tela informa qual produto faltou e ajusta o
carrinho. Em caso de falha de conexão, ela orienta a consultar o histórico caso o erro persista.

A interface usa *skeletons* de carregamento, notificações de sucesso e erro, indicador de estoque por cor (verde / "últimas unidades" /
esgotado), estados vazios, foco em acessibilidade (rótulos `aria`, navegação por teclado,
contraste, `lang="pt-BR"`).

O catálogo de exemplo inclui frango, alcatra, bisteca, patinho moído, batata frita congelada, feijão,
macarrão, ovos e outros alimentos. A expansão roda automaticamente também em bancos já existentes,
com o estoque e os pedidos anteriores preservados.

---

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Backend | Node.js 22, TypeScript, Express 5 |
| Banco | PostgreSQL 16, Sequelize 6, Umzug (migrations/seeders) |
| Validação | Zod |
| Frontend | Next.js 15 (App Router), React 19, TypeScript |
| Interface | MUI (Material UI) 7 |
| Estado | Redux Toolkit 2 + RTK Query |
| Testes | Vitest, Supertest, Testing Library |
| Ambiente | Docker e Docker Compose |

---

## Arquitetura

```
 Navegador (http://localhost:3000)
   │  Next.js + MUI + Redux Toolkit
   │  fetch JSON via RTK Query
   ▼
 API Express (http://localhost:3001/api)
   routes → controllers → services → models (Sequelize)
   │        valida com Zod   regra de negócio + transação
   ▼
 PostgreSQL (tabelas products, orders, order_items)
```

**Backend em camadas:**

- **routes**: só mapeiam método + caminho para um controller.
- **controllers**: leem `req`, validam a entrada com Zod e devolvem a resposta HTTP. Sem regra de negócio.
- **services**: regra de negócio (ex.: `orderService.createOrder`, onde fica a transação).
- **models**: classes do Sequelize que representam as tabelas.
- **middlewares/errorHandler**: um único lugar que converte erros em JSON com o status certo
  (`ZodError` → 400, `AppError` → status dele, nome repetido → 409, resto → 500).

**Caminho de uma compra, da tela ao banco:**

1. `frontend/src/app/carrinho/page.tsx`: o botão "Finalizar compra" chama `createOrder` (RTK
   Query) enviando só `{ productId, quantity }` de cada item.
2. `POST /api/orders` → `orderController.create` valida o corpo com `createOrderSchema`.
3. `orderService.createOrder` abre `sequelize.transaction(...)`:
   `SELECT ... FOR UPDATE` nos produtos → confere existência e estoque → calcula preços em
   centavos com os valores do banco → `INSERT` em `orders` e `order_items` → `UPDATE products SET stock = stock - X`.
4. Sucesso: `COMMIT` e resposta `201` com a compra. Erro: `ROLLBACK` automático e resposta `404`/`409`.
5. No frontend, a mutação invalida as tags `Product` e `Order`: o catálogo e o histórico são
   buscados de novo e o carrinho é limpo.

---

## Estrutura de pastas

```
.
├── docker-compose.yml           # db + backend + frontend (+ serviços de teste no profile "test")
├── docker/postgres/init-test-db.sql
├── backend/
│   ├── Dockerfile               # multi-stage: deps → test → build → runtime
│   ├── src/
│   │   ├── server.ts            # espera o banco, roda migrations/seeders e sobe a API
│   │   ├── app.ts               # cria o app Express (usado também pelos testes)
│   │   ├── config/              # env.ts e conexão Sequelize
│   │   ├── database/
│   │   │   ├── migrator.ts      # Umzug: migrations e seeders
│   │   │   ├── migrations/      # criação das tabelas e constraints
│   │   │   └── seeders/         # 29 produtos de exemplo
│   │   ├── models/              # Product, Order, OrderItem e relacionamentos
│   │   ├── routes/              # /products, /orders, /health
│   │   ├── controllers/
│   │   ├── services/            # regras de negócio (checkout transacional)
│   │   ├── validations/         # schemas Zod
│   │   ├── middlewares/         # tratamento de erros
│   │   └── utils/               # AppError, dinheiro em centavos
│   └── tests/                   # testes de integração com banco real
└── frontend/
    ├── Dockerfile               # multi-stage: deps → test → build → runtime (standalone)
    └── src/
        ├── app/                 # páginas: / (catálogo), /carrinho, /pedidos, /admin
        ├── components/          # ProductCard, CartItemRow, OrderCard, ProductFormDialog...
        ├── store/               # Redux: cartSlice, notificationSlice, persistência
        ├── services/api.ts      # RTK Query: endpoints da API
        ├── theme/               # tema MUI (identidade visual)
        ├── types/               # tipos TypeScript compartilhados
        ├── utils/               # dinheiro, datas, categorias
        ├── hooks/               # useDebounce
        └── __tests__/           # testes do frontend
```

---

## Banco de dados

```
┌──────────────────────────┐        ┌───────────────────────────┐        ┌────────────────────────┐
│ products                 │        │ order_items               │        │ orders                 │
├──────────────────────────┤        ├───────────────────────────┤        ├────────────────────────┤
│ id            PK serial  │◄──┐    │ id               PK       │    ┌──►│ id          PK serial  │
│ name          UNIQUE     │   └────│ product_id       FK       │    │   │ total_cents  INT ≥ 0   │
│ description              │        │ order_id         FK ──────┼────┘   │ created_at             │
│ category                 │        │ product_name              │        │ updated_at             │
│ price_cents   INT ≥ 0    │        │ quantity         INT > 0  │        └────────────────────────┘
│ stock         INT ≥ 0    │        │ unit_price_cents INT ≥ 0  │
│ created_at / updated_at  │        │ subtotal_cents   INT ≥ 0  │
└──────────────────────────┘        │ created_at / updated_at   │
                                    └───────────────────────────┘
```

- `orders 1 ── N order_items` (`ON DELETE CASCADE`): uma compra tem vários itens.
- `products 1 ── N order_items` (`ON DELETE RESTRICT`): não dá para apagar um produto que está no histórico.
- **CHECK constraints** no próprio banco: `stock >= 0`, `price_cents >= 0`, `quantity > 0`,
  `total_cents >= 0`. Mesmo que o código tivesse um bug, o PostgreSQL recusaria estoque negativo.
- `order_items` guarda `unit_price_cents` e `product_name` da época da compra: se o admin mudar o
  preço ou o nome depois, o histórico continua correto.
- Índices em `order_items.order_id` e `order_items.product_id`.

---

## Rotas da API

Base: `http://localhost:3001/api`. Todas recebem e devolvem JSON. Valores em dinheiro são
**inteiros em centavos** (`1290` = R$ 12,90).

**Formato de erro (sempre o mesmo):**

```json
{ "error": { "code": "INSUFFICIENT_STOCK", "message": "Mensagem legível", "details": { } } }
```

| Método | Caminho | Recebe | Devolve |
|---|---|---|---|
| GET | `/health` | nada | `200 { "status": "ok" }` |
| GET | `/products` | query `search?`, `category?` (nome exato), `page?` (≥1, padrão 1), `limit?` (1–50, padrão 12) | `200 { data: Product[], pagination }` · `400` |
| GET | `/products/categories` | nada | `200 string[]` · categorias distintas em ordem alfabética |
| GET | `/products/meal-options` | nada | `200 Product[]` · produtos classificados para cestas, incluindo esgotados |
| GET | `/products/:id` | id na URL | `200 Product` · `400` · `404` |
| POST | `/products` | `{ name, category?, description?, mealGroup?, priceCents, stock }` | `201 Product` · `400` · `409` (nome repetido) |
| PUT | `/products/:id` | qualquer subconjunto dos campos acima | `200 Product` · `400` · `404` · `409` |
| POST | `/orders` | `{ items: [{ productId, quantity }], expectedTotalCents? }` | `201 Order` · `400` · `404` · `409` · `422` |
| GET | `/orders` | nada | `200 Order[]` (mais recente primeiro, com itens) |
| GET | `/orders/:id` | id na URL | `200 Order` · `400` · `404` |

### Exemplos

**Listar com busca, categoria e paginação**

```http
GET /api/products?search=caf&category=Mercearia&page=1&limit=2
```

```json
{
  "data": [
    {
      "id": 1,
      "name": "Café torrado 500g",
      "description": "Café especial torrado e moído, notas de chocolate.",
      "category": "Mercearia",
      "priceCents": 1890,
      "stock": 25,
      "createdAt": "2026-12-07T21:30:11.520Z",
      "updatedAt": "2026-12-07T21:30:11.520Z"
    }
  ],
  "pagination": { "page": 1, "limit": 2, "total": 1, "totalPages": 1 }
}
```

**Finalizar compra (sucesso, 201)**

```http
POST /api/orders
Content-Type: application/json

{ "items": [ { "productId": 12, "quantity": 1 }, { "productId": 13, "quantity": 1 } ] }
```

```json
{
  "id": 1,
  "totalCents": 30,
  "createdAt": "2026-12-07T21:30:16.009Z",
  "updatedAt": "2026-12-07T21:30:16.009Z",
  "items": [
    { "id": 1, "orderId": 1, "productId": 12, "productName": "Bala de hortelã", "quantity": 1, "unitPriceCents": 10, "subtotalCents": 10 },
    { "id": 2, "orderId": 1, "productId": 13, "productName": "Chiclete de menta", "quantity": 1, "unitPriceCents": 20, "subtotalCents": 20 }
  ]
}
```

**Estoque insuficiente (409): nada é gravado**

```json
{
  "error": {
    "code": "INSUFFICIENT_STOCK",
    "message": "Estoque insuficiente para \"Suco de laranja 1L\" (pedido: 1, disponível: 0).",
    "details": { "products": [ { "productId": 9, "name": "Suco de laranja 1L", "requested": 1, "available": 0 } ] }
  }
}
```

**Dados inválidos (400)**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "O carrinho está vazio. Adicione pelo menos um produto.",
    "details": [ { "field": "items", "message": "O carrinho está vazio. Adicione pelo menos um produto." } ]
  }
}
```

**Produto inexistente (404)**

```json
{ "error": { "code": "PRODUCT_NOT_FOUND", "message": "Produto não encontrado (id: 999).", "details": { "productIds": [999] } } }
```

**Códigos de status usados**

| Status | Quando |
|---|---|
| 200 / 201 | sucesso / criado |
| 400 | entrada inválida (Zod) ou JSON mal formatado |
| 404 | produto, compra ou rota inexistente |
| 409 | estoque insuficiente ou nome de produto repetido |
| 422 | total da compra acima do limite de uma coluna `INTEGER` |
| 500 | erro inesperado (a transação é desfeita) |

---

## Decisões técnicas e por quê

**1. Dinheiro em centavos inteiros (`INTEGER`).** Em JavaScript `0.1 + 0.2 = 0.30000000000000004`.
Guardando e calculando tudo em centavos (`10 + 20 = 30`) não existe erro de arredondamento. A
conversão para "R$ 0,30" só acontece na tela (`Intl.NumberFormat`). No admin, o texto `"12,90"` é
convertido para `1290` com operações de texto e inteiros, sem multiplicar *float* por 100.
*Alternativa considerada:* `DECIMAL(10,2)`. Também é exato no banco, mas o driver `pg` devolve
como *string* e as contas no JS precisariam de uma biblioteca decimal. Centavos são mais simples
de explicar e testar.

**2. Transação + `SELECT ... FOR UPDATE` para a regra "tudo ou nada" e a concorrência.** Toda a
compra roda dentro de `sequelize.transaction(async (t) => { ... })`. Se qualquer passo lança erro,
o Sequelize faz `ROLLBACK` e nada fica gravado. As linhas dos produtos são travadas com
`lock: transaction.LOCK.UPDATE`: se duas compras do mesmo produto chegam juntas, a segunda espera a
primeira terminar e então lê o estoque já atualizado. Assim nunca se vende a mesma unidade duas
vezes. Os ids são travados **em ordem crescente** para evitar *deadlock* entre compras com os
mesmos produtos em ordens diferentes.
*Alternativas:* `UPDATE ... SET stock = stock - X WHERE stock >= X` (atômico, mas exige checar
linha a linha quantas foram afetadas e dificulta dizer qual produto faltou) ou isolamento
`SERIALIZABLE` (exige repetir a transação quando há conflito). O `FOR UPDATE` é o mais direto de
explicar e testar.

**3. Defesa em profundidade.** Validação no frontend (UX) → validação Zod na API → regra no
service → `CHECK (stock >= 0)` no banco. O frontend nunca é a fonte da verdade.

**4. O preço e o total vêm do banco.** Cada item envia `productId` e `quantity`. O campo
opcional `expectedTotalCents` representa o total mostrado no carrinho. A transação compara esse
valor com o total calculado no servidor. Se forem diferentes, a API devolve `409 PRICE_CHANGED`
com os preços atualizados, sem gravar pedido ou baixar estoque. O teste que envia preços extras
nos itens verifica que o backend usa os valores do banco.

**5. Itens repetidos são somados.** `[{id:1, q:2}, {id:1, q:3}]` vira uma linha com quantidade 5,
para a checagem de estoque considerar o total.

**6. Migrations com Umzug em vez de `sync()`.** `sequelize.sync()` não versiona o esquema. O
Umzug (a mesma biblioteca usada pelo `sequelize-cli`) executa migrations e seeders em TypeScript e
registra o que já rodou, então a subida é idempotente. O servidor roda isso sozinho ao iniciar,
cumprindo o "tabelas criadas automaticamente".

**7. Testes com banco real.** Concorrência, *rollback* e constraints só são testados de verdade
com o PostgreSQL. Os testes usam um banco separado (`mercado_test`), criado automaticamente pelo
script de inicialização do container, e limpam as tabelas antes de cada teste.

**8. Redux Toolkit + RTK Query no frontend.** O `cartSlice` concentra as regras do carrinho
(limitar ao estoque, mínimo 1, totais) em funções puras fáceis de testar. O RTK Query cuida de
loading, erro e cache das chamadas e, com *tags*, atualiza o estoque exibido sozinho depois da
compra.

**9. Carrinho no `localStorage`, carregado depois da montagem.** Carregar no `useEffect` (e não
na criação da store) evita diferença entre o HTML do servidor e o do navegador (erro de
hidratação do Next.js). O que vem do `localStorage` é validado antes de usar.

**10. Busca de dados no navegador (Client Components).** O navegador chama a API em
`localhost:3001`. Assim o mesmo endereço funciona dentro e fora do Docker sem precisar de dois
endereços (um interno para o servidor do Next e um externo para o navegador). Custo: sem SEO e
sem renderização no servidor dos produtos, aceitável para este desafio.

**11. Identidade visual própria.** "Quitanda" com paleta verde-floresta e laranja-açafrão, fontes
Fraunces (títulos) e Plus Jakarta Sans (texto). Os arquivos de fonte e suas licenças ficam no
repositório, dispensando o Google Fonts na compilação. Os itens de exemplo têm imagens ilustrativas
em WebP. O cartão de um novo produto usa o emoji e o gradiente da categoria.

**12. Decisões que tomei por conta própria (o PDF não especifica):**

- O painel admin **não tem login**: o PDF não pede autenticação. Há um aviso na própria tela.
- Não há exclusão de produto: produtos com compras não podem ser apagados (`RESTRICT`) e o PDF
  pede só cadastro e edição.
- O histórico mostra **todas** as compras (não há usuários/contas no escopo).
- Entrega aparece como "Grátis" apenas como texto de interface; não entra no cálculo.

---

## O que ficou faltando / o que eu faria com mais tempo

- Autenticação (usuário comum e administrador) e histórico por usuário.
- Paginação também no histórico de compras.
- Ampliar os testes ponta a ponta para recompra e administração.
- Upload de imagens pelo painel administrativo.
- Documentação interativa da API (OpenAPI/Swagger).
- Coluna `BIGINT` para totais muito altos (hoje o limite é o de `INTEGER`, cerca de R$ 21 milhões
  por compra, e a API responde `422` acima disso).
- Logs estruturados e métricas.
- Revisar os alertas do `npm audit --omit=dev` no frontend. Na verificação final, a ferramenta
  apontou Next.js e PostCSS e propôs uma atualização de versão principal do Next.js.

---

## Uso de inteligência artificial

O enunciado permite o uso de IA. Usei o **Claude (Anthropic)** como par de programação na
implementação inicial:

- **Onde ajudou:** planejamento (matriz de requisitos, modelagem do banco, estrutura de pastas),
  geração da primeira versão do código do backend, do frontend e dos testes, configuração do
  Docker e redação deste README.
- **Como conferi:**
  - Rodei os testes da versão inicial (44 no backend contra PostgreSQL real, 32 no frontend), tanto
    localmente quanto dentro do Docker.
  - Subi o projeto do zero com `docker compose down -v && docker compose up --build` e testei o
    fluxo completo no navegador: adicionar ao carrinho, recarregar a página, finalizar, ver o
    histórico, provocar o erro de estoque (comprando o último item por fora, pela API, com o item
    ainda no carrinho) e cadastrar/editar produtos no admin.
  - Chamei a API manualmente (`curl`) para conferir status HTTP e mensagens de erro.
  - Revisei o código arquivo por arquivo, com atenção especial à transação, à trava de estoque e
    ao tratamento de dinheiro, que são as partes mais críticas.
  - Os testes de concorrência e de *rollback* existem justamente para não depender de "acreditar"
    que a transação funciona.
- O código foi escrito com comentários em português explicando o "porquê" das partes importantes,
  para que eu consiga explicar e alterar qualquer trecho na entrevista.

- Na revisão, usei o **Codex** para implementar e documentar a recompra, o filtro de categoria,
  as fontes locais, o layout compacto e as mensagens de checkout. As imagens ilustrativas do
  catálogo foram geradas com IA e armazenadas localmente em WebP. A revisão foi conferida com
  Docker (45 testes do backend e 33 do frontend) e no Chromium, incluindo recompra parcial após
  mudança de preço e estoque e falha de conexão ao finalizar.

- Na expansão das cestas, usei o **Codex** para implementar a classificação dos produtos, a migração,
  o cálculo por orçamento e os testes. Também gerei as 15 novas ilustrações da mesma forma que as
  do catálogo inicial. Validei as três refeições no Chromium e o checkout de uma cesta de jantar.

- Na revisão final, usei o **Codex** para implementar a confirmação de preço atualizado e
  versionar o cenário ponta a ponta de cesta e checkout com Playwright.
