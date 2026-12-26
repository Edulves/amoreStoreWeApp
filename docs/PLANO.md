# Sistema de Gerenciamento de Loja de Roupas — Plano Macro

Referência funcional: **Gestão da Moda** (gestaodamoda.com.br), ligado à Plataforma da Moda Modesta.
Módulos observados na referência: Produtos, Estoque, Financeiro, Agenda Financeira (contas a pagar/receber),
Crediário, Clientes, Fornecedores, Categorias, Dashboard, Indicadores, Relatórios, Metas, Frente de Caixa,
Código de barras/etiquetas, Perfil da empresa, Integração Nuvemshop e "Inteligência de Gestão" (IA).

---

## 1. Stack

| Camada | Tecnologia |
|---|---|
| Front-end | React 19 + Vite + TypeScript, React Router, Axios, TanStack Query, React Hook Form + Zod |
| Back-end | C# .NET 10 Web API, monolito em camadas |
| ORM | Entity Framework Core 10 (Code First + Migrations) |
| Banco | PostgreSQL (Npgsql), configurado via `.env` |
| Autenticação | JWT (access token curto) + refresh token rotativo, senhas com hash (PBKDF2 via `PasswordHasher`) |
| Documentação da API | OpenAPI (Scalar) |
| Testes | xUnit (back), Vitest (front) |

## 2. Arquitetura do back-end (monolito em camadas)

```
backend/
  Loja.Api/
    Controllers/        -> recebem HTTP, validam entrada, chamam Services
    Services/           -> regras de negócio (interfaces + implementações)
    Repositories/       -> acesso a dados via EF Core (interfaces + implementações)
    Models/
      Entities/         -> entidades do banco
      DTOs/             -> contratos de entrada/saída da API
    Data/               -> AppDbContext, configurações (Fluent API), Migrations, Seed
    Security/           -> geração de JWT, hash de senha
    Middlewares/        -> tratamento global de erros
    Extensions/         -> registro de dependências (DI)
    Program.cs
```

Fluxo: `Controller → Service → Repository → DbContext`. Controllers não acessam o banco; Services não conhecem HTTP.

## 3. Arquitetura do front-end

```
frontend/src/
  api/          -> cliente axios + interceptors (token / refresh)
  auth/         -> AuthContext, rotas protegidas
  pages/        -> telas (Login, Dashboard, Produtos, ...)
  components/   -> componentes reutilizáveis (layout, tabelas, formulários)
  hooks/        -> hooks de dados (TanStack Query)
  types/        -> tipos TypeScript dos DTOs
```

## 4. Modelo de dados (macro)

- **Usuario** (nome, e-mail, senha hash, perfil: Admin / Gerente / Vendedor, ativo)
- **RefreshToken**
- **Empresa** (perfil da loja: nome, CNPJ, endereço, logo)
- **Categoria**, **Fornecedor**
- **Produto** (nome, código, categoria, fornecedor, preço de custo, preço de venda, foto)
- **ProdutoVariacao** (grade: tamanho × cor, SKU, código de barras, estoque)
- **MovimentacaoEstoque** (entrada, saída, ajuste, venda, devolução)
- **Cliente**
- **Venda** / **VendaItem** / **VendaPagamento** (dinheiro, PIX, cartão, crediário)
- **Crediario** / **Parcela** / **PagamentoParcela** (pagamento parcial; excedente abate próximas parcelas)
- **CaixaSessao** (abertura/fechamento de caixa) e **CaixaMovimento** (sangria/suprimento)
- **ContaFinanceira** (a pagar / a receber, vencimento, status) e **CategoriaFinanceira**
- **Meta** (faturamento e lucro por mês)

## 5. Etapas de desenvolvimento

| # | Etapa | Entregas |
|---|---|---|
| **1** | **Fundação + Login** | Estrutura dos projetos, EF Core, cadastro/login, JWT + refresh, logout, rotas protegidas, usuário admin inicial, perfis |
| 2 | Usuários e Perfil da empresa | CRUD de usuários (Admin), troca de senha, dados da loja, layout com menu lateral |
| 3 | Cadastros base | Categorias, Fornecedores, Clientes |
| 4 | Produtos e Estoque | Produtos com grade tamanho/cor, SKU/código de barras, entradas/saídas/ajustes, estoque parado (≥ 60 dias) |
| 5 | Frente de Caixa (PDV) | Abertura/fechamento de caixa, venda por código de barras, descontos, múltiplas formas de pagamento, cancelamento/troca |
| 6 | Crediário | Venda parcelada, parcelas abertas/vencidas, pagamento parcial, excedente abate próximas, histórico por cliente |
| 7 | Financeiro | Receitas/despesas, contas a pagar e receber (agenda), fluxo de caixa |
| 8 | Dashboard, Indicadores e Metas | Receita, lucro líquido, margem, ticket médio, mais vendidos, estoque parado, contas do dia, metas |
| 9 | Relatórios | Vendas, estoque, financeiro, crediário — com filtros e exportação (PDF/Excel) |
| 10 | Etiquetas e código de barras | Geração e impressão de etiquetas |
| 11 | Extras (opcionais) | Integração Nuvemshop, PWA, Inteligência de Gestão (IA: insights e simulação de cenários) |
| 12 | Deploy | Docker, banco de produção, CI |

## 6. Segurança (desde a etapa 1)

- Senhas com hash + salt; nunca retornadas pela API
- Access token JWT de 15 min; refresh token de 7 dias, guardado com hash e rotacionado a cada uso
- Autorização por perfil (`[Authorize(Roles = "Admin")]`)
- CORS restrito ao front-end; conexão do banco e segredo do JWT fora do código (`.env` / variáveis de ambiente)
