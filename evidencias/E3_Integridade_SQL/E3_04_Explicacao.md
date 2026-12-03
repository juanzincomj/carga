# E3.04 — Consulta SQL com agregação

**Legenda:** Consulta de desempenho por exercício e data de treino.

**O que foi feito:**
Foi realizada uma consulta SQL para identificar a maior carga, o volume total e a quantidade de séries realizadas.

**Como foi feito:**
Utilizamos JOIN para relacionar as tabelas registros e exercicios, as funções de agregação MAX, SUM e COUNT, além de GROUP BY e ORDER BY para agrupar e ordenar os resultados.

**O que o resultado comprova:**
A consulta recuperou corretamente os dados registrados na aplicação, identificando uma carga máxima de 35 kg no dia 25/11/2026 e de 40 kg no dia 02/12/2026. Também calculou corretamente o volume e a quantidade de séries de cada dia.

Isso demonstra a utilização de consultas SQL relevantes para o acompanhamento do desempenho do usuário.