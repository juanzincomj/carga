# Carga. — Cada quilo conta.

Organizador de fichas de musculação e histórico de séries. O objetivo é permitir que praticantes registrem suas cargas e acompanhem a evolução sem depender de anotações dispersas. A IA facilita a criação/adaptação de fichas, a substituição de exercícios e a interpretação de registros em linguagem natural. Nenhuma sugestão é gravada sem revisão e confirmação.

## Equipe
Preencher os três nomes e contribuições reais antes da entrega. Não atribuir commits ou tarefas fictícias.

## Stack
React/Next.js (Route Handlers), Node.js, PostgreSQL/Neon, Gemini (API compatível com chat completions), GitHub e Vercel. Interface escura com verde-esmeralda. Não inclui pagamentos, alimentação, rede social ou prescrição clínica.

## Instalação (Windows / PowerShell)
1. Extraia o ZIP e abra a pasta `carga` no VS Code (a que contém `package.json`).
2. Execute `npm install` e `npm audit`; confira os resultados reais. `npm test` roda os testes unitários.
3. Crie um **novo banco** chamado `carga` no Neon, separado do Entenda. Se necessário, selecione outro projeto/branch. No SQL Editor, confirme o banco correto e execute somente `sql/schema.sql`. Não execute o índice agora.
4. Execute `Copy-Item .env.example .env.local`. Preencha DATABASE_URL com a conexão do banco Carga e AI_API_KEY com a chave Gemini já usada no Entenda. Mantenha AI_BASE_URL e AI_MODEL iguais aos valores que funcionaram na sua configuração anterior (o exemplo usa gemini-3.5-flash-lite; disponibilidade e cota variam). Nunca compartilhe valores privados.
5. Execute opcionalmente `sql/dados_ficticios.sql` no SQL Editor, no banco Carga. Conta de demonstração: `demo@example.invalid` / `CargaDemo123!`. **Não publique a conta de senha conhecida**: em produção, cadastre uma conta fictícia pela própria interface com senha nova e privada; use o seed apenas em banco/ambiente de demonstração controlado. Se o mesmo banco de desenvolvimento for usado no deploy, remova antes a conta demo (`DELETE FROM usuarios WHERE email='demo@example.invalid';`), o que também remove seus dados em cascata. Nesse caso, crie e use uma outra conta fictícia desde o início para as evidências que devem persistir em produção.
6. Execute `npm run dev`, abra http://localhost:3000. Se o projeto Entenda estiver rodando, encerre-o antes ou acesse a porta indicada pelo terminal.
7. Execute `npm run build` após parar o servidor dev. O resultado de build deve ser verificado no seu computador.

## Fluxo principal
Cadastre uma conta fictícia. Em Treinos, crie uma ficha (ex. Peito A) com Supino reto, 3 séries de 12. Salve e recarregue. Em Registros, registre cargas distintas por série, por exemplo 35 kg x 12. Em Evolução, selecione Supino reto. No assistente, escreva “Peguei 40 kg no supino reto, 12 repetições.” O modelo interpreta o pedido, o backend busca a última série com aquele exercício e calcula a diferença. Revise antes de salvar. Em seguida, solicite “Quero substituir o supino reto por um exercício semelhante” e revise a ficha escolhida. Para cadastro de peso por lado vs total, use sempre a mesma convenção; nomes distinguem variações. O gráfico mostra a maior carga por dia, não uma estimativa de força.

## Arquitetura e segurança
Browser React -> fetch /api -> Route Handler autenticado -> PostgreSQL via consultas parametrizadas ou provedor IA no servidor. Senhas com scrypt e sal aleatório, sessões opacas com hash no banco, cookies HttpOnly/SameSite e Secure em produção. As consultas são restritas ao usuário; FKs compostas evitam referências cruzadas. Formulários validados também no servidor. Operações destrutivas protegidas pela sessão e confirmação. As variáveis privadas não entram no Git. Sem rate limiting distribuído ou recuperação de senha: projeto acadêmico, não serviço de produção comercial.

IA: recebe somente o pedido e contexto de nomes/fichas do usuário, não senha, e-mail ou token. Interpreta intenção, sugere alternativas/treinos e devolve JSON validado. Histórico e comparação são calculados pela API do sistema, não pelo modelo. A comparação usa a última série até a data local informada, e exibe as repetições; se a carga anterior for zero não calcula percentual. Registros inexistentes não geram comparações fictícias. O assistente pode errar, não é orientação médica/física profissional. Registros manuais funcionam sem IA. O modelo não mantém conversa entre solicitações; informe exercício e contexto em cada pedido. Histórico recente mostra até 300 séries; gráfico até 30 datas registradas, com tabela completa do exercício. Dados em kg com convenção de medida consistente.

## SQL / evidências
- `sql/schema.sql`: seis tabelas; PK/FK, CHECK e UNIQUE. Não inclui índice adicional.
- `sql/dados_ficticios.sql`: seed opcional, exclusivamente fictício.
- `sql/consultas.sql`: JOIN, agregação e índice com EXPLAIN antes/depois. Substitua e-mail e IDs pelos dados fictícios usados. Não execute o arquivo inteiro antes do print inicial.
- `docs/diagrama-banco.png`: diagrama relacional. `docs/RELATORIO.md`: relatório-base a completar. `docs/VALIDACAO.md`: roteiro de testes reais. `evidencias/`: organização das seis categorias exigidas.

## Publicação
Crie um repositório GitHub único, com commits reais dos três integrantes e acesso aos docentes. Verifique `git status` antes de adicionar arquivos; `.env.local`, `.next` e `node_modules` não devem aparecer. Importe no Vercel, configure DATABASE_URL, AI_API_KEY, AI_BASE_URL e AI_MODEL em Environment Variables, faça deploy e valide no link público. Use apenas dados fictícios. Não há publicação feita por este ZIP. Complete os links, evidências reais e apresentação de 8–10 minutos.
