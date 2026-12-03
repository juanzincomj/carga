# Validação no ambiente real — Carga.

Atualização: 03/12/2026. Situação baseada nos resultados informados e nas capturas existentes. Itens não comprovados não foram marcados como concluídos. Utilize dados fictícios.

## Verificações realizadas

- [x] Instalação de dependências e npm audit inicial (0 vulnerabilidades informadas naquela execução).
- [x] npm test após o redesign: 12 aprovados, 0 falhas; repetição na revisão do ZIP com 12 aprovados.
- [x] npm run build após o redesign: compilação concluída, 4/4 páginas geradas.
- [x] Cadastro/login e rejeição de credenciais incorretas; logout utilizado para testar o erro de login.
- [x] Treino A cadastrado, exibido após recarregar e consultado no banco (E2).
- [x] Registros de carga e histórico demonstrados: 35 kg em 25/11 e 40 kg em 02/12; gráfico e comparação de +5 kg (+14,29%).
- [x] Geração de ficha com IA real e sugestão de substituição em produção. A substituição sugerida não foi comprovada como salva.
- [x] Seis tabelas e seis FKs, JOIN e agregação (E3).
- [x] EXPLAIN antes/depois do índice (E4), com tabela vazia e sem medição de tempo.
- [x] Publicação Vercel e acesso à interface; responsividade visual em 400 × 642 px e erro de autenticação (E6).
- [x] Revisão dos arquivos versionados: `.env.local` ausente do ZIP; `.env.example` sem credenciais privadas.

## Verificações pendentes ou parciais

- [ ] Demonstrar edição ou exclusão de ficha com persistência e histórico preservado; a implementação existe, mas não há resultado de teste registrado.
- [ ] Testar cadastro manual de séries com cargas/repetições distintas e exclusão de série pela interface; testes unitários de séries independentes já passaram.
- [ ] Confirmar acesso por aba anônima com uma conta fictícia e testar isolamento entre duas contas.
- [ ] Conferir teclado, foco, estados vazio/loading/sucesso e diagnosticar o indicador de erro do console mostrado na captura mobile.
- [ ] Testar comportamento da aplicação quando o provedor de IA estiver indisponível; não é necessário provocar indisponibilidade em produção.
- [ ] Confirmar autorização docente para entrega e apresentação individual; defender o projeto em 8–10 minutos.

## Limitação conhecida

O registro por IA de séries com diferentes cargas/repetições em uma única solicitação apresentou erro. A estrutura atual da IA usa uma carga e repetição uniformes; o formulário manual permite valores diferentes. Esta melhoria não integra o escopo obrigatório de entrega.

As categorias E1–E6 têm capturas e explicações. A E1 comprova versionamento individual, não colaboração em trio. A auditoria não equivale a teste completo de produção ou de segurança.
