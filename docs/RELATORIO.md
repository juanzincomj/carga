# Relatório técnico — Carga.

*Cada quilo conta.*

**Projeto:** Carga. — Gerenciador inteligente de treinos  
**Autor:** Ronald Juan de Oliveira Pereira 
**Desenvolvimento:** Individual  
**GitHub:** https://github.com/juanzincomj/carga  
**Vercel:** https://carga-gamma.vercel.app  
**Data de entrega:** 04/12/2026

## 1. Problema, objetivo e escopo

Praticantes de musculação frequentemente utilizam anotações dispersas para organizar seus treinos e acompanhar a evolução das cargas, dificultando a consulta ao histórico de desempenho.

O Carga. foi desenvolvido com o objetivo de centralizar essas informações em uma aplicação simples, intuitiva e responsiva.

O sistema permite criar fichas de treino, cadastrar exercícios, registrar séries, cargas e repetições, consultar o histórico e acompanhar a evolução individual.

A inteligência artificial auxilia na criação e adaptação de treinos, na substituição de exercícios e na interpretação de registros em linguagem natural. As funcionalidades essenciais permanecem disponíveis independentemente da IA.

## 2. Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| React | Desenvolvimento da interface |
| Next.js | Estrutura da aplicação e backend |
| JavaScript | Lógica de programação |
| CSS | Estilização e responsividade |
| PostgreSQL | Banco de dados relacional |
| Neon | Hospedagem do banco de dados |
| Google Gemini | Inteligência artificial |
| Git | Controle de versão |
| GitHub | Armazenamento do código-fonte |
| Vercel | Hospedagem da aplicação |
| Node.js | Ambiente de execução |

## 3. Arquitetura da aplicação

A aplicação utiliza uma arquitetura integrada entre frontend, backend, banco de dados e inteligência artificial.

O fluxo principal funciona da seguinte maneira:

1. O usuário realiza uma ação na interface React.
2. A interface envia uma requisição ao backend.
3. O servidor valida os dados e verifica a autenticação.
4. O backend executa consultas parametrizadas no PostgreSQL.
5. O banco retorna as informações solicitadas.
6. A interface apresenta o resultado ao usuário.

Nas funcionalidades inteligentes, o backend envia a solicitação e o contexto necessário à API do Google Gemini. A resposta é interpretada e validada antes de ser apresentada.

Nenhuma sugestão da IA é armazenada sem revisão e confirmação do usuário.

## 4. Funcionalidades

O sistema possui cinco áreas funcionais principais:

**Início:** apresenta informações gerais sobre fichas, dias registrados e séries realizadas.

**Treinos:** permite criar, editar, consultar e excluir fichas de treino.

**Registros:** permite cadastrar séries individuais, informando exercício, data, carga e repetições.

**Evolução:** apresenta o histórico de desempenho e a evolução das cargas.

**Assistente:** permite criar e adaptar treinos, sugerir substituições de exercícios e interpretar solicitações relacionadas ao histórico individual.

A aplicação possui também cadastro e autenticação de usuários.

## 5. Modelo relacional

O banco de dados foi implementado em PostgreSQL e hospedado no Neon.

A estrutura possui seis tabelas:

| Tabela | Finalidade |
|---|---|
| usuarios | Armazenamento das contas |
| sessoes | Controle das sessões de autenticação |
| exercicios | Cadastro dos exercícios |
| treinos | Armazenamento das fichas |
| treino_exercicios | Associação entre fichas e exercícios |
| registros | Histórico de séries, cargas e repetições |

Foram verificadas seis chaves estrangeiras, sendo três compostas.

As chaves estrangeiras compostas garantem a consistência dos relacionamentos entre exercícios, fichas, registros e seus respectivos proprietários.

Também foi implementada a exclusão em cascata nos relacionamentos definidos pelo esquema.

A exclusão de uma ficha não elimina automaticamente o histórico de desempenho dos exercícios.

### 5.1. Diagrama do banco

![Diagrama relacional do Carga.](diagrama-banco.png)

O script de criação do banco está disponível em `sql/schema.sql`.

## 6. Consultas SQL

### 6.1. Consulta JOIN

Foi realizada uma consulta relacionando as tabelas treinos, treino_exercicios e exercicios.

```sql
SELECT
    t.nome AS treino,
    e.nome AS exercicio
FROM treinos t
JOIN treino_exercicios te ON te.treino_id = t.id
JOIN exercicios e ON e.id = te.exercicio_id
WHERE t.id = 2;
```

A consulta retornou quatro exercícios associados ao Treino A:

- Crucifixo na máquina.
- Supino inclinado com halteres.
- Supino reto com barra.
- Tríceps testa com barra W.

O resultado demonstra o funcionamento dos relacionamentos entre as tabelas.

### 6.2. Consulta com agregação

Foi realizada uma consulta para identificar a maior carga, o volume total e a quantidade de séries por exercício e data.

```sql
SELECT
    e.nome AS exercicio,
    r.data_treino,
    MAX(r.carga) AS maior_carga,
    SUM(r.carga * r.repeticoes) AS volume_total,
    COUNT(*) AS total_series
FROM registros r
JOIN exercicios e ON e.id = r.exercicio_id
WHERE r.usuario_id = 1
GROUP BY e.nome, r.data_treino
ORDER BY r.data_treino, e.nome;
```

Resultados obtidos para o supino reto com barra:

| Data | Maior carga | Volume total | Séries |
|---|---:|---:|---:|
| 25/11/2026 | 35 kg | 1.260 kg × reps | 3 |
| 02/12/2026 | 40 kg | 480 kg × reps | 1 |

A consulta demonstrou a utilização das funções MAX, SUM e COUNT, além de agrupamento, filtragem e ordenação.

## 7. Indexação e otimização

Foi criado um índice composto para facilitar a recuperação do registro mais recente de determinado exercício.

### 7.1. Consulta analisada

```sql
EXPLAIN
SELECT carga, repeticoes, data_treino
FROM registros
WHERE usuario_id = 1
AND exercicio_id = 3
ORDER BY data_treino DESC, id DESC
LIMIT 1;
```

### 7.2. Criação do índice

```sql
CREATE INDEX IF NOT EXISTS idx_registros_usuario_exercicio_data
ON registros(usuario_id, exercicio_id, data_treino DESC, id DESC);
```

O índice foi escolhido por utilizar as colunas de filtragem e ordenação da consulta.

### 7.3. Comparação dos planos de execução

| Operação | Antes | Depois |
|---|---|---|
| Seq Scan | Presente | Ausente |
| Sort | Presente | Ausente |
| Index Scan | Ausente | Presente |
| Limit | Presente | Presente |

Antes da criação do índice, o PostgreSQL utilizava uma varredura sequencial seguida de ordenação.

Após a criação, o planejador passou a utilizar o índice composto, eliminando a necessidade de uma operação de ordenação separada.

O resultado demonstra uma mudança na estrutura do plano de execução. A comparação original ocorreu antes da inserção dos registros, com a tabela vazia. Foi utilizado EXPLAIN, e não EXPLAIN ANALYZE: não houve medição de tempo de execução nem comprovação de ganho de desempenho em uma tabela populada.

## 8. Inteligência artificial

A aplicação utiliza a API real do Google Gemini.

A IA interpreta solicitações em linguagem natural e auxilia nas seguintes atividades:

- Criação de fichas de treino.
- Adaptação de treinos.
- Sugestão de exercícios alternativos.
- Interpretação de registros de desempenho.
- Consulta e comparação do histórico individual.

Durante os testes, foi solicitada a criação de um treino de peito e tríceps com quatro exercícios e três séries de 10 a 12 repetições.

No teste inicial, o assistente gerou uma ficha correspondente aos critérios informados, posteriormente revisada e armazenada como Treino A. As capturas atualizadas da E5 mostram uma nova sugestão intitulada Peito e Tríceps, com quatro exercícios de 3 × 12, disponível para revisão; não é necessário salvar outra ficha para demonstrar a integração.

Também foi testada, em produção, a sugestão de substituição do supino reto com barra. A IA apresentou alternativas e explicou suas diferenças.

As comparações numéricas de desempenho são realizadas pelo sistema com base nos registros armazenados, evitando depender da IA para os cálculos.

### 8.1. Limitações

A inteligência artificial pode apresentar respostas imprecisas ou incompatíveis com a estrutura esperada pela aplicação.

Durante os testes, foi identificada uma dificuldade na interpretação de mensagens contendo várias séries com cargas e repetições diferentes. O formato atual da resposta de registro da IA utiliza uma carga, uma quantidade de séries e uma repetição por série; o formulário manual suporta valores independentes por série.

Como alternativa, o usuário pode registrar as séries manualmente.

A melhoria dessa interpretação foi identificada como uma possibilidade de evolução futura.

A aplicação não substitui a orientação de profissionais de educação física ou saúde.

## 9. Segurança

Foram adotadas medidas para proteger os dados e as credenciais:

- Autenticação de usuários.
- Armazenamento protegido de senhas por hash.
- Validação de informações no backend.
- Consultas SQL parametrizadas.
- Controle de acesso aos registros individuais.
- Variáveis de ambiente para credenciais.
- Exclusão do arquivo .env.local do versionamento Git.

A conexão do banco de dados e a chave da API de inteligência artificial são utilizadas pelo servidor e não devem ser disponibilizadas publicamente.

A aplicação foi desenvolvida para demonstração acadêmica, com orientação de utilização de dados fictícios.

## 10. Testes e validação

Foram executados testes unitários e verificações funcionais durante o desenvolvimento.

| Verificação | Resultado |
|---|---|
| Testes unitários | 12 aprovados |
| Falhas nos testes unitários | 0 |
| npm audit | 0 vulnerabilidades na execução inicial informada |
| Build de produção | Concluído |
| Cadastro e autenticação | Funcionando |
| Criação de fichas | Funcionando |
| Registro de cargas | Funcionando |
| Armazenamento no PostgreSQL | Confirmado |
| Consulta JOIN | Validada |
| Consulta com agregação | Validada |
| Índice e EXPLAIN | Validados |
| Geração de treinos pela IA | Validada |
| IA em produção | Validada |
| Responsividade | Verificada em 400 × 642 pixels |
| Tratamento de erro de login | Validado |
| Deploy na Vercel | Concluído |

Após o redesign, `npm run build` compilou com sucesso e gerou 4/4 páginas; `npm test` retornou 12 aprovações e zero falhas. A revisão do ZIP também repetiu os 12 testes com sucesso. Esses testes não substituem a validação integrada em produção. A verificação completa por teclado, o isolamento entre duas contas e alguns cenários de edição/exclusão não têm comprovação registrada. Há ainda um indicador de erro no console durante a captura mobile cuja origem não foi diagnosticada.

Os testes unitários abrangem autenticação, validação de fichas, séries independentes, validação de números, datas, identificadores, comparações de cargas e interpretação das estruturas retornadas pela IA.

## 11. Evidências obrigatórias

As capturas e suas respectivas explicações técnicas estão organizadas na pasta evidencias do repositório.

### E1 — Projeto e histórico

Comprovação da publicação do código-fonte no GitHub, estrutura de pastas, README e histórico de versionamento individual.

Arquivos: [E1_GitHub](../evidencias/E1_GitHub/)

### E2 — Persistência

Cadastro de uma ficha pela interface, verificação dos dados armazenados no PostgreSQL e recuperação da ficha cadastrada.

O cadastro utiliza uma requisição `POST /api/treinos` ao backend, responsável pela persistência na tabela treinos e pela associação dos exercícios.

Arquivos: [E2_Persistencia](../evidencias/E2_Persistencia/)

### E3 — Integridade e SQL

Comprovação da existência de seis tabelas, seis chaves estrangeiras, consulta JOIN e consulta com agregação.

Arquivos: [E3_Integridade_SQL](../evidencias/E3_Integridade_SQL/)

### E4 — Índice e plano de execução

Comparação dos planos EXPLAIN antes e depois da criação do índice composto, acompanhada da justificativa técnica.

Arquivos: [E4_Indice_EXPLAIN](../evidencias/E4_Indice_EXPLAIN/)

### E5 — Inteligência artificial real

Comprovação da integração com a API do Google Gemini por meio da solicitação e geração de uma ficha personalizada.

Arquivos: [E5_IA](../evidencias/E5_IA/)

### E6 — Produção e qualidade

Comprovação da publicação na Vercel, recuperação dos dados persistidos, responsividade e tratamento de erros de autenticação. A captura E6_01 registra a URL na versão anterior; a captura complementar E6_04 registra o dashboard reformulado, sem a barra de endereço. As capturas E6_02 e E6_03 mostram o novo visual.

Arquivos: [E6_Vercel](../evidencias/E6_Vercel/)

## 12. Versionamento e desenvolvimento

O projeto foi desenvolvido individualmente, com auxílio de inteligência artificial na implementação e documentação.

O Git foi utilizado para controle de versão e o GitHub para armazenamento do código-fonte.

O primeiro commit foi registrado com o identificador 767ee25 e a mensagem “feat: implementacao inicial do sistema Carga”.

O redesign foi registrado no commit `64b3b4a`, na branch `redesign`, e integrado à `main`. O commit `3feb056` reúne a atualização de documentação E6; o ZIP revisado corresponde ao commit `380a1b193d2229439acdec8d3bc252a3412bcf6f`.

Por se tratar de desenvolvimento individual, não houve divisão de atividades nem commits de outros integrantes, constituindo uma ressalva em relação ao requisito de colaboração previsto no edital. A autorização para entrega e defesa individual deve ser confirmada com os docentes.

## 13. Publicação

A aplicação foi publicada na Vercel mediante integração com o repositório GitHub.

As variáveis de ambiente foram configuradas para permitir a conexão com o banco PostgreSQL hospedado no Neon e com a API do Google Gemini.

A versão publicada foi testada, confirmando o acesso à aplicação, a recuperação dos treinos cadastrados e o funcionamento do assistente inteligente.

**Aplicação:** https://carga-gamma.vercel.app

**Código-fonte:** https://github.com/juanzincomj/carga

## 14. Conclusão

O desenvolvimento do Carga. demonstrou a integração entre frontend, backend, banco de dados relacional e inteligência artificial em uma aplicação com finalidade prática.

O sistema permite organizar fichas de treino, registrar o desempenho e acompanhar a evolução individual, utilizando a inteligência artificial como ferramenta complementar.

O projeto também permitiu aplicar conceitos de desenvolvimento web, modelagem relacional, integridade referencial, consultas SQL, indexação, segurança, testes, versionamento e publicação em ambiente de produção.

Como possibilidade de evolução futura, destaca-se o aprimoramento da interpretação de registros com diferentes cargas e repetições em uma única solicitação.
