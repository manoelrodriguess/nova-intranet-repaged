# Guia de manutencao

## Como localizar uma funcionalidade

- `frontend/src/App.tsx`: rotas, autenticacao e preferencias globais da interface.
- `frontend/src/pages/`: telas associadas as rotas.
- `frontend/src/components/`: elementos visuais compartilhados; `ui/` contem os componentes basicos.
- `frontend/src/lib/api.ts`: cliente HTTP, renovacao de sessao e chamadas da API.
- `backend/src/app.js`: configuracao HTTP e registro das rotas.
- `backend/src/routes/`: endpoints e middlewares aplicados.
- `backend/src/controllers/`: tratamento das requisicoes e consultas.
- `backend/src/config/db.js`: acesso ao SQL Server. As consultas passam por `utils/sqlConverter.js`, que adapta a sintaxe legada.

## Documentos

As rotas DEP e GCF mantem seus arquivos de entrada, mas renderizam `DirectorateDocumentsPage.tsx`. Esse componente preserva os textos, cores e caminhos de cada diretoria. `GroupDocsPage.tsx` mantem o layout do manual geral.

As tres telas usam `hooks/useSectorDocuments.ts` para carregar, filtrar, editar e excluir documentos. O tipo compartilhado fica em `types/documents.ts`.

O hook consulta o endpoint publico para visitantes e o administrativo para administradores. Documentos vindos da API substituem os estaticos com o mesmo titulo normalizado. Apenas os resultados administrativos recebem a marca `__isEditable`. A autorizacao efetiva continua sendo responsabilidade do backend.

Ao alterar documentos, confira busca, filtros, permissao de edicao, metadados, substituicao de arquivo e exclusao. Preserve os formatos de resposta: o endpoint publico retorna uma lista; o administrativo usa `data`.

## Dashboard e configuracoes

`components/post-login/PostLoginDashboard.tsx` coordena os dados, a navegacao e as secoes. A apresentacao dos cards fica em `DashboardProcedureCard.tsx`, com variantes para recentes, favoritos e manual. O clique na estrela nao deve abrir o card; o botao Acessar deve abrir apenas uma vez.

`pages/Settings.tsx` edita preferencias e personalizacoes. `lib/dashboardCustomization.ts` concentra os valores padrao, as chaves de localStorage e o evento de sincronizacao. Alterar essas chaves pode afetar preferencias ja salvas.

## Origem dos dados

- Catalogo publico de sistemas: `MostAccessedSection.tsx` e `SectorsSections.tsx`.
- Manual estatico: `data/manual.ts`; documentos da API sao combinados nas telas.
- Personalizacao do dashboard: localStorage, por meio de `dashboardCustomization.ts`.
- Documentos demonstrativos do dashboard: entradas `demo-` no proprio dashboard.
- Usuarios, sessoes, documentos persistidos e outras entidades: API e SQL Server.

## Verificacao local

Na pasta `frontend/`:

```sh
npm run build
npm run test:unit -- --run
```

O servidor de desenvolvimento esta configurado em `vite.config.ts` para a porta 3000. O build usa o prefixo `/nova-intranet/`. O build atual transforma TypeScript, mas nao substitui uma checagem completa de tipos.

Na pasta `backend/`, `npm test` inclui testes de integracao que podem criar e excluir registros no banco configurado. Use um banco exclusivo de testes. Alguns testes antigos retornam sem verificacoes quando o banco nao esta disponivel; confira a saida antes de interpretar sucesso.

## Proximas etapas

- Separar as demais secoes e os efeitos do dashboard.
- Extrair o editor de personalizacao de Settings e fortalecer sua tipagem.
- Configurar verificacao de tipos e padroes de formatacao sem esconder erros existentes.
- Consolidar estilos globais gradualmente, conferindo a interface em ambos os temas.
- Separar consultas e regras de negocio dos controllers por funcionalidade.

Cada etapa deve preservar contratos HTTP, rotas, permissoes, chaves salvas e estilos. Mudancas de comportamento devem ser tratadas separadamente da reorganizacao.
