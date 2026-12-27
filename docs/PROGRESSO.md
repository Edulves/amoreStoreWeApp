# Progresso e Anotações

Onde o projeto está e o que não podemos esquecer. O escopo de cada etapa fica em [PLANO.md](PLANO.md)
e as instruções para rodar, no [README](../README.md).

**Atualize ao terminar cada etapa ou tomar uma decisão importante. Nunca coloque senhas ou chaves aqui.**

## Situação atual

- **Última etapa concluída:** 8 — Dashboard
- **Em andamento:** 10 — Deploy: arquivos prontos, falta subir na VPS seguindo o [DEPLOY.md](DEPLOY.md)
- **Depois:** 9 — Extras (opcionais)
- **Atualizado em:** 27/12/2026

## Etapas

- [x] 1. Fundação + Login
- [x] 2. Usuários e Perfil da empresa
- [x] 3. Cadastros base
- [x] 4. Produtos e Estoque
- [x] 5. Catálogo público + WhatsApp
- [x] 6. Registro de vendas
- [x] 7. Despesas
- [x] 8. Dashboard
- [ ] 9. Extras (opcionais)
- [ ] 10. Deploy

## Regras importantes

- **Banco de dados:** o usuário do PostgreSQL deve criar apenas tabelas. Alterações só por migrations;
  perguntar antes de criar qualquer outra coisa (banco, schema etc.).
- **Migrations são aplicadas sozinhas** quando a API inicia, no banco configurado no `.env`.
- **Segredos ficam só no `.env`**, que não é versionado. Ao criar uma variável nova, incluí-la sem valor no `.env.example`.
- **`AdminInicial__*` só vale com o banco sem usuários.** Mudar no `.env` não altera a senha de um admin já criado.
- **Camadas:** Controller → Service → Repository → DbContext. Controller não acessa o banco; Service não conhece HTTP.

## Decisões

| Data | Decisão | Motivo |
|---|---|---|
| 12/12/2026 | PostgreSQL no lugar do SQLite | Usar o banco `gestao_loja` já disponível |
| 12/12/2026 | Access token só em memória e refresh token em cookie HttpOnly | Reduzir o risco de roubo de token por XSS |
| 12/12/2026 | Vite encaminha `/api` para o back-end | Mesma origem: o cookie funciona sem CORS |
| 26/12/2026 | Back-end e front-end no mesmo repositório | Uma funcionalidade muda os dois juntos; mais simples de manter |
| 26/12/2026 | Credenciais do admin inicial no `.env` | Não deixar senha no código nem no histórico do git |
| 26/12/2026 | Usuário é desativado, nunca excluído | Preservar o histórico (vendas, caixa) ligado a ele |
| 26/12/2026 | Admin não muda o próprio perfil nem se desativa | Não ficar trancado para fora do sistema |
| 26/12/2026 | Troca de senha e desativação excluem os refresh tokens, em vez de revogar | Um token revogado reapresentado por outro aparelho derrubaria também a sessão nova |
| 26/12/2026 | Logo guardada no banco, em tabela própria, até 1 MB (PNG, JPG ou WebP) | Entra no backup do banco e dispensa pasta de arquivos no servidor |
| 26/12/2026 | CNPJ aceita o formato alfanumérico | Em vigor para novos CNPJs desde julho/2026 |
| 26/12/2026 | Categoria, fornecedor e cliente são desativados, nunca excluídos | Mesma regra dos usuários: produtos, vendas e crediário vão apontar para eles |
| 26/12/2026 | Clientes liberados a todos os perfis; fornecedores e alteração de categorias só para Admin e Gerente | O vendedor cadastra o cliente no atendimento; compras são assunto da gerência |
| 26/12/2026 | Coluna `NomeBusca` (minúsculas, sem acentos) para pesquisar, ordenar e evitar nomes repetidos | A extensão `unaccent` do PostgreSQL exigiria criar algo além de tabelas |
| 26/12/2026 | Catálogo público só com peças em estoque; a escolha leva ao WhatsApp Business | O sistema não vende nem recebe pagamentos: a equipe combina a venda e depois a registra |
| 26/12/2026 | Três preços: custo, venda (catálogo) e final (venda registrada); os dois últimos são copiados em cada item vendido | Comparar os valores e calcular o lucro sem que mudanças de preço alterem vendas antigas |
| 26/12/2026 | Despesas entram no plano (etapa 7) | Transporte e outros gastos precisam ser descontados para chegar ao lucro líquido |
| 26/12/2026 | PDV sai do plano; crediário, contas a pagar/receber, metas, relatórios e etiquetas viram extras | Chegar antes ao que a loja precisa: catálogo, vendas, despesas e dashboard |
| 26/12/2026 | Preço de custo e lucro visíveis só para Admin e Gerente; o Vendedor vê o preço de venda e o final | Custos e resultados são assunto da gerência |
| 26/12/2026 | Custo registrado por compra (Id, data, código da peça e custo unitário), sem custo médio | Saber quanto foi pago em cada reposição e calcular o lucro com o custo real |
| 26/12/2026 | A peça vendida sai da compra mais antiga com saldo, e a equipe pode trocar | Venda rápida, com correção possível quando se sabe de qual compra a peça veio |
| 26/12/2026 | Estoque calculado pela soma do que resta em cada compra, sem campo próprio | Dois números para a mesma coisa acabariam diferentes |
| 26/12/2026 | Peça só volta ao estoque em uma compra de onde saiu; peça a mais exige compra nova | Toda peça em estoque tem um custo real |
| 26/12/2026 | Fotos no banco (até 5 por produto), reduzidas a 1200 px e com miniatura feita no navegador | Mesmo backup dos dados; a API não precisa de biblioteca de imagens |
| 26/12/2026 | URL da foto é pública, com id aleatório | A tag `img` não envia o token e o catálogo não tem login |
| 26/12/2026 | Um preço de venda por produto; tamanhos e cores em texto livre, com sugestões | Cadastro mais rápido, sem telas extras |
| 26/12/2026 | Combinação de tamanho e cor pode ser removida só se nunca passou pelo estoque; depois, é desativada | Corrigir erros de digitação sem perder histórico |
| 27/12/2026 | Uma peça por mensagem de WhatsApp, sem lista de escolhidas | Mais simples para o cliente; a conversa continua com a equipe |
| 27/12/2026 | WhatsApp do catálogo em campo próprio, separado do telefone da loja | O número é público e pode ser outro; vazio, o botão não aparece |
| 27/12/2026 | A regra do que é público fica só em `CatalogoRepository.Disponiveis` | Uma consulta nova não mostra por engano peça oculta, desativada ou sem estoque |
| 27/12/2026 | Catálogo e telas da equipe carregados em separado (`Catalogo.tsx` e `AreaEquipe.tsx`) | O cliente baixa menos e nem tenta renovar sessão |
| 27/12/2026 | Catálogo e telas da equipe com a marca Amore Store: carvão, papel e rosé da logo, fonte Jost (no lugar da etiqueta costurada, da cor ameixa e da Archivo) | Uma identidade só; as fotos das peças pedem um fundo neutro |
| 27/12/2026 | Cores, botões e campos definidos só em `index.css`; `Catalogo.css` guarda o que é próprio do catálogo | Uma mudança na marca vale para o site todo |
| 27/12/2026 | O menu mostra a logo enviada em Dados da loja ou, sem ela, a da Amore Store | Manter o envio de logo funcionando |
| 27/12/2026 | Logo do catálogo em SVG no código (`src/assets`), e não a enviada em Dados da loja | A enviada pode ter fundo próprio, que apareceria sobre a faixa escura; trocar a logo exige trocar os arquivos |
| 27/12/2026 | Venda registrada não é alterada: corrige-se cancelando e registrando outra | O histórico do estoque e os preços copiados continuam confiáveis |
| 27/12/2026 | Todos os perfis registram e consultam vendas; só Admin e Gerente cancelam, com motivo | O cancelamento mexe no estoque e nos resultados |
| 27/12/2026 | Peça vendida só volta ao estoque pelo cancelamento da venda, e não por ajuste | Voltaria duas vezes se a venda fosse cancelada depois |
| 27/12/2026 | Se a compra escolhida não tem peças suficientes, o resto sai das outras, da mais antiga para a mais nova | A tela mostra a divisão antes de salvar |
| 27/12/2026 | O custo do item vendido é lido da compra de origem, sem cópia na venda | O custo é sempre o que foi pago na peça: corrigir a compra corrige o lucro das vendas dela |
| 27/12/2026 | Despesas só para Admin e Gerente | Fazem parte do lucro líquido, que o Vendedor não vê |
| 27/12/2026 | Despesa pode ser corrigida e excluída, ao contrário de venda e compra | Nenhum registro depende dela, e um lançamento repetido distorceria o lucro |
| 27/12/2026 | Compra de peças não entra em despesas | O custo da peça já é descontado no lucro da venda; contaria duas vezes |
| 27/12/2026 | Categorias de despesas em cadastro próprio, com a mesma tela das de produtos | São assuntos diferentes; misturadas, apareceriam no produto e no catálogo |
| 27/12/2026 | Só despesas já ocorridas (data até hoje) | Contas a vencer são o extra "contas a pagar" |
| 27/12/2026 | O dashboard é a página inicial de todos; o Vendedor vê só faturamento, vendas e mais vendidos | Custos e resultados são assunto da gerência |
| 27/12/2026 | Venda cancelada sai do resultado do dia em que foi feita, e não do dia do cancelamento | O período mostra o que de fato foi vendido; um mês já fechado pode mudar |
| 27/12/2026 | O gráfico agrupa por dia (até 45 dias), semana (até 200) ou mês; a semana começa na segunda-feira | Poucas colunas, que cabem no celular |
| 27/12/2026 | Produção em um container só: a API serve o front-end compilado | Mesma origem, sem CORS, e um serviço a menos para manter |
| 27/12/2026 | A VPS segue o padrão dos outros projetos: Nginx no host com HTTPS, porta só em 127.0.0.1 e o PostgreSQL da rede `backend` | Um jeito só de manter tudo; o banco não fica exposto |
| 27/12/2026 | Container no fuso de São Paulo (`TZ`) | A regra "data até hoje" usa o relógio do servidor, que em UTC viraria o dia às 21h |
| 27/12/2026 | Produção usa o banco `gestao_loja`, com o usuário já existente | O banco já está na VPS, com as tabelas criadas |

## Pendências e ideias

- [ ] Criar testes automatizados (xUnit e Vitest estão no plano, mas ainda não existem)
- [ ] Definir um banco separado para testes, criado pelo administrador do PostgreSQL
- [x] Atualizar a dependência `Microsoft.Bcl.Cryptography` (indireta): fixada em 10.0.16 no `Loja.Api.csproj` (CVE-2026-128145); remover a linha quando o `JwtBearer` trouxer versão corrigida
- [ ] Avaliar: usuário desativado ainda usa o access token já emitido por até 15 minutos
- [ ] Avaliar: devolução de só parte das peças de uma venda (hoje se cancela a venda inteira e se registra outra)
- [ ] Avaliar: não há como excluir uma compra lançada em duplicidade, só corrigir os itens ou ajustar o estoque
- [ ] Preencher Dados da loja (nome e WhatsApp do catálogo): sem o WhatsApp, os botões de contato não aparecem
- [ ] Trocar a senha do admin de teste antes de qualquer uso real
- [ ] No deploy: prévia com foto ao enviar o link da peça no WhatsApp (as meta tags precisam vir prontas do servidor)
- [ ] Antes da próxima migration: apontar o desenvolvimento para outro banco; hoje ele usa o mesmo da produção, e a API aplica as migrations ao iniciar
- [ ] No deploy: agendar o backup do banco, com cópia fora da VPS
- [ ] No deploy: usar o runtime do .NET 10.0.16 ou mais novo; a CVE-2026-128145 também atinge o runtime

## Problemas conhecidos

| Sintoma | Causa e solução |
|---|---|
| `dotnet` não inicia: "Couldn't find a valid ICU package" | Falta a `libicu`: `sudo apt install libicu-dev` |
| API cai ao iniciar com "Failed to connect" | O PostgreSQL está parado, ou host/porta estão errados no `.env` |
| Login diz "Muitas tentativas de login" | 5 senhas erradas bloqueiam a conta por 15 minutos |
| "Failed executing DbCommand" na primeira execução | Inofensivo: o EF Core procura a tabela de migrations antes de criá-la |
| `string.Normalize` não separa os acentos na API | Efeito do `InvariantGlobalization`. Use `ParaBusca()`, em `TextoExtensions` |

## Histórico

### Etapa 1 — Fundação + Login (concluída em 26/12/2026)

- API em camadas com login, renovação de sessão, logout e cadastro de usuário (só Admin)
- Perfis Admin, Gerente e Vendedor; bloqueio por tentativas e limite de requisições
- Tela de login, sessão restaurada ao recarregar e rotas protegidas; a página inicial ainda é provisória
- Testado pela API e no navegador (entrar e sair)

### Etapa 2 — Usuários e Perfil da empresa (concluída em 26/12/2026)

- Usuários (só Admin): listar, criar, editar, desativar e redefinir senha; `POST /api/auth/registrar` virou `POST /api/usuarios`
- Minha conta: troca da própria senha, que encerra as sessões dos outros aparelhos
- Dados da loja (só Admin altera): identificação, contato, endereço e logo; migration `Empresa` cria `Empresas` e `EmpresaLogos`
- Layout com menu lateral (gaveta no celular); novos itens entram na lista `itens` de `components/Layout.tsx`
- Entraram TanStack Query, React Hook Form e Zod, previstos no plano
- Testado pela API e no navegador, em um PostgreSQL local descartável

### Etapa 3 — Cadastros base (concluída em 26/12/2026)

- Categorias, fornecedores e clientes: listar, pesquisar, criar, editar e desativar; migration `CadastrosBase` cria as três tabelas
- Clientes com pesquisa por nome, CPF ou telefone e paginação no servidor (`ResultadoPaginado`)
- Peças reutilizáveis: `EnderecoRequest`/`ComEndereco`, `CpfAttribute` e `TextoExtensions` na API; `CamposEndereco`, `ErroConsulta`, `Tabela.css` e `textosFormulario.ts` no front
- As telas de usuários e de dados da loja passaram a usar essas peças
- Testado pela API e no navegador, em um PostgreSQL local descartável

### Etapa 4 — Produtos e Estoque (concluída em 26/12/2026)

- Produtos com código e SKU automáticos, grade de tamanho e cor, código de barras e fotos com capa; o Vendedor só consulta
- Compras com data, fornecedor opcional e custo por peça; a correção respeita o que já saiu do estoque
- Estoque por tamanho e cor, ajustes (perda, defeito e contagem) e histórico; a saída usa a compra mais antiga ou a escolhida
- Migration `ProdutosEstoque` cria seis tabelas; a coluna de sistema `xmin` impede duas baixas da mesma peça ao mesmo tempo
- Peças reutilizáveis: `Imagem`, `DinheiroAttribute` e `Palavras()` na API; `Paginacao`, `BuscarPeca`, `opcoesCadastro` e os formatadores de dinheiro no front
- Gravações simultâneas que o banco recusa agora respondem 409, em vez de erro 500
- Testado pela API e no navegador, em um PostgreSQL local descartável

### Etapa 5 — Catálogo público + WhatsApp (concluída em 27/12/2026)

- `/catalogo`, sem login: pesquisa e filtros por categoria, tamanho e cor, guardados no endereço da página
- `/catalogo/{codigo}`: fotos, preço e só os tamanhos e cores em estoque; o botão abre o WhatsApp com a mensagem pronta; peça esgotada tem aviso próprio
- API pública em `/api/catalogo`, com DTOs próprios e limite por IP: 120 consultas e 600 fotos por minuto
- Dados da loja ganhou o WhatsApp do catálogo (migration `WhatsAppCatalogo`, uma coluna em `Empresas`); o menu ganhou "Ver catálogo"
- Testado pela API e no navegador, em um PostgreSQL local descartável; o link do WhatsApp foi conferido, sem enviar mensagem
- Novo visual (27/12/2026): abertura com a peça mais nova, categorias em botões, "Veja também" na página da peça e, no celular, botão do WhatsApp sempre à vista; o rodapé tem um link para falar com a loja sem escolher peça
- Mesmo visual nas telas da equipe (27/12/2026): login, menu, tabelas, formulários e ícone da aba; `MarcaLoja` substitui `Etiqueta`. Conferido no navegador com a API simulada, em computador e celular

### Etapa 6 — Registro de vendas (concluída em 27/12/2026)

- `/vendas`: lista com filtros por período e situação; `/vendas/nova`: peças, preço final, compra de origem, cliente opcional (com cadastro na hora) e observações
- Baixa automática do estoque, desconto e lucro por item; o cancelamento devolve cada peça à compra de onde saiu
- Migration `Vendas` cria `Vendas` e `VendaItens` e a coluna `VendaId` em `MovimentacoesEstoque`
- Migration `CustoVendaPelaCompra` retira de `VendaItens` a cópia do custo, que passou a vir da compra
- O histórico do estoque mostra vendas e cancelamentos; item de compra que já esteve em uma venda não pode ser removido
- Peças reutilizáveis: `EscolherCliente`, `lerQuantidade` e a opção `soComEstoque` de `BuscarPeca`
- Testado pela API (inclusive vendas simultâneas da última peça) e no navegador, em computador e celular, em um PostgreSQL local descartável

### Etapa 7 — Despesas (concluída em 27/12/2026)

- `/despesas`: registrar, corrigir e excluir, com filtros por período e categoria e a soma do que foi filtrado
- `/despesas/categorias`: listar, criar, editar e desativar; não há categorias prontas, a loja cadastra as suas
- Migration `Despesas` cria `Despesas` e `CategoriasDespesa`
- Peças reutilizáveis: `TelaCategorias` e `useCategorias(tipo)` atendem produtos e despesas; `filtros--periodo` (antes `filtros--vendas`) foi para `Tabela.css`
- Testado pela API e no navegador, em computador e celular, em um PostgreSQL local descartável

### Etapa 8 — Dashboard (concluída em 27/12/2026)

- Página inicial com períodos prontos (hoje, semana, mês, mês passado, ano) ou duas datas, guardados no endereço da página
- Do faturamento ao lucro líquido em barras (custo e despesas descontados), faturamento ao longo do período com tabela, mais vendidos e despesas por categoria
- `GET /api/dashboard`, sem migration: tudo é somado na hora; a regra do que conta como vendido fica só em `DashboardRepository.Vendidos`
- Gráficos em HTML e CSS, sem biblioteca; peças reutilizáveis: `utils/periodos.ts` e `SeletorPeriodo`
- Testado pela API (totais conferidos com contas à parte) e no navegador, em computador e celular, em um PostgreSQL local descartável
