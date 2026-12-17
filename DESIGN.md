# DESIGN.md — Estudos Bíblicos (*Paper & Forest* Editorial System)

> Documento autoritativo de identidade visual e sistema de design. Em caso de dúvida durante a implementação ou revisão de UI, este arquivo prevalece sobre padrões genéricos do modelo. Trabalha em conjunto com [`CONTEXT.md`](CONTEXT.md) (método teológico, perfis e voz editorial).

---

## 1. Identidade, Arquétipo e Superfícies

- **Arquétipo principal:** Publicação editorial e biblioteca pessoal de estudo bíblico (web desktop, mobile/tablet de púlpito e PDF impresso).
- **Superfícies cobertas:**
  1. **Capa Editorial (`index.html`):** vitrine sóbria de acesso ao acervo, com abertura assimétrica e índice tipográfico por numerais romanos (`I`–`IV`).
  2. **Mesa de Leitura (`tipos/*.html` — `desk-catalog.html.j2`):** catálogo unificado para todas as 5 visões (`Todo o acervo`, `Devocionais`, `Expositivos`, `Temáticos`, `Pregações`), combinando índice lateral filtrável e folha de prévia tátil sobre mesa arquivística.
  3. **Páginas de Leitura (`estudos/<id>/`):** quatro perfis de leitura profunda (`devocional`, `estudo_exegetico`, `estudo_tematico`, `pregacao`) com índice navegável, gavetas lexicais, tooltips e revisão ativa opcional no desktop.
  4. **Impressão / PDF (`assets/print.css`):** saída estritamente em modo claro com Sumário próprio, Glossário Lexical e Referências ABNT.
- **Tese visual:** A interface deve soar como uma mesa de estudos e biblioteca teológica contemporânea — papel quente de arquivo, tinta escura legível, verde-floresta contido e ritmo tipográfico clássico. O texto bíblico e o argumento dominam a tela; navegação, filtros e prévia servem à leitura sem disputar atenção. O produto **nunca** pode parecer landing page SaaS, portal de notícias, painel administrativo genérico ou lista crua dos anos 90.
- **Calibração de acabamento:** Deferência ao conteúdo, respiro amplo, hierarquia tipográfica precisa e movimento contínuo de sensibilidade Apple HIG combinados ao sistema cromático semântico, estados interativos inequívocos e contraste verificado em modo claro e escuro do Material Design 3.
- **Densidade:** Baixa/editorial na capa e na prosa de leitura; equilibrada/catalográfica na coluna lateral da Mesa de Leitura; zero ruído decorativo no púlpito (`pregacao`).

---

## 2. Sistema Cromático Semântico (Regra 90/10 e Sobriedade Monocromática)

Neutros quentes com matiz mineral/papel dominam `>= 92%` da área visual. A interface adota **sobriedade monocromática rigorosa**: a distinção entre perfis editoriais (`devocional`, `estudo_exegetico`, `estudo_tematico`, `pregacao`) é comunicada por **tipografia calma e metadados textuais discretos** — nunca por bordas coloridas em folhas, barras verticais coloridas no índice ou rótulos "arco-íris" de quatro cores. O verde-floresta (`--forest` / `--forest-2`) atua como acento primário contido de marca e ação; `--rust` aparece pontualmente e de forma unificada nos numerais romanos da capa (`I`–`IV`) e em marcadores editoriais de leitura.

### Modo Claro (Light — padrão editorial)

| Token CSS | Valor | Papel funcional |
|---|---|---|
| `--bg` | `#f3f0e8` | Canvas base da biblioteca, capa e páginas de leitura (papel quente de arquivo) |
| `--desk-stage` | `#ebe6da` | Superfície levemente rebaixada da mesa sob a folha de prévia no Reading Desk |
| `--paper` | `#fffdf8` | Folha principal de leitura, prévia e painéis elevados (contraste tátil sobre `--desk-stage`) |
| `--paper-2` | `#ece9df` | Superfície secundária, seleção calma no índice, hover suave e gavetas fechadas |
| `--paper-border` | `#d8d3c5` | Borda neutra uniforme de `1px` em todos os quatro lados das folhas arquivísticas |
| `--paper-verso` | `#f5f0e3` | Verso (costas) da folha durante a virada de página *Book-Spine* (marfim algodão) |
| `--ink` | `#16201c` | Texto principal e títulos (contraste > 12:1 sobre `--paper`) |
| `--muted` | `#47544d` | Metadados, subtítulos, leads, etiquetas neutras de tipo e textos de apoio (contraste >= 6.5:1) |
| `--line` | `#c9c8bd` | Divisores estruturais e contornos sutis |
| `--soft-line` | `#deddd4` | *Hairlines* internas entre linhas de índice, vínculos discretos e seções |
| `--forest` | `#30493a` | Acento primário funcional único (CTA principal, links e foco editorial) |
| `--forest-2` | `#20372a` | Verde profundo para hover de CTA primário e ênfase de alto contraste |
| `--forest-soft` | `rgba(48, 73, 58, 0.08)` | Fundo suave de item ativo no índice de leitura |
| `--rust` | `#a64d2e` | Tom editorial unificado para os numerais romanos `I`–`IV` na capa e acentos tipográficos pontuais |
| `--rust-dark` | `#8c3b20` | Terracota escuro de alto contraste para hover de links e numerações internas |
| `--gold` | `#b68a43` | Uso restrito a notas/avisos pontuais no corpo do estudo (nunca em bordas de catálogo) |
| `--sermon` | `#6b4f3a` | Uso discreto na barra de progresso de leitura em `pregacao` (nunca em bordas coloridas de folha) |
| `--focus-ring` | `#d99369` | Anel de foco por teclado (`outline: 3px solid`, `offset: 3px–4px`) |

### Modo Escuro (Dark — `html[data-theme="dark"]`, elevação tonal real)

Nunca obtido por inversão mecânica de preto e branco: usa verde-ardósia profundo no canvas, elevação progressiva nas camadas de papel e saturação reduzida nos acentos para evitar vibração ocular.

| Token CSS | Valor | Regra de elevação / contraste |
|---|---|---|
| `--bg` | `#111613` | Canvas base profundo com matiz floresta-mineral (evita `#000000` chapado) |
| `--desk-stage` | `#0d120f` | Mesa discretamente mais funda para destacar a folha de papel elevada |
| `--paper` | `#19211d` | Folha principal de prévia e leitura (elevação tonal nítida sobre `--desk-stage`) |
| `--paper-2` | `#212b25` | Camada secundária, item selecionado calmo no índice, controles e hover |
| `--paper-border` | `#2a342e` | Borda neutra uniforme de `1px` em todos os quatro lados da folha no modo escuro |
| `--paper-verso` | `#131916` | Verso da folha na virada *Book-Spine* (musgo-carvão com brilho suave de borda) |
| `--ink` | `#e8e5dc` | Branco-papel suave para leitura prolongada sem ofuscar (contraste > 11:1) |
| `--muted` | `#a6b2aa` | Cinza-sálvia legível para metadados, etiquetas neutras de tipo e apoio (contraste >= 6.5:1) |
| `--line` | `#2e3932` | Borda estrutural discreta sem brilho duro |
| `--soft-line` | `#242d28` | *Hairlines* suaves no índice e listas |
| `--forest` | `#88bc9c` | Verde dessaturado legível sobre escuro (links e foco) |
| `--forest-2` | `#b9dcc5` | Alto contraste em hover e destaques sobre fundo escuro |
| `--forest-soft` | `rgba(136, 188, 156, 0.14)` | Preenchimento translúcido de estado selecionado |
| `--rust` / `--rust-dark` | `#df8262` / `#eda085` | Tom unificado calibrado para numerais romanos e acentos editoriais em modo escuro |
| `--gold` | `#d4a85c` | Ocre calibrado para avisos pontuais no corpo do estudo |
| `--sermon` | `#c5a184` | Terra-sombra suave para progresso discreto em `pregacao` |

---

## 3. Escala Tipográfica e Orçamento de Texto

- **Famílias:**
  - **Display e Títulos Editoriais (`--font-serif`):** `"Newsreader", Georgia, "Times New Roman", serif`
  - **UI, Prosa Longa e Controles (`--font-sans`):** `"DM Sans", system-ui, -apple-system, sans-serif`
- **Largura máxima de leitura:** `68ch`–`74ch` em prosa padrão (teto `82ch`–`84ch` quando o índice lateral está recolhido no desktop).
- **Alinhamento padrão:** Esquerda (nunca justificar prosa web nem listas de referência ABNT).

| Nível | Uso | Tamanho | Peso | Line-height | Letter-spacing |
|---|---|---|---|---|---|
| `display` | Título principal da capa (`index.html`) | `clamp(2.5rem, 4.6vw, 3.85rem)` | `500`–`600` | `1.04` | `-0.03em` |
| `h1` | Título do estudo / cabeçalho do Desk | `clamp(2.0rem, 3.5vw, 3.1rem)` | `600` | `1.12` | `-0.02em` |
| `h2` | Seções de estudo / título da folha de prévia | `clamp(1.55rem, 2.3vw, 2.2rem)` | `600` | `1.20` | `-0.015em` |
| `h3` | Subseções, versículos, títulos no índice da capa | `1.25rem`–`1.45rem` | `600` | `1.28` | `-0.01em` |
| `lead` | `.hero-lead` / `.section-lead` / `.desk-sheet-summary` | `1.06rem`–`1.14rem` | `400` | `1.62` | `0` |
| `body` | Corpo de leitura (`.prose p`, 18px desktop / 17px mobile) | `1.05rem` | `400` | `1.75` | `0` |
| `ui-label` | Navegação, filtros, botões e metadados | `0.8125rem`–`0.9rem` | `500`–`600` | `1.35` | `0` a `0.01em` |
| `eyebrow` | Rótulos de seção, numerais romanos e kickers | `0.72rem`–`0.78rem` | `600`–`700` | `1.25` | `0.10em`–`0.14em` (uppercase) |

- **Orçamento de texto:**
  - `.desk-lead` (subtítulo da barra lateral do Desk): máximo **1 linha** (`<= 14 palavras`), explicando o tipo de leitura sem repetir o `<h1>`.
  - `.desk-item-title`: máximo 2 linhas com truncamento limpo se extremo; linha de metadados `.desk-item-info` enxuta (passagem + data).
  - Zero subtítulo redundante repetindo o título; zero frases de preenchimento ou metadiscurso de UI.

---

## 4. Superfícies, Elevação e Anti-Cardismo

- **Regra de agrupamento:** Comece **sem card**. Separe primeiro por espaço negativo, alinhamento tipográfico, contraste tonal (`--bg` vs. `--desk-stage` vs. `--paper`) e *hairlines* de `1px` (`--soft-line` / `--line`).
- **Onde superfícies delimitadas são permitidas (Regra de Sobriedade Monocromática):**
  1. **Folha de Prévia (`.desk-preview-sheet`)** no Reading Desk (desktop e estágio mobile aberto): representa fisicamente uma folha arquivística sobre a mesa (`--paper` sobre `--desk-stage`), com **borda neutra uniforme de `1px solid var(--paper-border)` nos 4 lados** (sem borda superior colorida), vinco discreto de lombada à esquerda (`linear-gradient` de `12px`–`18px` com opacidade sutil), camadas discretas de pilha sob a folha (`.desk-sheet-stack::before` / `::after`, deslocamento de `3px`–`6px`, sem sombra pesada) e sombra arquivística suave em camadas. Na folha, `.desk-sheet-kicker` e `.desk-sheet-badge` usam texto corrido discreto em `--muted` (sentence-case, sem caixas cinzas ou caixa alta gritante), `.desk-sheet-outline h3` usa serifa `Newsreader` em `--ink`, e links relacionados (`.desk-sheet-related-link`) são links editoriais limpos em linha/sublinhado discreto (sem caixa dentro da folha).
  2. **Folha de Pregação (`.sermon-sheet`):** no desktop mantém folha editorial calma com borda neutra uniforme de `1px` sem filete superior colorido; no mobile (`< 900px`) perde caixa, borda e sombra (`background: transparent; border: 0; box-shadow: none;`) e assenta diretamente sobre `--bg` como os demais perfis de leitura.
  3. **Gavetas Lexicais (`<details class="lex-drawer">`), Figuras e Revisão:** gavetas lexicais usam **seção editorial recolhível com *hairlines*** (`border-top` e `border-bottom` de `1px solid var(--soft-line)`, sem bordas laterais, sem `border-radius`, sem caixa/sombra de card, e tabela interna apenas com divisores horizontais sutis). Rótulos na primeira coluna (`<strong>`, `td:first-child`) mantêm `background: transparent` em claro e escuro. Figuras (`.hero-figure`, `.study-figure`) dispensam moldura branca pesada/sombra no mobile e mantêm enquadramento limpo no desktop. Apenas o painel deslizante de revisão (`.review-drawer`) mantém elevação por ser overlay real.
  4. **Índice da Capa (`.category-rows`), Lista Lateral do Desk (`#desk-list`) e TOC (`.toc`):** usam **linhas editoriais separadas por *hairlines*** (`--soft-line`), nunca cartões isolados com borda pesada ou faixas coloridas laterais. Na capa, todos os numerais romanos (`I`–`IV`) compartilham um único tom sóbrio (`--rust`). Na barra lateral do Desk no desktop, o item selecionado usa preenchimento tonal calmo (`--paper-2`, `border-radius: 7px`); no **mobile (`< 900px`)**, a lista não destaca o primeiro item com caixa bege pré-selecionada (`background: transparent; border-radius: 0;`). No índice de leitura (`.toc` desktop e gaveta mobile), **apenas 1 item por vez** fica ativo, indicado sem caixa cinza/card — apenas com filete vertical fino de `2px solid var(--forest)` à esquerda e texto em `--forest-2`.
  5. **Páginas de Leitura (Anti-Cardismo e Colofão):**
     - **Topbar minimalista:** controles em `.topbar-actions` (`.pdf-link` com ícone fino `1.7px` + apenas `"PDF"`, `.print-action` com ícone de impressora puro, `#theme-toggle-btn`, `#toc-toggle-btn`, `#sermon-auth-btn`) e `.brand` no mobile são ações *ghost*/sem borda em repouso, com hover tonal suave e alvos `>= 44px` no mobile.
     - **Metadados e vínculos limpos:** `.hero-meta span` em todos os 4 perfis é tipografia corrida sem caixas nem bordas, separada por `·`; `.related-sermon-link`, `.desk-sheet-related-link` e `.sermon-origin-link` são links editoriais discretos com seta `→` (sem caixas/pílulas com borda).
     - **Coluna marginal direita (`.study-rail`):** `.rail-prompt` (`PARA LER COM ATENÇÃO`) usa barra fina esquerda de `2px solid var(--rust)` (terracota em claro e escuro); `.rail-review-btn` (`REVISÃO ATIVA`) é um bloco editorial calmo direto sobre `--bg` (filete fino sem caixa branca/sombra nem pílula cinza em torno de `6 questões`).
     - **Colofão editorial (`.site-footer`):** substitui o banner verde escuro redundante por colofão sóbrio direto sobre `--bg`, separado por `1px solid var(--soft-line)`, com `<dl class="footer-credit">` (`Fontes textuais`, `Léxicos`, `Imagens`) e link discreto de retorno à seção/biblioteca (oculto em `@media print`).
- **Fim dos placeholders artificiais:** Quando um estudo (`devocional`, `estudo_exegetico` ou `estudo_tematico`) não possuir imagem de capa, o cabeçalho adota `.hero--no-media` em coluna única limpa e intencional — **nunca** exibe caixa bege vazia com texto genérico.
- **Raios e profundidade:**
  - `radius-sm`: `4px`–`6px` (botões de barra, badges discretos, inputs)
  - `radius-md`: `8px`–`10px` (gavetas lexicais, blocos de apoio)
  - `radius-sheet`: `2px`–`4px` (a folha de papel arquivística preserva cantos editorialmente nítidos, quase retos)
  - `shadow-sheet` (Light): `0 1px 2px rgba(26, 24, 18, 0.06), 0 12px 28px rgba(26, 24, 18, 0.07)`
  - `shadow-sheet` (Dark): `0 1px 2px rgba(0, 0, 0, 0.32), 0 16px 36px rgba(0, 0, 0, 0.36)`

---

## 5. Grid, Ritmo Espacial e Comportamento Responsivo

- **Unidade base:** `4px` / `8px` · **Escala recomendada:** `4, 8, 12, 16, 20, 24, 32, 48, 64, 88px`.
- **Contêineres e Breakpoints:**
  - `--page: 1360px` · `--topbar: 64px`–`66px`
  - **Desktop amplo (`>= 1180px`):** leitura com TOC lateral + corpo + coluna marginal direita `.study-rail` (quando `revisao.yml` existe).
  - **Mesa de Leitura Desktop (`>= 900px`):** `height: 100dvh; overflow: hidden;` (zero barra de rolagem externa na página, sem rodapé na mesa). Grade assimétrica `.desk-grid` ocupando a altura exata restante (`flex: 1 1 auto; min-height: 0;`), com rolagem exclusivamente interna em `.desk-list` à esquerda (`360px`–`410px`) e palco de prévia à direita (`1fr`) centralizando toda a folha arquivística (borda superior até a borda inferior da pilha) com conforto em `1280×720`, `1366×768` e `1440×900`. A navegação entre leituras no desktop ocorre por duas zonas minimalistas de hover nas bordas laterais da folha (`.desk-edge-nav` / `.desk-edge-btn`, seta fina `1.5px` invisível em repouso que surge suavemente ao aproximar o ponteiro ou no `:focus-visible`, e fica oculta quando não há item anterior/próximo), mantendo `.desk-sheet-actions` limpo com apenas CTA primário + `Abrir PDF`. A busca filtra estritamente por `titulo` e `passagem` (`"Buscar por título ou passagem..."`). Em páginas de leitura, `scroll-margin-top >= 92px` em todos os títulos ancorados e itens do índice lateral (`.toc a`) opticamente centralizados na vertical dentro da caixa de destaque.
  - **Mobile e Tablet estreito (`< 900px`):**
    - **Capa (`index.html`):** título `"Estudos Bíblicos"` em **uma única linha** (`.home-title-break { display: none; }`) com o botão `#theme-toggle-btn` (estilo ghost `>= 44×44px`) alinhado no topo superior direito junto ao eyebrow `Acervo bíblico`.
    - **Mesa de Leitura:** experiência própria (nunca split-screen espremido): a lista ocupa largura total diretamente sobre `--bg` com *hairlines* (sem caixa bege pré-selecionada no primeiro item), alvos de toque `>= 44px`, busca acessível e barra de filtro horizontal deslizável (em `todas.html`).
    - Tocar em uma leitura abre a **Folha Mobile (`.reading-desk.is-mobile-sheet-open`)** em tela dedicada com barra superior fixa `.desk-mobile-sheet-bar` (`← Voltar à lista` + `Anterior` / `1/N` / `Próxima`), gesto horizontal natural (swipe) acionando virada real de folha e CTAs grandes acessíveis ao polegar.
    - Zero overflow horizontal (`overflow-x: clip`), `17px` mínimo de corpo de leitura e `revisao.yml` oculto abaixo de `1180px`.

---

## 6. Ativos Visuais, Iconografia e Mídia

- **Iconografia:** Traço único geométrico minimalista (estilo Lucide) em SVG inline leve com `stroke-width: 1.8px` (`linecap: round`, `linejoin: round`), tamanhos padronizados `14px`, `16px`, `20px`. Proibido misturar famílias de ícones ou usar emojis como ícones de controle.
- **Imagens acima da dobra:** Toda imagem de abertura (`.hero-figure img`, `.sermon-figure img`) usa `decoding="sync"` e `fetchpriority="high"` para eliminar flash de retângulo vazio no carregamento inicial.
- **Política editorial de mídia:** Mapas, artefatos e ilustrações ficam salvos localmente na pasta do estudo (`./arquivo.png`) ou em URLs perenes de acervos confiáveis com crédito no front matter (`imagens`). Proibido Base64 embutido; proibido desenhar cenas ou ilustrações complexas em SVG improvisado no código.

---

## 7. Coreografia de Motion, Estados e Lista Negativa (`Do-Not-Use`)

### Motion Funcional e Física da Virada de Página (*Book-Spine Paper-Curl*)

- **Motion funcional de UI:** `150ms–220ms`, `cubic-bezier(0.22, 1, 0.36, 1)` para hover, seleção de item, troca de filtro, colapso suave de sidebar e abertura de gavetas.
- **Navegação entre seções (`@view-transition { navigation: auto; }`):** entre os 5 catálogos estáticos, `.desk-topbar` permanece imóvel, o indicador ativo `.desk-section-indicator` desliza horizontalmente em `260ms`, `.desk-sidebar` faz crossfade calmo em `220ms` e `.desk-sheet-stack` assenta em `260ms` (desabilitado sob `prefers-reduced-motion: reduce`).
- **Desktop (`>= 900px`) — Virada de Página na Lombada Esquerda:**
  - **Eixo rigorosamente reto:** a folha gira exclusivamente em torno da lombada vertical esquerda (`transform-origin: left center`), com `.desk-sheet-viewport` centrado (`perspective: 2200px; perspective-origin: 50% 50%`). **ZERO** `rotateZ`, **ZERO** `rotateX`, **ZERO** deriva horizontal/diagonal.
  - **Malha contínua:** `16` fatias verticais (`NUM_SLICES = 16`) com sobreposição subpixel (`calc(100% + 1.2px)`, `left: -0.6px`) para zero frestas.
  - **Duração e simetria espelhada:** `~1000ms` com curva de aceleração/desaceleração idêntica e matematicamente espelhada nos dois sentidos (`next` e `prev`), garantindo velocidade e fluidez rigorosamente iguais ao avançar e ao voltar.
  - **Avançar (`next`):** a folha que sai dobra-se em onda cilíndrica da borda direita para a lombada esquerda (`0° → -176°`), revelando a nova folha parada abaixo.
  - **Voltar (`prev`):** a folha atual permanece sob o palco enquanto a folha anterior retorna suavemente da lombada esquerda (`-174° → 0°`) e assenta sobre a mesa com o mesmo tempo e ritmo do avanço.
  - **Iluminação arquivística contínua (`C0`) e saída suave:** campo de iluminação contínuo avaliado nas `NUM_SLICES + 1` fronteiras de fatia (`linear-gradient(90deg, ...)` / `270deg` no verso) para zero listras verticais ou costuras sobre botões; brilho especular quente suave na crista convexa (`.paper-curl-front-sheen`), sombreamento em terra-sombra quente no verso marfim (`.paper-curl-back-shade`), sombra linear projetada acompanhando exatamente a posição X da dobra (`.paper-curl-cast-shadow`), altura sincronizada entre folha que sai e folha que entra, e dissolução suave de opacidade quando o verso atravessa `~105°–145°` para nunca recortar secamente na borda esquerda do palco. Nunca usar manchas radiais cinza-esverdeadas.
  - **Interrupção segura:** cliques rápidos cancelam `requestAnimationFrame` e removem instantaneamente o rig anterior sem elementos fantasma.
- **Mobile (`< 900px`) — Virada de Folha Mobile (*Book-Spine Paper-Curl*):**
  - Virada real na lombada vertical esquerda com malha otimizada de **10 fatias** (`MOBILE_NUM_SLICES = 10`), duração calma e tátil de **`820ms`** (`MOBILE_TURN_DURATION_MS = 820`), curva simétrica `cubic-bezier(0.4, 0, 0.6, 1)` nos dois sentidos (`next` e `prev`), iluminação `C0`-contínua, verso `--paper-verso`, sombra linear projetada, `perspective: 1650px; perspective-origin: 50% 50%`, trava de altura (`Math.max(prevH, nextH)`) e acionamento por swipe horizontal (`> 56px`) ou botões `←`/`→`.
- **Acessibilidade de movimento (`prefers-reduced-motion: reduce`):** substitui a virada 3D (desktop e mobile) por revelação de opacidade suave (`160ms`, `.is-reduced-reveal`).

### Os 5 Estados Obrigatórios

1. **Vazio:** diferenciar categoria sem publicações (`.desk-empty`, com link para explorar todo o acervo) de busca/filtro sem resultado (`#desk-search-empty`, com botão `#desk-search-clear` de 1 clique).
2. **Carregamento:** imagens hero síncronas (`decoding="sync" fetchpriority="high"`), script inline de tema no `<head>` para evitar *flash* de tema incorreto (FOUC), e estrutura pré-renderizada no HTML estático (zero tela em branco aguardando JS).
3. **Erro com recuperação:** controles de busca, filtro e modo autor oferecem mensagem clara em português e ação imediata de retorno/limpeza.
4. **Confirmação discreta:** contador vivo `#desk-count`, `aria-live="polite"` na folha de prévia e feedback discreto em ações de revisão/anotação.
5. **Estados interativos completos:** `default`, `hover`, `focus-visible` (anel de `3px`), `active`, `selected` (`aria-selected="true"` / `aria-pressed="true"` / `aria-current="page"`) e `disabled` (opacidade reduzida + cursor padrão, sem desaparecer do layout).

### Impressão e PDF (`assets/print.css`)

- **Fundo puro `#ffffff`:** tanto `html` quanto `body` e todos os contêineres estruturais usam fundo `#ffffff` puro em `@media print`, impedindo qualquer vazamento de bloco bege/colorido ao final das páginas (especialmente abaixo das Referências).
- **Metadados limpos no topo:** `.hero-meta span` imprime sem bordas, sem caixas e sem fundo cinza, apenas com separadores tipográficos discretos.
- **Sumário proporcional ao perfil:** devocionais exibem o Sumário harmoniosamente na **Página 1** (`.pdf-toc--inline-first-page`) logo abaixo da abertura, evitando lacuna vazia; estudos expositivos e temáticos mantêm o Sumário em página própria; pregações omitem o Sumário no PDF.
- **Quebra limpa de URLs ABNT:** links em `.pdf-bib-link` usam `word-break: normal; overflow-wrap: break-word;` aliados a pontos `<wbr>` pós-esquema (`/` / `?` / `&`), impedindo quebras como `<http` / `s://...`.

### Lista Negativa (`Do-Not-Use`)

- **Regra de Sobriedade Monocromática (obrigatória):** proibido adicionar bordas superiores coloridas em folhas de prévia ou leitura (`.desk-preview-sheet`, `.sermon-sheet`), faixas/barras verticais coloridas em itens da barra lateral (`.desk-item`) ou em links relacionados (`.desk-sheet-related-link`), ou codificação cromática "arco-íris" de quatro cores em numerais romanos (`I`–`IV`) e etiquetas de metadados (`.desk-item-type-tag`). A distinção de tipo ocorre por tipografia calma e rótulos textuais discretos.
- Proibido envolver blocos informativos em cards com borda grossa e sombra pesada ("cardite") ou empilhar caixas dentro de caixas — inclui botões encaixotados em `.topbar-actions`, caixas bege pré-selecionadas em listas mobile, blocos cinzas em itens ativos do TOC, gavetas `.lex-drawer` em caixa fechada, pílulas com borda em `.hero-meta span`, links relacionados encaixotados, cartões flutuantes em `.rail-review-btn` e banners pesados de rodapé repetindo o cabeçalho.
- Proibida grade simétrica repetitiva de 3 cards com ícone em círculo colorido ou listas verticais cruas desconectadas da Mesa de Leitura.
- Proibidos gradientes roxo/azul/ciano gratuitos, brilho neon (*glow*) ou vidro fosco pesado competindo com o texto.
- Proibida chuva de badges/pills coloridos ou caixas arredondadas competindo com o título e a ação principal (metadados da folha devem ser texto corrido discreto em `--muted`).
- Proibidos dois ou mais botões com o mesmo peso primário na mesma visão (sempre 1 CTA primário preenchido + ações secundárias discretas).
- Proibido modo escuro feito por inversão mecânica ou páginas esquecidas em fundo claro quando `html[data-theme="dark"]` está ativo.
- Proibida caixa placeholder artificial (`.hero-placeholder`) quando um estudo não tiver imagem.
- Proibida inclinação/rotação torta (`rotateZ`/`rotateX`), sombreamento descontínuo com listras verticais, sombra cinza-lodo ou `perspective-origin` descentralizado na virada de página.
- Proibidos textos de preenchimento, métricas inventadas, orações guiadas prontas ou metadiscurso sobre a IA/interface.
