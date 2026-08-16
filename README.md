# Bank Performance Lab API

API REST bancária local, feita em Node.js e Express, para aulas práticas de testes de desempenho com K6 e JMeter. Todos os dados ficam apenas em memória e são recriados quando o servidor inicia.

## Requisitos e instalação

- Node.js 18 ou superior.
- Execute `npm install`.
- Execute `npm start` para iniciar em `http://localhost:3000`.
- Para desenvolvimento com reinicialização automática, execute `npm run dev`.
- Para os testes automatizados, execute `npm test`.

## Credenciais iniciais

Use `admin@bank.local` e a senha `123456`. A aplicação inicia com 100 usuários, 100 contas, milhares de transações e transferências, além de depósitos, saques e beneficiários de exemplo.

## Autenticação

Obtenha um token JWT:

```bash
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"admin@bank.local","password":"123456"}'
```

Inclua o valor retornado em `Authorization: Bearer SEU_TOKEN` nos endpoints protegidos.

## Documentação interativa

Com o servidor em execução, abra `http://localhost:3000/api-docs`. A interface Swagger permite visualizar e experimentar todos os recursos.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/status` | Diagnóstico simples da aplicação |
| POST | `/auth/register` | Cadastra usuário |
| POST | `/auth/login` | Autentica e retorna JWT |
| GET | `/auth/me` | Usuário autenticado |
| POST | `/accounts` | Cria conta |
| GET/PATCH | `/accounts/:id` | Consulta ou atualiza conta |
| GET | `/accounts/:id/balance` | Consulta saldo |
| POST/GET | `/accounts/:id/deposits` | Cria ou lista depósitos |
| POST/GET | `/accounts/:id/withdrawals` | Cria ou lista saques |
| POST | `/transfers` | Realiza transferência |
| GET | `/transfers/:id` | Consulta transferência |
| GET | `/accounts/:id/transfers` | Lista transferências da conta |
| GET | `/accounts/:id/transactions` | Extrato; aceita `type`, `startDate`, `endDate`, `limit` |
| POST/GET | `/accounts/:id/beneficiaries` | Cria ou lista beneficiários |
| DELETE | `/accounts/:id/beneficiaries/:beneficiaryId` | Remove beneficiário |
| GET | `/reports/transfers` | Agregado de transferências |
| GET | `/reports/transactions` | Agregado de transações |

Exceto por `/status`, `/auth/register` e `/auth/login`, os endpoints exigem JWT.

## Exemplos

Criar uma conta:

```bash
curl -X POST http://localhost:3000/accounts -H "Authorization: Bearer SEU_TOKEN" -H "Content-Type: application/json" -d '{"name":"João Silva","document":"12345678900"}'
```

Depositar:

```bash
curl -X POST http://localhost:3000/accounts/1/deposits -H "Authorization: Bearer SEU_TOKEN" -H "Content-Type: application/json" -d '{"amount":500}'
```

Uma resposta de saldo tem o formato:

```json
{ "accountId": 1, "accountNumber": "0001-000001", "balance": 100000, "updatedAt": "2026-01-01T00:00:00.000Z" }
```
