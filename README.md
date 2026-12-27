# Sistema de Gerenciamento de Loja de Roupas

Plano completo do projeto: [docs/PLANO.md](docs/PLANO.md)

- `backend/` — API C# .NET 10 (monolito em camadas, EF Core, PostgreSQL)
- `frontend/` — React + Vite + TypeScript

## Pré-requisitos

- .NET SDK 10 (instalado em `~/.dotnet`). Adicione ao `~/.bashrc`:
  ```bash
  export DOTNET_ROOT=$HOME/.dotnet
  export PATH=$HOME/.dotnet:$HOME/.dotnet/tools:$PATH
  ```
- `libicu` — sem ela o `dotnet` (CLI) não inicia. Instale com `sudo apt install libicu-dev`
  ou, como alternativa, `export DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=1`.
- Node.js 20+
- PostgreSQL acessível (configurado no `.env`)

## Configuração (.env)

Copie `backend/Loja.Api/.env.example` para `backend/Loja.Api/.env` e preencha a conexão com o banco,
a chave do JWT (`openssl rand -base64 48`) e os dados do administrador inicial. O `.env` está no `.gitignore` e nunca deve ser versionado.
Variáveis definidas no ambiente têm prioridade sobre o arquivo.

## Como rodar

Back-end (http://localhost:5275, documentação em http://localhost:5275/scalar):
```bash
cd backend/Loja.Api
dotnet run --launch-profile http
```
Ao iniciar, as migrations pendentes são aplicadas no PostgreSQL e, se não houver usuários, o administrador inicial é criado
(variáveis `AdminInicial__*` do `.env`).

Front-end (http://localhost:5173 — o Vite encaminha `/api` para o back-end):
```bash
cd frontend
npm install
npm run dev
```

Produção (Docker, na VPS): [docs/DEPLOY.md](docs/DEPLOY.md)

## Autenticação (etapa 1)

| Endpoint | Acesso | Descrição |
|---|---|---|
| `POST /api/auth/login` | público | Retorna access token (JWT, 15 min) e grava o refresh token em cookie HttpOnly |
| `POST /api/auth/refresh` | cookie | Rotaciona o refresh token e devolve novo access token |
| `POST /api/auth/logout` | público | Revoga o refresh token e apaga o cookie |
| `GET /api/auth/me` | autenticado | Dados do usuário logado |
| `PUT /api/auth/senha` | autenticado | Troca a própria senha e encerra as outras sessões |

Proteções: senha com hash PBKDF2, bloqueio de 15 min após 5 senhas erradas, limite de 10 requisições/min
por IP nos endpoints de login/refresh, detecção de reuso de refresh token (encerra todas as sessões).

## Usuários e dados da loja (etapa 2)

| Endpoint | Acesso | Descrição |
|---|---|---|
| `GET /api/usuarios`, `GET /api/usuarios/{id}` | Admin | Consulta usuários |
| `POST /api/usuarios` | Admin | Cria usuário (Admin, Gerente ou Vendedor) |
| `PUT /api/usuarios/{id}` | Admin | Altera nome, e-mail, perfil e situação (ativo/desativado) |
| `PUT /api/usuarios/{id}/senha` | Admin | Redefine a senha de outro usuário |
| `GET /api/empresa` | autenticado | Dados da loja |
| `PUT /api/empresa` | Admin | Altera os dados da loja |
| `GET /api/empresa/logo` | público | Imagem da logo |
| `PUT` / `DELETE /api/empresa/logo` | Admin | Envia (campo `arquivo`, até 1 MB) ou remove a logo |

## Cadastros base (etapa 3)

| Endpoint | Acesso | Descrição |
|---|---|---|
| `GET /api/categorias`, `GET /api/categorias/{id}` | autenticado | Consulta categorias |
| `POST /api/categorias`, `PUT /api/categorias/{id}` | Admin, Gerente | Cria ou altera categoria (nome único, sem diferenciar acentos e maiúsculas) |
| `GET /api/fornecedores`, `GET /api/fornecedores/{id}` | Admin, Gerente | Consulta fornecedores |
| `POST /api/fornecedores`, `PUT /api/fornecedores/{id}` | Admin, Gerente | Cria ou altera fornecedor (CNPJ opcional e único) |
| `GET /api/clientes?busca=&pagina=1&tamanhoPagina=30` | autenticado | Pesquisa por nome, CPF ou telefone, em páginas |
| `GET /api/clientes/{id}` | autenticado | Consulta um cliente |
| `POST /api/clientes`, `PUT /api/clientes/{id}` | autenticado | Cria ou altera cliente (CPF opcional e único) |

Não há exclusão: os registros são desativados com `"ativo": false`.

## Produtos e estoque (etapa 4)

| Endpoint | Acesso | Descrição |
|---|---|---|
| `GET /api/produtos?busca=&categoriaId=&estoque=Todos&pagina=1` | autenticado | Pesquisa produtos (`estoque`: `Todos`, `ComEstoque` ou `SemEstoque`) |
| `GET /api/produtos/{id}` | autenticado | Produto com grade e fotos; o fornecedor vai nulo para o Vendedor |
| `POST /api/produtos`, `PUT /api/produtos/{id}` | Admin, Gerente | Cria ou altera produto e grade |
| `GET /api/produtos/sugestoes-grade` | Admin, Gerente | Tamanhos e cores já usados |
| `POST /api/produtos/{id}/fotos` | Admin, Gerente | Envia foto (campos `arquivo`, até 1 MB, e `miniatura`, até 150 KB) |
| `PUT /api/produtos/{id}/fotos/ordem`, `DELETE /api/produtos/{id}/fotos/{fotoId}` | Admin, Gerente | Ordena (a primeira é a capa) ou remove fotos |
| `GET /api/fotos/{id}`, `GET /api/fotos/{id}/miniatura` | público | Imagem da foto |
| `GET /api/compras`, `GET /api/compras/{id}` | Admin, Gerente | Consulta compras, com custo |
| `POST /api/compras`, `PUT /api/compras/{id}` | Admin, Gerente | Registra ou corrige compra e atualiza o estoque |
| `GET /api/estoque?busca=&estoque=Todos&somenteAtivas=false&pagina=1` | autenticado | Estoque por tamanho e cor |
| `GET /api/estoque/{variacaoId}/compras` | autenticado | Saldo da peça em cada compra, sem o custo |
| `GET /api/estoque/{variacaoId}/movimentacoes` | Admin, Gerente | Histórico de entradas e saídas |
| `POST /api/estoque/ajustes` | Admin, Gerente | Registra perda, defeito ou contagem |

## Catálogo público (etapa 5)

Página dos clientes: http://localhost:5173/catalogo. O número que recebe as mensagens é o "WhatsApp do catálogo", em Dados da loja.

| Endpoint | Acesso | Descrição |
|---|---|---|
| `GET /api/catalogo/loja` | público | Nome, cidade, logo e WhatsApp da loja |
| `GET /api/catalogo/filtros` | público | Categorias, tamanhos e cores com peças disponíveis |
| `GET /api/catalogo/produtos?busca=&categoriaId=&tamanho=&cor=&pagina=1` | público | Peças disponíveis, das mais novas para as mais antigas |
| `GET /api/catalogo/produtos/{codigo}` | público | Peça com fotos e combinações em estoque; 404 se não houver mais |

Só aparecem produtos ativos, marcados "Exibir no catálogo" e com estoque. Limites por IP: 120 consultas e 600 fotos por minuto.

## Vendas (etapa 6)

| Endpoint | Acesso | Descrição |
|---|---|---|
| `GET /api/vendas?de=&ate=&situacao=&pagina=1` | autenticado | Vendas por período e situação (`Concluida` ou `Cancelada`) |
| `GET /api/vendas/{id}` | autenticado | Venda com itens e compras de origem |
| `POST /api/vendas` | autenticado | Registra a venda e dá baixa no estoque |
| `POST /api/vendas/{id}/cancelamento` | Admin, Gerente | Cancela a venda, com motivo, e devolve as peças ao estoque |

Custo e lucro vão nulos para o Vendedor. Sem `compraItemId`, a peça sai da compra mais antiga com saldo; se a quantidade
passar do que resta em uma compra, o item é dividido entre as compras.

## Despesas (etapa 7)

| Endpoint | Acesso | Descrição |
|---|---|---|
| `GET /api/despesas?de=&ate=&categoriaId=&pagina=1` | Admin, Gerente | Despesas por período e categoria; `valorTotal` soma todas as páginas |
| `GET /api/despesas/{id}` | Admin, Gerente | Consulta uma despesa |
| `POST /api/despesas`, `PUT /api/despesas/{id}` | Admin, Gerente | Registra ou corrige despesa (data até hoje, categoria obrigatória) |
| `DELETE /api/despesas/{id}` | Admin, Gerente | Exclui a despesa, sem volta |
| `GET /api/despesas/categorias`, `GET /api/despesas/categorias/{id}` | Admin, Gerente | Consulta categorias de despesas |
| `POST /api/despesas/categorias`, `PUT /api/despesas/categorias/{id}` | Admin, Gerente | Cria ou altera categoria de despesa (nome único; é desativada, não excluída) |

A compra de peças não é despesa: o custo delas já é descontado no lucro de cada venda.

## Dashboard (etapa 8)

| Endpoint | Acesso | Descrição |
|---|---|---|
| `GET /api/dashboard?de=&ate=` | Todos | Resultados de um período de até 5 anos, sem as vendas canceladas: totais, evolução por dia, semana ou mês, 5 produtos mais vendidos e despesas por categoria |

Custo, lucros e despesas vão nulos para o Vendedor.

## Migrations

Nova migration:
```bash
cd backend/Loja.Api
dotnet ef migrations add NomeDaMigration -o Data/Migrations
```
