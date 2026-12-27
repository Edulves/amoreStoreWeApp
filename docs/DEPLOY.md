# Deploy na VPS

O sistema roda em um container só (`amore-store`): a API serve também o front-end. Segue o padrão dos outros
projetos da VPS:

```
visitante → Nginx da VPS (HTTPS) → 127.0.0.1:5010 → amore-store → container "postgres" (rede "backend")
```

Os comandos abaixo rodam **na VPS**. Se o domínio, a porta ou os nomes do banco forem outros, troque-os.

## Primeira vez

### 1. Conferir o que o sistema espera encontrar

```bash
docker network inspect backend --format '{{range .Containers}}{{.Name}} {{end}}'
```
O container do banco precisa aparecer na lista. Se tiver outro nome ou rede, ajuste `DB_HOST` e `DB_REDE` no `.env`.

```bash
sudo ss -ltnp | grep 5010
```
Sem resultado, a porta está livre. Se estiver ocupada, mude `PORTA` no `.env` e o `proxy_pass` no Nginx.

### 2. Banco de dados

A produção usa o banco `gestao_loja`, que já existe, com o mesmo usuário do `.env` de desenvolvimento.
Confirme que ele está neste container:

```bash
docker exec postgres sh -c 'psql -U "$POSTGRES_USER" -d gestao_loja -c "\dt"'
```

Faça um backup antes de subir pela primeira vez (veja [Backup](#backup)).

**Cuidado ao desenvolver:** enquanto o `.env` de desenvolvimento apontar para `gestao_loja`, tudo o que for feito em casa
vale na loja. Isso inclui vendas de teste e migrations, que a API aplica ao iniciar. Antes de criar uma migration
nova, aponte o desenvolvimento para outro banco.

### 3. Código e `.env`

```bash
git clone https://github.com/Edulves/amoreStoreWeApp.git amore-store
```
```bash
cd amore-store && cp .env.example .env && chmod 600 .env
```

No `.env`, preencha:

- `DB_USUARIO` e `DB_SENHA`: os mesmos de `backend/Loja.Api/.env`, no computador de desenvolvimento
- `JWT_KEY`: uma chave nova (`openssl rand -hex 48`)

`DB_HOST` continua `postgres`, e não `localhost`: dentro do container, `localhost` é o próprio container.
As variáveis `ADMIN_*` ficam vazias, pois o banco já tem usuários.

### 4. Subir

```bash
docker compose up -d --build
```
```bash
docker compose logs --tail 30
```
O log deve mostrar "Application started". Confira também a resposta e o horário, que deve ser o de Brasília:

```bash
curl -I http://127.0.0.1:5010/catalogo
```
```bash
docker exec amore-store date
```

### 5. Domínio e HTTPS

1. No DNS do domínio, crie um registro `A` do subdomínio para o IP da VPS.
2. Copie a configuração e troque `loja.exemplo.com.br` pelo subdomínio:
   ```bash
   sudo cp deploy/nginx.conf.example /etc/nginx/sites-available/amore-store
   ```
   ```bash
   sudo nano /etc/nginx/sites-available/amore-store
   ```
3. Ative, teste e recarregue:
   ```bash
   sudo ln -s /etc/nginx/sites-available/amore-store /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx
   ```
4. Emita o certificado (o Certbot acrescenta o HTTPS e o redirecionamento ao arquivo):
   ```bash
   sudo certbot --nginx -d loja.exemplo.com.br
   ```

Não entre no sistema antes do HTTPS: a senha passaria sem criptografia.

### 6. Depois do primeiro acesso

- Troque a senha do administrador de teste, em Minha conta: o endereço agora é público.
- Confira se há produtos, vendas ou usuários de teste no banco.
- Preencha Dados da loja: nome e WhatsApp do catálogo.

## Atualizar

Faça um backup antes: uma versão nova pode trazer migrations, que voltar o código não desfaz.

```bash
git pull && docker compose up -d --build
```

O sistema fica fora do ar por alguns segundos, enquanto o container é trocado. Imagens antigas ocupam disco;
para ver quanto: `docker system df`.

## Backup

Tudo fica no banco, inclusive as fotos e a logo.

```bash
docker exec postgres sh -c 'pg_dump -U "$POSTGRES_USER" -Fc gestao_loja' > amore-store-$(date +%F).dump
```

Guarde uma cópia **fora da VPS**. Para restaurar em um banco vazio (troque `BANCO`):

```bash
docker exec -i postgres sh -c 'pg_restore -U "$POSTGRES_USER" -d BANCO' < ARQUIVO.dump
```

## Problemas

| Sintoma | O que verificar |
|---|---|
| `network backend declared as external, but could not be found` | O nome da rede: `docker network ls`, e ajuste `DB_REDE` |
| O container reinicia sem parar | `docker compose logs`: em geral, banco inacessível ou senha errada |
| Nginx responde 502 | O container está de pé (`docker compose ps`) e a porta é a mesma do `proxy_pass`? |
| O build para sem explicação ("Killed") | Faltou memória na VPS: `free -h` |
| A senha do banco mudou no `.env`, mas nada aconteceu | `docker compose up -d` recria o container; `restart` não relê o `.env` |
