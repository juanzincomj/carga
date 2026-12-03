# Relatório técnico — Carga.

**Integrantes:** [preencher nomes reais]  
**GitHub:** [link real]  
**Vercel:** [link real]  
**Data de entrega:** 04/12/2026.

## 1. Problema, objetivo e escopo
Praticantes de musculação precisam organizar fichas e registrar cargas sem depender de anotações dispersas. Carga. oferece cadastro de fichas, registros por série, evolução e um assistente contextual. A IA facilita criação, adaptação e comparação; o sistema permanece utilizável sem ela.

## 2. Arquitetura
React/Next.js → API Route Handler → PostgreSQL/Neon → resposta. O backend valida entradas, autentica usuários, usa SQL parametrizado e protege os segredos. Na IA, envia pedido e contexto de fichas/exercícios, interpreta o JSON e consulta o histórico no servidor. Sugestões só são persistidas após revisão e confirmação no formulário.

## 3. Modelo relacional
![Diagrama](diagrama-banco.png)
Usuários possuem sessões, fichas e exercícios. Uma ficha possui itens com séries e repetições planejadas; o exercício é reutilizado nos registros efetivamente executados. Chaves compostas asseguram consistência do proprietário. A exclusão de ficha não apaga o histórico de exercícios. Ver `sql/schema.sql`.

## 4. Consultas e índice
JOIN: relaciona fichas, seus itens e exercícios. Agregação: calcula maior carga e volume (kg × repetições) por exercício e dia. Índice `idx_registros_usuario_exercicio_data` tem prefixo usuário/exercício e ordem data/id descendente para a última série. Execute `sql/consultas.sql` por blocos. **Inserir aqui os planos EXPLAIN reais antes/depois e explicar a mudança ou ausência dela.**

## 5. IA e limitações
A IA interpreta linguagem natural e propõe alternativas; o backend faz comparações numéricas com dados persistidos. Cargas e repetições devem ser comparadas com contexto e convenção de peso consistente. O modelo pode errar; a cota pode acabar. A aplicação não substitui profissional de educação física ou saúde. Apenas dados fictícios.

## 6. Evidências obrigatórias
Completar com capturas REAIS, legíveis, legenda, o que foi feito, como foi feito, o que comprova. Não reutilizar capturas do Entenda.

| ID | Captura exigida | Explicação a complementar após teste |
|---|---|---|
| E1 | GitHub: pastas, README e commits individuais | Divisão real do trabalho e versionamento |
| E2 | Cadastro na interface, F5 e consulta SQL do registro | Requisição POST /api/treinos ou /api/registros, tabela correspondente e persistência |
| E3 | Diagrama/tabelas com FK e JOIN com resultado real | Relações e resultado da consulta |
| E4 | SQL do índice e EXPLAIN antes/depois | Justificativa e plano real |
| E5 | Entrada e saída real da IA, sem segredo | Valor agregado, contexto, servidor, cálculos e limitações |
| E6 | Vercel aberto, celular e erro ou loading | Verificação em produção |

## 7. Testes e colaboração
Preencher os resultados efetivos conforme `VALIDACAO.md`. Registrar commits, responsáveis, datas e resultados reais. Não declarar publicação, integração ou nota antes de verificar.

## 8. Defesa (8–10 min)
0–1 min: problema e objetivo. 1–3:30: fluxo persistente. 3:30–5: IA. 5–6:30: banco e SQL. 6:30–8: GitHub, Vercel e segurança. 8–10: perguntas. Distribuir entre os três integrantes.
