# Carga. — Cada quilo conta.

**Organize seus treinos. Registre suas cargas. Acompanhe sua evolução.**

O Carga. é uma aplicação de gerenciamento de treinos de musculação, desenvolvida como projeto integrador das disciplinas de Desenvolvimento Web para IA e Banco de Dados.

Seu objetivo é facilitar a organização de fichas de treino e o acompanhamento do desempenho individual, utilizando inteligência artificial como ferramenta auxiliar.

## Acesse a aplicação

- **Aplicação:** https://carga-gamma.vercel.app
- **Repositório:** https://github.com/juanzincomj/carga
- **Relatório técnico:** [Acessar relatório](docs/RELATORIO.md)

## Funcionalidades

- Cadastro e autenticação de usuários.
- Criação, edição e exclusão de fichas de treino.
- Cadastro e organização de exercícios.
- Registro individual de séries, cargas e repetições.
- Histórico de desempenho.
- Gráficos de evolução de cargas.
- Assistente inteligente integrado ao Google Gemini.
- Sugestões de substituição e adaptação de exercícios.
- Comparação de desempenho com registros anteriores.
- Interface responsiva com identidade visual escura e verde.

## Inteligência artificial

O assistente utiliza a API do Google Gemini para interpretar solicitações em linguagem natural.

Exemplos de utilização:

- "Quero um treino de peito e tríceps de 45 minutos."
- "Peguei 40 kg no supino reto. Quanto evoluí?"
- "Estou fazendo muito supino reto. Quero outro exercício com foco semelhante."
- "Quero adaptar meu treino para utilizar apenas halteres."
- "Fiz três séries de 12 repetições com 35 kg."

As comparações numéricas são calculadas pelo backend com base no histórico armazenado no PostgreSQL.

As sugestões da IA precisam ser revisadas e confirmadas pelo usuário antes de serem salvas.

As funcionalidades essenciais continuam disponíveis sem a utilização da inteligência artificial.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| React | Interface |
| Next.js | Frontend e backend |
| JavaScript | Lógica da aplicação |
| CSS | Estilização e responsividade |
| Node.js | Ambiente de execução |
| PostgreSQL | Banco de dados |
| Neon | Hospedagem do banco |
| Google Gemini | Inteligência artificial |
| Git e GitHub | Versionamento |
| Vercel | Hospedagem da aplicação |

## Arquitetura

Interface React → API Next.js → PostgreSQL/Neon → Resposta ao usuário.

Nas funcionalidades de inteligência artificial, o backend realiza a comunicação com a API do Gemini, valida a resposta e apresenta as sugestões na interface.

## Banco de dados

O sistema utiliza seis tabelas relacionais:

- `usuarios`
- `sessoes`
- `exercicios`
- `treinos`
- `treino_exercicios`
- `registros`

A estrutura possui seis chaves estrangeiras, incluindo três compostas, além de restrições de integridade.

![Diagrama relacional](docs/diagrama-banco.png)

Foram implementadas consultas JOIN, consultas com agregação e um índice composto para facilitar a recuperação dos registros mais recentes de cada exercício.

O teste com EXPLAIN demonstrou a substituição de Seq Scan e Sort por Index Scan após a criação do índice, sem medição específica de ganho de tempo.

## Estrutura do projeto

- `app/` — Interface e rotas da API.
- `lib/` — Autenticação, validações e integração com IA.
- `sql/` — Scripts do banco e consultas.
- `tests/` — Testes unitários.
- `docs/` — Documentação técnica.
- `evidencias/` — Comprovações do funcionamento.

## Instalação local

### Pré-requisitos

- Node.js e npm.
- Banco PostgreSQL no Neon.
- Chave de API do Google Gemini.

### Configuração

1. Clone o repositório:

```bash
git clone https://github.com/juanzincomj/carga.git
cd carga
```

2. Instale as dependências:

```bash
npm install
```

3. Crie um banco de dados no Neon e execute o arquivo `sql/schema.sql` no SQL Editor.

4. Crie o arquivo de variáveis de ambiente:

```powershell
Copy-Item .env.example .env.local
```

5. Configure as variáveis:

```env
DATABASE_URL=
AI_API_KEY=
AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
AI_MODEL=gemini-3.5-flash-lite
```

Utilize suas próprias credenciais e um modelo disponível na sua conta. Nunca compartilhe ou versione o arquivo `.env.local`.

6. Inicie a aplicação:

```bash
npm run dev
```

Acesse http://localhost:3000.

7. Para utilizar o índice adicional, execute seu comando CREATE INDEX disponível em `sql/consultas.sql`. Para reproduzir a evidência de otimização, execute os blocos EXPLAIN antes e depois separadamente.

## Testes

Para executar os testes unitários:

```bash
npm test
```

Para verificar vulnerabilidades nas dependências:

```bash
npm audit
```

Para gerar o build de produção:

```bash
npm run build
```

### Resultados obtidos

| Verificação | Resultado |
|---|---|
| Testes unitários | 12 aprovados |
| Falhas | 0 |
| Vulnerabilidades detectadas pelo npm audit | 0 |
| Build de produção | Concluído |
| Persistência no banco | Validada |
| Consultas SQL | Validadas |
| Índice e EXPLAIN | Validados |
| Integração com IA | Validada |
| Responsividade | Validada em 400 × 642 pixels |
| Tratamento de erro de login | Validado |
| Publicação na Vercel | Concluída |
| IA em produção | Validada |

## Segurança

- Senhas protegidas por hash com scrypt e sal aleatório.
- Sessões autenticadas e cookies HttpOnly.
- Cookies Secure em produção.
- Consultas SQL parametrizadas.
- Validação de entradas no backend.
- Controle de acesso aos dados individuais.
- Credenciais protegidas por variáveis de ambiente.
- Operações destrutivas protegidas por autenticação e confirmação.

A aplicação possui finalidade acadêmica. Não inclui recuperação de senha ou limitação distribuída de requisições. Utilize dados fictícios nos testes.

## Evidências do projeto

| Evidência | Documentação |
|---|---|
| E1 — GitHub e versionamento individual | [Acessar](evidencias/E1_GitHub/) |
| E2 — Persistência | [Acessar](evidencias/E2_Persistencia/) |
| E3 — Integridade e SQL | [Acessar](evidencias/E3_Integridade_SQL/) |
| E4 — Índice e EXPLAIN | [Acessar](evidencias/E4_Indice_EXPLAIN/) |
| E5 — Inteligência artificial | [Acessar](evidencias/E5_IA/) |
| E6 — Produção e qualidade | [Acessar](evidencias/E6_Vercel/) |

## Limitações e melhorias futuras

Durante os testes, foi identificada uma dificuldade na interpretação de solicitações contendo várias séries com cargas e repetições diferentes em uma única mensagem.

O registro manual permanece disponível como alternativa.

A inteligência artificial pode apresentar imprecisões e está sujeita aos limites de utilização da API.

O assistente não mantém uma conversa contínua entre solicitações. O usuário deve informar o exercício e o contexto necessário em cada mensagem.

O Carga. não substitui a orientação de profissionais de educação física ou saúde.

## Desenvolvimento

Projeto desenvolvido individualmente, com auxílio de inteligência artificial na implementação e documentação.

Não houve divisão de tarefas ou commits de outros integrantes, constituindo uma ressalva em relação ao requisito de colaboração do edital.

**Carga. — Cada quilo conta.**