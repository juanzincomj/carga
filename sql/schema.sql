-- Execute em um BANCO NOVO, exclusivo do Carga. Não execute no banco do Entenda.
BEGIN;
CREATE TABLE IF NOT EXISTS usuarios (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 nome VARCHAR(100) NOT NULL, email VARCHAR(254) NOT NULL UNIQUE,
 senha_hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessoes (
 token_hash TEXT PRIMARY KEY, usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
 expira_em TIMESTAMPTZ NOT NULL
);
CREATE TABLE IF NOT EXISTS exercicios (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
 nome VARCHAR(100) NOT NULL CHECK (length(trim(nome))>0),
 chave VARCHAR(150) NOT NULL,
 UNIQUE(usuario_id,chave), UNIQUE(id,usuario_id)
);
CREATE TABLE IF NOT EXISTS treinos (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
 nome VARCHAR(100) NOT NULL CHECK(length(trim(nome))>0),
 criado_em TIMESTAMPTZ NOT NULL DEFAULT now(), UNIQUE(id,usuario_id)
);
CREATE TABLE IF NOT EXISTS treino_exercicios (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 usuario_id BIGINT NOT NULL,
 treino_id BIGINT NOT NULL, exercicio_id BIGINT NOT NULL,
 series INTEGER NOT NULL CHECK(series BETWEEN 1 AND 20),
 repeticoes INTEGER NOT NULL CHECK(repeticoes BETWEEN 1 AND 100),
 ordem INTEGER NOT NULL CHECK(ordem BETWEEN 1 AND 20),
 FOREIGN KEY(treino_id,usuario_id) REFERENCES treinos(id,usuario_id) ON DELETE CASCADE,
 FOREIGN KEY(exercicio_id,usuario_id) REFERENCES exercicios(id,usuario_id) ON DELETE CASCADE,
 UNIQUE(treino_id,ordem)
);
CREATE TABLE IF NOT EXISTS registros (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 usuario_id BIGINT NOT NULL,
 exercicio_id BIGINT NOT NULL,
 data_treino DATE NOT NULL,
 serie INTEGER NOT NULL CHECK(serie BETWEEN 1 AND 20),
 repeticoes INTEGER NOT NULL CHECK(repeticoes BETWEEN 1 AND 100),
 carga NUMERIC(7,2) NOT NULL CHECK(carga BETWEEN 0 AND 2000),
 criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
 FOREIGN KEY(exercicio_id,usuario_id) REFERENCES exercicios(id,usuario_id) ON DELETE CASCADE
);
COMMIT;
-- O índice de desempenho NÃO está aqui: veja sql/consultas.sql para EXPLAIN antes/depois.
