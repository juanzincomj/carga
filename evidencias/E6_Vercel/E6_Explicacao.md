# E6 — Produção e qualidade

**Legenda:** Publicação do Carga. na Vercel, teste de responsividade e tratamento de erros.

**O que foi feito:**
A aplicação foi publicada na Vercel e testada em ambiente de produção.

**Como foi feito:**
O repositório do GitHub foi integrado à Vercel, com as variáveis de ambiente configuradas para conexão com o banco de dados Neon e a API do Gemini.

Foi realizado um teste de autenticação, recuperação dos dados cadastrados anteriormente, responsividade na resolução de 400 × 642 pixels e tratamento de erro utilizando uma senha incorreta.

**O que o resultado comprova:**
A aplicação está disponível na internet, recupera dados persistidos no PostgreSQL, adapta sua interface a telas menores e apresenta mensagens de erro ao usuário.

**URL de produção:**
https://carga-gamma.vercel.app


**Versões das capturas:**

- [E6_01](E6_01_Aplicacao_Publicada.png): publicação original com a URL visível; preservada como comprovação histórica.
- [E6_02](E6_02_Responsividade.png): novo design em 400 × 642 px. A captura contém um indicador de erro no DevTools, ainda não diagnosticado; comprova o ajuste visual, não ausência de erros de execução.
- [E6_03](E6_03_Tratamento_Erro.png): novo design, autenticação recusada e mensagem de erro legível.
- [E6_04](E6_04_Dashboard_Redesign.png): captura complementar do dashboard reformulado com quatro indicadores e gráfico de carga; a barra de endereço não está visível.

Os dados exibidos devem ser usados somente para demonstração acadêmica. Para novos testes de login, utilize endereços reservados como `teste@example.invalid`.
