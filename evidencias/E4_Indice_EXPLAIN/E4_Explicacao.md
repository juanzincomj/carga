# E4 — Índice e plano de execução

**Legenda:** Comparação dos planos de execução antes e depois da criação de um índice composto no PostgreSQL.

**O que foi feito:**
Foi criado um índice composto para otimizar a consulta que busca o registro mais recente de determinado exercício de um usuário.

**Como foi feito:**
Executamos o comando EXPLAIN antes da criação do índice, identificando as operações Seq Scan, Sort e Limit. Em seguida, criamos o índice utilizando o seguinte comando SQL:

CREATE INDEX IF NOT EXISTS idx_registros_usuario_exercicio_data
ON registros(usuario_id, exercicio_id, data_treino DESC, id DESC);

Após a criação, executamos novamente a mesma consulta com EXPLAIN.

**Justificativa do índice:**
O índice foi criado para facilitar a recuperação dos registros mais recentes de carga, funcionalidade utilizada no acompanhamento da evolução e nas comparações de desempenho do assistente Carga.

**O que o resultado comprova:**
O PostgreSQL passou a utilizar Index Scan no lugar de Seq Scan, eliminando a necessidade da operação Sort separada. Isso demonstra que o índice foi utilizado pelo planejador e otimizou a estrutura do plano de execução. Não foram realizadas medições específicas de ganho de tempo.

**Limitação do teste:** a comparação original foi realizada antes de inserir os registros, com a tabela `registros` vazia. O EXPLAIN mostra o plano estimado, não o tempo real. O resultado não garante que o índice seja escolhido com qualquer volume de dados, nem demonstra ganho de velocidade. Um teste adicional com dados fictícios em volume maior e EXPLAIN ANALYZE seria necessário para medir desempenho.
