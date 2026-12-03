# E3.02 — Verificação das chaves estrangeiras

**Legenda:** Verificação dos relacionamentos entre as tabelas do banco de dados do Carga.

**O que foi feito:**
Foram identificadas seis chaves estrangeiras, sendo três delas compostas.

**Como foi feito:**
Foi realizada uma consulta ao catálogo pg_constraint do PostgreSQL para identificar as restrições e os relacionamentos existentes.

**O que o resultado comprova:**
O banco possui integridade referencial entre suas tabelas. As chaves estrangeiras compostas garantem que os exercícios, treinos e registros relacionados pertençam ao mesmo usuário. Também foi identificada a utilização de exclusão em cascata (ON DELETE CASCADE).

A estrutura supera o requisito mínimo de duas chaves estrangeiras estabelecido pelo edital.