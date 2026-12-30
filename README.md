# Cofre Duplo

Controle financeiro simples (Pessoal e Empresa). HTML, CSS e JS puros, PWA.

- `npm start` abre local (npx serve)
- `npm run lint` e `npm test`

## Etapas
- v0.01: protótipo base (saldo livre, projetos, conferir saldo)
- v0.02: dados salvos no aparelho, comeco zerado, exportar backup e apagar tudo (use #demo na URL para ver dados de exemplo)
- v0.03: login (e-mail e senha), sincronizacao com Firebase, uso offline (lancamentos sobem quando voltar a internet)
- v0.04: login com Google e icones PNG para instalar no celular
- v0.05: logo nova (monograma CD)
- v0.06: aba Contas (contas do mes, pagas e a pagar, parcelas) e saldo livre descontando o que falta pagar
- v0.07: tela Hoje mostra o saldo na conta (igual ao banco); contas a pagar e sobra ficam como informacao
- v0.08: Hoje mostra os proximos 3 dias de contas; + Nova conta visivel; tipos Fixa/Temporaria/Parcelada; Historico mostra para onde foi o dinheiro
- v0.09: editar e excluir lancamentos (com desfazer), categorias novas digitadas e lembradas
- v0.10: categorias editaveis (adicionar, renomear, remover) por espaco, para saidas e entradas
- v0.11: versao visivel no app, botao Buscar atualizacao, sem cache velho no celular (headers e service worker)
- v0.12: transferencia visivel nos dois lados, data editavel, categorias sem duplicar, card de gastos redesenhado, janela so fecha no X e trava a rolagem
- v0.13: projetos completos (tela do projeto, guardar, retirar, editar, excluir)
- v0.14: topo fixo, Pessoal e Empresa lado a lado no computador, categoria em janela de escolha, teclado numerico no computador
- v0.15: corrige tela preta (nome top conflitava com o navegador)
- v0.16: janela centralizada no computador, Esc fecha a janela, Contas e Historico lado a lado
- v0.17: card de gastos do mes separado em cartoes, contas fixas, parcelas, temporarias e dia a dia
- v0.18: parcelada que comeca no meio ignora as parcelas anteriores (so acompanha da parcela deste mes ate a ultima)
- v0.19: regra geral "do dia atual em diante": contas com vencimento anterior ao dia do cadastro nao entram no mes do cadastro
- v0.20: descricao da conta, atalhos de contas fixas, grupos do card de gastos recolhidos (seta), botoes de lancamento no Historico, empresa com Ocorrencias e desgastes
- v0.21: cartao aparece uma vez e abre as descricoes; filtro de entradas e saidas no Historico
- v0.22: categorias de saida fixas (Pessoal: Contas, Pessoal, Casa, Meninas, Cartao, Emprestimo; Empresa: Moto, Pessoal), recolhidas para clicar e escolher, editaveis as suas, com descricao no lancamento (ex.: Casa > mercado)
- v0.23: backup completo com categorias e restaurar backup, apagar tudo apaga categorias, erro de sincronizacao visivel com tentar de novo, categorias em ordem alfabetica (entrada aberta), cartao padronizado com traco e nomes escapados
- v0.24: Historico por mes com busca, fechamento do mes Pessoal x Empresa e traco do cartao padronizado
- v0.25: gastos do mes em arvore por categoria fixa (conta paga + dia a dia juntos), com visao por tipo mantida
- v0.26: editar lancamento completo tambem em conta paga (nome, categoria e descricao deste pagamento)
- v0.27: lista de lancamentos sem repetir espaco e data (menos poluicao visual)
- v0.28: nome opcional na edicao de conta paga (vazio usa a categoria)
- v0.29: titulo da categoria aparece na lista e descricao igual ao espaco nao some
- v0.30: sem campo nome (categoria e o titulo), data so no card do dia, janela sem rolagem no computador
- v0.31: arvore da Empresa respeita categorias criadas (Casa, Meninas...)
- v0.32: todas as categorias removiveis, inclusive as fixas do Pessoal
- v0.33: entrada da Empresa por aplicativo com caiu na conta pessoal/PJ sem duplicar
- v0.34: entrada da Empresa com quanto fica nela e resto para o Pessoal
- v0.35: entrada simples de novo, espelhando o banco
- v0.36: só por categoria, sem Faltou, categorias somadas no fechamento
- v0.37: total entrou/saiu somando Pessoal e Empresa no fechamento
- v0.37 (revista): entradas e saídas por categoria somadas no fechamento
- v0.38: excluir conta e tela sobre/privacidade
- v0.39: aba Conta e explicação inicial
- v0.40: tour inicial curto em 4 passos
- v0.41: lembrete de vencimento no Hoje
- v0.42: categoria sem espaço sobrando no nome
- v0.43: descricao e data na mesma linha
- v0.44: pagina publica sobre.html com privacidade
- v0.45: resumo do ano e planilha CSV do mes
- v0.46: modo so Pessoal, so Empresa ou os dois
- v0.47: planilha Excel com abas Pessoal, Empresa e Resumo
- v0.48: download da planilha mais confiavel
- v0.49: corrige erro no cabecalho do Resumo da planilha
- v0.50: planilha XLSX de verdade, sem aviso do Excel
- v0.51: Resumo da planilha espelha o fechamento completo
