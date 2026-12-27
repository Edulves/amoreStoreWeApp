# Uma imagem só: a API serve também o front-end, na mesma origem (o cookie da sessão funciona sem CORS).

# Front-end
FROM node:24-slim AS front
WORKDIR /src
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# API
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS api
WORKDIR /src
COPY backend/Loja.Api/Loja.Api.csproj ./
RUN dotnet restore
COPY backend/Loja.Api/ ./
RUN dotnet publish -c Release -o /app --no-restore /p:UseAppHost=false

# Execução
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=api /app ./
COPY --from=front /src/dist ./wwwroot

# "Data até hoje" segue o relógio da loja, e não o UTC do container
ENV TZ=America/Sao_Paulo

# Usuário sem privilégios, já existente na imagem
USER $APP_UID
EXPOSE 8080

# A porta só abre depois que as migrations terminam
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s \
    CMD ["bash", "-c", "exec 3<>/dev/tcp/127.0.0.1/8080"]

ENTRYPOINT ["dotnet", "Loja.Api.dll"]
