# Sistema de Gerenciamento de Loja de Roupas — Plano Macro

Referência funcional: **Gestão da Moda** (gestaodamoda.com.br), ligado à Plataforma da Moda Modesta.
Módulos observados na referência: Produtos, Estoque, Financeiro, Agenda Financeira (contas a pagar/receber),
Crediário, Clientes, Fornecedores, Categorias, Dashboard, Indicadores, Relatórios, Metas, Frente de Caixa,
Código de barras/etiquetas, Perfil da empresa, Integração Nuvemshop e "Inteligência de Gestão" (IA).
Nem todos entram no nosso escopo, descrito a seguir.

## Escopo

- **Clientes (sem login):** veem um catálogo público só com as peças disponíveis em estoque e o preço de cada uma.
  Ao escolher uma peça, são levados ao WhatsApp Business da loja, com a mensagem já preenchida.
- **Equipe (com login):** controla produtos, preços e estoque, registra as vendas e as despesas e acompanha os resultados.
- **Fora do escopo:** vender ou receber pagamentos pelo sistema. A venda é combinada fora dele e depois registrada pela equipe.

### Preços e lucro

| Valor | O que é | Quem vê |
|---|---|---|
| Preço de custo | Quanto a loja pagou pela peça, registrado em cada compra | Só Admin e Gerente |
| Preço de venda | Preço anunciado no catálogo | Todos |
| Preço final | Quanto o cliente pagou de fato, informado ao registrar a venda | Toda a equipe |

- Desconto = preço de venda − preço final
- Lucro bruto = preço final − preço de custo
- Lucro líquido do período = soma dos lucros brutos − despesas do período
- Lucro bruto e líquido: só Admin e Gerente veem

**Custo por compra:** cada reposição é uma compra com Id e data, e cada item dela guarda o código da peça, a quantidade
e o custo unitário. A mesma peça comprada por outro valor fica em outra compra, sem alterar o custo das anteriores.
Cada item vendido aponta para a compra de onde a peça saiu, e o lucro usa o custo dessa compra.
Ao registrar a venda, o sistema sugere a compra mais antiga com peças restantes, e a equipe pode trocar. Se a quantidade
passar do que resta em uma compra, o item é dividido entre as compras. O Vendedor vê o Id e a data da compra, não o custo.

Cada item vendido guarda uma cópia do preço de venda e do preço final: mudar o preço do produto depois não altera vendas
antigas. O custo é sempre o da compra de origem: corrigi-lo na compra corrige também o lucro das vendas já registradas.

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
- **Empresa** (perfil da loja: nome, CNPJ, endereço, logo, número do WhatsApp do catálogo)
- **Categoria**, **Fornecedor**
- **Produto** (nome, código, categoria, fornecedor, preço de venda, fotos, exibir no catálogo)
- **ProdutoVariacao** (grade: tamanho × cor, SKU, código de barras; o estoque é a soma do que resta nas compras)
- **ProdutoFoto** (imagem, miniatura e ordem; a primeira é a capa)
- **Compra** (Id, data, fornecedor) e **CompraItem** (variação, quantidade comprada, quantidade restante, custo unitário)
- **MovimentacaoEstoque** (compra, correção de compra, perda, defeito, contagem; na etapa 6, venda e devolução)
- **Cliente**
- **Venda** (data, cliente opcional, usuário que registrou, situação) e **VendaItem** (variação, item da compra de origem, quantidade, preço de venda e preço final; o custo vem da compra)
- **Despesa** (descrição, data, valor, categoria, usuário que registrou) e **CategoriaDespesa** (transporte, embalagem, aluguel etc.)

## 5. Etapas de desenvolvimento

| # | Etapa | Entregas |
|---|---|---|
| **1** | **Fundação + Login** | Estrutura dos projetos, EF Core, cadastro/login, JWT + refresh, logout, rotas protegidas, usuário admin inicial, perfis |
| 2 | Usuários e Perfil da empresa | CRUD de usuários (Admin), troca de senha, dados da loja, layout com menu lateral |
| 3 | Cadastros base | Categorias, Fornecedores, Clientes |
| 4 | Produtos e Estoque | Produtos com fotos, preço de venda, grade tamanho/cor, SKU; compras com data e custo por item; saídas/ajustes, opção de exibir no catálogo |
| 5 | Catálogo público + WhatsApp | Página sem login só com peças em estoque, filtros, preços, botão que abre o WhatsApp Business com a peça na mensagem |
| 6 | Registro de vendas | Venda com data, itens e preço final; compra de origem sugerida (a mais antiga) e editável; baixa automática do estoque, lucro por item, cancelamento com devolução ao estoque |
| 7 | Despesas | Transporte e outros gastos, por data e categoria |
| 8 | Dashboard | Vendas por dia, semana, mês ou período; faturamento, custo, despesas, lucro bruto e líquido, mais vendidos |
| 9 | Extras (opcionais) | Crediário, contas a pagar/receber e fluxo de caixa, metas, relatórios (PDF/Excel), etiquetas e código de barras, estoque parado, Nuvemshop, PWA, IA |
| 10 | Deploy | Docker, banco de produção, CI |

## 6. Segurança (desde a etapa 1)

- Senhas com hash + salt; nunca retornadas pela API
- Access token JWT de 15 min; refresh token de 7 dias, guardado com hash e rotacionado a cada uso
- Autorização por perfil (`[Authorize(Roles = "Admin")]`)
- Preço de custo e lucro só para Admin e Gerente: a API não os envia ao Vendedor (não basta esconder na tela)
- Catálogo público com endpoints e DTOs próprios, que nunca devolvem preço de custo, fornecedor ou dados de clientes
- CORS restrito ao front-end; conexão do banco e segredo do JWT fora do código (`.env` / variáveis de ambiente)
