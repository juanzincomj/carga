# E2 — Persistência dos dados

**Legenda:** Cadastro de uma ficha de treino pela interface do Carga. e verificação dos dados no PostgreSQL.

**O que foi feito:**
Foi cadastrada uma ficha denominada Treino A pela interface da aplicação.

**Como foi feito:**
A interface enviou uma requisição `POST /api/treinos` ao backend, responsável por armazenar a ficha em `treinos`, os exercícios em `exercicios` e os vínculos em `treino_exercicios` no PostgreSQL. Após atualizar a página com F5, foi executada a consulta SELECT * FROM treinos no Neon.

**O que o resultado comprova:**
A ficha permanece armazenada na tabela treinos mesmo após o recarregamento da página, demonstrando a persistência real dos dados.
