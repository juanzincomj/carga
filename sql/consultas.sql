-- E2: confira a ficha e as séries que você cadastrou pela interface; use e-mail fictício.
SELECT t.id,t.nome,t.criado_em FROM treinos t JOIN usuarios u ON u.id=t.usuario_id WHERE u.email='demo@example.invalid' ORDER BY t.id DESC;
SELECT e.nome,r.data_treino,r.serie,r.carga,r.repeticoes FROM registros r JOIN exercicios e ON e.id=r.exercicio_id JOIN usuarios u ON u.id=r.usuario_id WHERE u.email='demo@example.invalid' ORDER BY r.id DESC;
-- E3: JOIN que demonstra fichas e seus exercícios associados.
SELECT t.nome AS treino,e.nome AS exercicio,te.series,te.repeticoes FROM treinos t JOIN treino_exercicios te ON te.treino_id=t.id JOIN exercicios e ON e.id=te.exercicio_id JOIN usuarios u ON u.id=t.usuario_id WHERE u.email='demo@example.invalid' ORDER BY t.id,te.ordem;
-- Segunda consulta: maior carga e volume por exercício/dia.
SELECT e.nome,r.data_treino,MAX(r.carga) AS maior_carga,SUM(r.carga*r.repeticoes) AS volume,COUNT(*) AS series FROM registros r JOIN exercicios e ON e.id=r.exercicio_id JOIN usuarios u ON u.id=r.usuario_id WHERE u.email='demo@example.invalid' GROUP BY e.nome,r.data_treino ORDER BY r.data_treino,e.nome;
-- E4: execute os blocos separadamente. Primeiro descubra os IDs da conta e exercício de teste.
SELECT u.id AS usuario_id,e.id AS exercicio_id,e.nome FROM usuarios u JOIN exercicios e ON e.usuario_id=u.id WHERE u.email='demo@example.invalid';
-- Substitua os dois valores 1 pelos IDs REAIS e use exatamente a mesma consulta antes e depois.
-- Confirme que o índice ainda não existe (não execute CREATE antes de capturar o plano inicial).
SELECT indexname FROM pg_indexes WHERE schemaname='public' AND indexname='idx_registros_usuario_exercicio_data';
EXPLAIN SELECT carga,repeticoes,data_treino FROM registros WHERE usuario_id=1 AND exercicio_id=1 ORDER BY data_treino DESC,id DESC LIMIT 1;
CREATE INDEX IF NOT EXISTS idx_registros_usuario_exercicio_data ON registros(usuario_id,exercicio_id,data_treino DESC,id DESC);
EXPLAIN SELECT carga,repeticoes,data_treino FROM registros WHERE usuario_id=1 AND exercicio_id=1 ORDER BY data_treino DESC,id DESC LIMIT 1;
-- Justificativa: prefixo de igualdade (usuário, exercício) e ordenação por data e id da consulta de última série.
-- Em tabelas pequenas, Seq Scan + Sort pode continuar sendo a escolha de menor custo. Não force o plano nem invente melhoria.
