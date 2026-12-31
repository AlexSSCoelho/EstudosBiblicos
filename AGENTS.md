# Instruções do Repositório: Estudos Bíblicos e Pregações

Repositório pessoal para elaboração, leitura e arquivamento de estudos bíblicos exegéticos, estudos temáticos, devocionais e pregações. A fonte canônica é Markdown com front matter YAML em `Pregações/`; HTML, PDF e índice em `dist/` são artefatos gerados por `build.py`.

## Fonte de Verdade
- Consulte [`CONTEXT.md`](CONTEXT.md) para princípios hermenêuticos, cânon bíblico, arquitetura dos quatro perfis, voz editorial e modulação por seção, detalhes de gavetas/tooltips lexicais, léxicos prioritários, design system *Paper & Forest*, impressão/PDF, quebra semântica e `revisao.yml`.
- Consulte [`DESIGN.md`](DESIGN.md) como contrato visual autoritativo de tokens (claro/escuro), tipografia, superfícies, responsividade, motion (*Book-Spine Paper-Curl*) e lista `Do-Not-Use`.
- Este arquivo concentra o mapa de skills, convenções operacionais e fronteiras práticas do repositório, sem duplicar o detalhamento de `CONTEXT.md`.

## Mapa de Skills

- **Construção Teológica e Exegética:** `estudos-teologicos` (método histórico-gramatical e arquitetura de estudos exegéticos, temáticos e devocionais).
- **Padrão de Escrita e Revisão:** `humanizer-ptbr` (passagem obrigatória de revisão final para naturalidade, fluidez, eliminação de vícios de IA e preservação da voz editorial definida em `CONTEXT.md`).
- **Apresentação Editorial Bíblica:** `apresentacao-estudos-biblicos` (apresentação visual em HTML/PDF, quadros lexicais, mapas e créditos).
- **Design System e UI/UX:** `design-system-architect` (manutenção do `DESIGN.md`) e `ui-ux-craft` (desenho, refinamento e auditoria visual de telas, ergonomia de estudo, acessibilidade e estados).

## Perfis e Contratos Rápidos

1. **Devocional (`devocional`):** tradução padrão NVI (sobrescrita pelo front matter). Sem `revisao.yml`, sem morfologia técnica desnecessária e sem orações guiadas prontas.
2. **Estudo Exegético (`estudo_exegetico`):** tradução padrão ACF. Suporta gavetas lexicais (`<details class="lex-drawer">`), tooltips `.lex-term`, `homiletica` opcional e `revisao.yml` (desktop).
3. **Estudo Temático (`estudo_tematico`):** tradução padrão ACF. Exige `tema` no front matter e protocolo de alinhamento prévio (tese, âncoras, textos secundários e arco) antes da redação. Sem proposição nem movimentos homiléticos; suporta `revisao.yml` (desktop).
4. **Pregação (`pregacao`):** esboços e manuscritos de púlpito em leitura limpa (sem `revisao.yml`), com revisões na mesma pasta (`estudo.md`, `r2.md`, `r3.md`...) agrupadas por `sermao_id`. Apenas `id`, `tipo` e `titulo` são obrigatórios. No navegador, o Modo Autor (token GitHub local) libera notas por seção em `anotacoes/<id>.json` e edição/novas revisões com commit direto em `Pregações/**`.

## Convenções de Pastas, Build e Publicação

- **Pastas de conteúdo em `Pregações/`:**
  - Devocionais e Estudos Exegéticos: `Pregações/AAAA-MM-DD - [Livro] [Cap.Vers] - [Igreja]/`
  - Estudos Temáticos: `Pregações/AAAA-MM-DD - [Tema] - Estudo temático/`
  - Pregações: `Pregações/Pregação - [Título]/` (ou `Pregações/AAAA-MM-DD - [Título] - Pregação/` quando houver data)
- **Esboços manuais:** fotos para transcrição ficam em `Esboços/` (ignorada no `.gitignore`, nunca enviada ao GitHub).
- **Imagens locais:** salvas na pasta do respectivo estudo e referenciadas por caminho relativo (`./nome-imagem.png`).
- **Templates e build:** templates vivem em `templates/`; nunca edite HTML dentro de `dist/`. Gere tudo com `py -X utf8 build.py` ou um estudo com `py -X utf8 build.py <id>`. O `server.py` serve exclusivamente `dist/`.
- **Publicação obrigatória no GitHub:** sempre ao criar ou atualizar um estudo, devocional, pregação ou revisão, gere `dist/` com `build.py`, sincronize com `origin/main`, faça commit e execute `git push` (salvo se o usuário pedir explicitamente para manter apenas local).

## Fronteiras Obrigatórias do Repositório

1. **Sem Base64 embutido:** nunca embutir imagens em Base64 no HTML; use arquivos locais relativos ou URLs perenes com atribuição.
2. **Sem orações guiadas prontas:** não incluir orações prontas em nenhum estudo ou devocional.
3. **Fidelidade histórico-gramatical:** não impor conclusões dogmáticas de escolas teológicas que não decorram da evidência do texto.
4. **Gavetas e tooltips lexicais:** prosa principal 100% legível em português; morfologia em `<details class="lex-drawer">` (título limpo sem siglas de léxicos) e **todos** os termos e expressões/frases originais (hebraico, aramaico ou grego) na prosa com `<span class="lex-term" data-tooltip="...">` (nunca em crases de código nem soltos sem tooltip), mantendo grafia consistente para evitar duplicatas no Glossário do PDF, conforme [`CONTEXT.md`](CONTEXT.md).
5. **Compatibilidade web, mobile e PDF:** caminhos de imagem relativos, topo com `href="/"`, links externos com `target="_blank" rel="noopener noreferrer"`, datas exibidas em `DD/MM/AAAA` (ISO no front matter), sem carimbo de data/hora na impressão/PDF, e `revisao.yml` restrito ao desktop (`>= 1180px`) em estudos exegéticos e temáticos. Todo PDF gerado por `build.py` inclui automaticamente sidebar hierárquica de bookmarks (`pypdf`), Glossário Lexical numerado com transliteração e links sobrescritos a partir dos `.lex-term`, e Referências Bibliográficas no padrão ABNT NBR 6023 alinhadas à esquerda (sem repetir o rodapé web), com links clicáveis em nova aba apontando diretamente ao(s) trecho(s) bíblico(s) usado(s) no estudo; estudos exegéticos e estudos temáticos incluem Sumário estilizado clicável em página própria e única, devocionais posicionam o Sumário harmoniosamente na Página 1 (`.pdf-toc--inline-first-page`), e pregações (`pregacao`) omitem o quadro de Sumário no PDF por opção editorial para leitura direta de púlpito.
