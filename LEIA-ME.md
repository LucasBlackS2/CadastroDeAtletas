# Site da AERB — Associação Esportiva Real Bonito

Site do clube de badminton, com a parte pública e o painel da diretoria.

- **Front-end:** React + TypeScript (Vite), na pasta `frontend/`
- **Back-end:** Java 21 + Spring Boot 3, na pasta `backend/`
- **Banco:** PostgreSQL
- **Pix:** PagBank, com baixa automática da mensalidade

Na hora de publicar, o front-end vai junto dentro do Spring Boot. Então o site inteiro é **um serviço só** mais o banco.

---

## O que o site faz

**Parte pública:** início, notícias e avisos, treinos e torneios com resultados, galeria de fotos, a página "O clube" (história, contatos, mapa, horários e Instagram) e a mensalidade com Pix (QR Code, copia e cola e confirmação automática).

**Painel da diretoria** (só com login):

| Menu | O que tem |
|---|---|
| Resumo | Números do clube e os 4 gráficos |
| Atletas | Cadastro completo (foto, pais, horário, saúde, atestado, federação, escola, uniforme, autorização de imagem), tabela com filtros e gráficos que seguem os filtros |
| Punições e suspensões | Advertência, multa e suspensão. Quem é suspenso fica "Suspenso" até ser liberado |
| Mensalidade | Valor e vencimento, lista dos Pix recebidos, confirmação na mão como plano B. Depois do vencimento, quem não pagou o mês fica "Atrasada" sozinho |
| Viagens e autorizações | Inscrição dos atletas, assinatura dos pais + da diretoria (só presidente ou vice) e termo para imprimir |
| Publicar no site | Notícias, agenda, resultados e álbuns de fotos |
| Diretoria | Membros com cargo (presidente, vice, tesoureiro, secretário, advogado) e troca de senha |
| Dados do clube | História, conquistas, horários e contatos |

Regras de acesso: só **presidente ou vice** cadastram e removem membros da diretoria e assinam autorizações de viagem. As fotos dos atletas são privadas, e só quem está logado vê.

---

## 1. Rodar no seu computador

### Jeito mais fácil (Docker)

1. Instale o Docker Desktop.
2. Na pasta do projeto, copie `.env.exemplo` para `.env` (dá para deixar como está para testar).
3. Rode:
   ```
   docker compose up --build
   ```
4. Abra http://localhost:8080. Para entrar no painel, use o `ADMIN_EMAIL` e a `ADMIN_SENHA` do `.env`.

### Jeito de desenvolvedor (IntelliJ + VS Code)

1. Crie um banco PostgreSQL chamado `aerb` (usuário `aerb`, senha `aerb`), ou ajuste `backend/src/main/resources/application.properties`.
2. Abra a pasta `backend` no IntelliJ e rode a classe `AerbApplication` (porta 8080).
3. Em outro terminal:
   ```
   cd frontend
   npm install
   npm run dev
   ```
4. Abra http://localhost:5173. As chamadas `/api` vão sozinhas para o Spring Boot.

---

## 2. Colocar online (grátis para começar)

Sugestão: banco no **Neon** e site no **Render**. Os dois têm plano gratuito.

### Passo 1 — Subir o código para o GitHub
Crie um repositório (pode ser privado) e envie esta pasta. O `.env` **não** vai junto, porque está no `.gitignore`.

### Passo 2 — Criar o banco no Neon
1. Crie uma conta em https://neon.tech e um projeto novo.
2. Copie os dados de conexão. O Neon mostra algo assim:
   `postgresql://USUARIO:SENHA@ep-xxxx.sa-east-1.aws.neon.tech/neondb?sslmode=require`
3. Separe em três partes para o Spring Boot:
   - `DATABASE_URL` = `jdbc:postgresql://ep-xxxx.sa-east-1.aws.neon.tech/neondb?sslmode=require`
   - `DATABASE_USER` = `USUARIO`
   - `DATABASE_PASSWORD` = `SENHA`

### Passo 3 — Publicar no Render
1. Crie uma conta em https://render.com e clique em **New > Web Service**.
2. Escolha o repositório do GitHub. O Render encontra o `Dockerfile` sozinho.
3. Em **Environment**, cadastre as variáveis:

   | Variável | Valor |
   |---|---|
   | `DATABASE_URL` | do passo 2 |
   | `DATABASE_USER` | do passo 2 |
   | `DATABASE_PASSWORD` | do passo 2 |
   | `JWT_SECRET` | um texto grande e aleatório (40 letras ou mais) |
   | `ADMIN_NOME` | nome do presidente |
   | `ADMIN_EMAIL` | e-mail do presidente |
   | `ADMIN_SENHA` | senha inicial (troque depois no painel) |
   | `APP_URL` | o endereço que o Render der, ex.: `https://aerb.onrender.com` |

4. Clique em **Create Web Service**. A primeira publicação leva alguns minutos.
5. Abra o endereço, entre em **Área da diretoria** e faça o primeiro login.

> No plano gratuito, o Render "dorme" quando ninguém acessa por um tempo, e o primeiro acesso depois disso demora um pouco. Para o clube usar de verdade, vale o plano pago mais barato.

### Passo 4 — Primeiro acesso
1. Entre com o `ADMIN_EMAIL` e a `ADMIN_SENHA`.
2. Em **Diretoria**, troque a sua senha e cadastre os outros membros com o cargo de cada um.
3. Em **Mensalidade**, defina o valor e o dia do vencimento.
4. Em **Dados do clube**, preencha a história, os contatos, o endereço e os horários.
5. Cadastre os atletas e comece a publicar.

### Domínio próprio (opcional)
Se o clube comprar um domínio (ex.: `aerb.org.br` no Registro.br), dá para ligar no Render em **Settings > Custom Domains**. Depois atualize o `APP_URL`.

---

## 3. Ligar o Pix do PagBank (baixa automática)

1. Abra a conta PagBank **em nome da associação** (com o CNPJ da AERB).
2. No PagBank, gere o **token de integração**. Ele é a "senha" do site. **Não mande esse token por chat nem coloque no código.**
3. Primeiro, teste no **ambiente de testes (sandbox)** do PagBank:
   - `PAGBANK_URL` = `https://sandbox.api.pagseguro.com`
   - `PAGBANK_TOKEN` = token de testes
4. Quando estiver tudo certo, troque para valer:
   - `PAGBANK_URL` = `https://api.pagseguro.com`
   - `PAGBANK_TOKEN` = token de produção
5. Preencha também `PAGBANK_CLIENTE_NOME`, `PAGBANK_CLIENTE_EMAIL` e `PAGBANK_CLIENTE_DOCUMENTO` (CNPJ, só números).
6. Essas variáveis vão no **Environment do Render**, igual às outras.

Como funciona:
- O pagador informa o nome do atleta, a idade, o horário e o mês, e o site pede ao PagBank um QR Code só para essa mensalidade.
- O site manda junto o endereço `APP_URL/api/webhooks/pagbank`. Quando o Pix cai, o PagBank avisa esse endereço.
- O site **não confia só no aviso**: ele consulta o pedido direto no PagBank e, se estiver pago, marca a mensalidade.
- A tela do pagador também consulta a cada 5 segundos. Se o aviso falhar, a confirmação acontece do mesmo jeito.
- Se o nome digitado for igual ao do cadastro, o atleta passa para **Em dia** sozinho. Se não for, a diretoria liga o pagamento ao atleta em **Mensalidade > Vincular**.

> Antes de ligar em produção, confira na documentação do PagBank (https://developer.pagbank.com.br) se o pedido Pix exige mais algum dado do cliente na sua conta. O código está em `backend/src/main/java/br/org/aerb/pagbank/PagBankClient.java`.

---

## Estrutura das pastas

```
aerb-site/
├── Dockerfile            ← monta o site inteiro (front + back)
├── docker-compose.yml    ← roda site + banco no seu computador
├── .env.exemplo          ← modelo das variáveis
├── backend/              ← Spring Boot
│   └── src/main/java/br/org/aerb/
│       ├── domain/       ← tabelas (Atleta, Punicao, Viagem, Pagamento...)
│       ├── repo/         ← acesso ao banco
│       ├── web/          ← rotas da API
│       ├── servico/      ← regras do pagamento
│       ├── pagbank/      ← integração Pix
│       ├── seguranca/    ← login com JWT
│       └── config/       ← dados iniciais e configurações
└── frontend/             ← React
    └── src/
        ├── publico/      ← páginas do site
        └── painel/       ← painel da diretoria
```

## Segurança

- Senhas guardadas com BCrypt. O login usa token JWT que vale 12 horas.
- Todas as rotas `/api/painel` exigem login.
- Fotos de atletas não ficam públicas.
- Tokens e senhas só em variáveis de ambiente, nunca no código.
