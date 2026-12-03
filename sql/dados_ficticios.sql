-- Conta exclusivamente fictícia: demo@example.invalid / CargaDemo123!
-- Opcional: execute após schema.sql, no banco exclusivo do Carga.
BEGIN;
INSERT INTO usuarios(nome,email,senha_hash) VALUES('Pessoa Exemplo','demo@example.invalid','0da4e9c03eb4782d0e9e40096c7724dc:eea6df39b617c7b664fd49cb1dd9c058efa15e2cbf58f5d3cfaa5691ed5c297514ad66ecd703db72bafd65f2894a0bb3df15b4adb0eb234d3a92c16e49e6c180') ON CONFLICT(email) DO NOTHING;
INSERT INTO exercicios(usuario_id,nome,chave) SELECT id,'Supino reto','supino reto' FROM usuarios WHERE email='demo@example.invalid' ON CONFLICT(usuario_id,chave) DO NOTHING;
INSERT INTO treinos(usuario_id,nome) SELECT u.id,'Peito — demonstração' FROM usuarios u WHERE email='demo@example.invalid' AND NOT EXISTS(SELECT 1 FROM treinos t WHERE t.usuario_id=u.id AND t.nome='Peito — demonstração');
INSERT INTO treino_exercicios(usuario_id,treino_id,exercicio_id,series,repeticoes,ordem) SELECT u.id,t.id,e.id,3,12,1 FROM usuarios u JOIN treinos t ON t.usuario_id=u.id JOIN exercicios e ON e.usuario_id=u.id WHERE u.email='demo@example.invalid' AND t.nome='Peito — demonstração' AND e.chave='supino reto' ON CONFLICT(treino_id,ordem) DO NOTHING;
INSERT INTO registros(usuario_id,exercicio_id,data_treino,serie,repeticoes,carga) SELECT u.id,e.id,v.dia,1,12,v.carga FROM usuarios u JOIN exercicios e ON e.usuario_id=u.id CROSS JOIN (VALUES(DATE '2026-11-10',30),(DATE '2026-11-17',35),(DATE '2026-11-24',35)) v(dia,carga) WHERE u.email='demo@example.invalid' AND e.chave='supino reto' AND NOT EXISTS(SELECT 1 FROM registros r WHERE r.usuario_id=u.id AND r.exercicio_id=e.id AND r.data_treino=v.dia AND r.serie=1);
COMMIT;
