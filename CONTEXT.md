# Contexto Teológico, Editorial e Metodológico do Repositório

Este documento é a **fonte de verdade durável** para a criação, expansão e revisão de todos os estudos bíblicos, sermões e devocionais deste repositório. Qualquer agente de IA ou autor humano deve consultar este guia para preservar a integridade teológica, exegética, linguística e visual do projeto.

O conteúdo editorial vive em `Pregações/**/estudo.md`, com front matter YAML. `build.py` deriva HTML, PDF, manifesto e índice em `dist/`; esses artefatos não são fontes para edição manual. Os padrões de tradução e a composição da página devem ser lidos dos metadados, não inferidos por regex no HTML.

---

## 1. Perfil do Autor e Ambiente de Uso

* **Destinatário e Leitor Principal:** O autor do repositório (pastor/estudioso bíblico). Os materiais são produzidos para seu próprio estudo contínuo, aprofundamento bíblico e preparação para o púlpito.
* **Ambiente de Leitura:** Navegador web em telas desktop, laptops, tablets no púlpito e smartphones, além de suporte a impressão limpa em PDF/papel.
* **Perfil Linguístico do Autor:** O autor **não** é especialista fluente em hebraico ou grego. Portanto:
  - **A prosa principal explicativa é a prioridade:** Deve conter os termos originais transliterados com seu significado contextual claramente explicado em português natural.
  - **A análise morfológica/gramatical técnica bruta é para consulta pontual:** Deve ficar organizada em blocos recolhíveis (`<details class="lex-drawer">`), permitindo que a leitura seja fluida e que a gramática possa ser consultada com um clique quando necessário.

---

## 2. Princípios Teológicos e Hermenêuticos

1. **Método Histórico-Gramatical:**
   - O sentido do texto bíblico é aquele pretendido pelo autor original para seus primeiros destinatários, descoberto pela análise da gramática, do contexto literário imediato, da estrutura do livro e do cenário histórico-cultural da época.
   - Rejeição de leituras alegóricas arbitrárias, espiritualizações forçadas, anacronismos e teologia da prosperidade/triunfalista.
   - Sistemas teológicos (calvinismo, arminianismo, dispensacionalismo, pactualismo, etc.) devem ser estritamente submetidos à evidência exegética do texto em análise, nunca usados como gabarito interpretativo prévio.
2. **Tradução-Base, Crítica Textual e Léxicos Acadêmicos:**
   - **Tradução-base por tipo:** ACF para novos estudos exegéticos e temáticos; NVI para novos devocionais. Uma versão explicitamente solicitada no front matter prevalece; materiais legados preservam a versão que realmente utilizavam.
   - **Novo Testamento:** Texto-base grego Nestle-Aland 28ª edição (NA28) cotejado com o Textus Receptus (TR). Comparações de variantes textuais só devem ser feitas quando houver impacto real na tradução ou interpretação do versículo.
   - **Antigo Testamento:** Texto Massorético (Biblia Hebraica Stuttgartensia / Westminster Leningrad Codex).
   - **Léxicos de Referência Prioritários:** Priorizar sempre as obras de maior rigor e autoridade acadêmica contemporânea:
     - **Grego (NT):** **BDAG** (*Bauer, Danker, Arndt, Gingrich*) como padrão acadêmico principal; **Louw-Nida** para campos e domínios semânticos; quando indisponíveis, utilizar as melhores fontes consolidadas disponíveis (Liddell-Scott-Jones via Logeion/Chicago, Thayer, Abbott-Smith).
     - **Hebraico e Aramaico (AT):** **HALOT** (*Koehler, Baumgartner, Stamm*) como léxico analítico principal; **DCH** (*Dictionary of Classical Hebrew* - Clines) para hebraico bíblico e clássico; quando indisponíveis, utilizar as melhores fontes consolidadas disponíveis (BDB - Brown-Driver-Briggs, Gesenius).
   - **Abertura de Links:** Quaisquer referências com links externos (`http://`, `https://`) para ferramentas e léxicos digitais (como Logeion, Blue Letter Bible, etc.) devem abrir em nova aba (`target="_blank"`), sem interromper a navegação da leitura.
3. **Equilíbrio Pastoral e Responsabilidade Psicológica:**
   - Ao tratar de temas como ansiedade, medo, sofrimento, tristeza e aflição, manter distinção clara entre disciplina espiritual/oração e quadros clínicos de saúde mental, enfatizando que buscar ajuda profissional e médica é parte da boa providência divina.
4. **Ponte Hermenêutica:**
   - O estudo deve atravessar a distância histórica:
     1. *O que o texto significava para os primeiros ouvintes/leitores?*
     2. *Qual o princípio teológico universal e atemporal presente?*
     3. *Como esse princípio se aplica à vida contemporânea da igreja e do crente?*

---

## 3. Diretrizes para Todos os Gêneros Bíblicos (Cânon Completo)

O repositório deve lidar com qualquer um dos 66 livros da Bíblia, aplicando as regras específicas de cada gênero literário:

| Gênero Literário | Livros Exemplo | Diretrizes Exegéticas Específicas |
| :--- | :--- | :--- |
| **Narrativa Histórica** | Gênesis, Samuel, Reis, Atos | Distinguir o que é *descritivo* (o que aconteceu) do que é *prescritivo* (o que deve ser feito). Analisar o enredo, personagens, ponto de vista do narrador e intervenção de Deus. |
| **Lei e Aliança** | Êxodo, Levítico, Deuteronômio | Investigar a função da lei na aliança mosaica, seu propósito original em Israel e seu desenvolvimento canônico. Categorias teológicas posteriores podem ser avaliadas depois, em relação a Cristo e à Nova Aliança, sem tratá-las como uma divisão explícita do Pentateuco. |
| **Poesia e Sabedoria** | Salmos, Provérbios, Jó, Eclesiastes | Identificar paralelismos hebraicos (sinônimo, antitético, sintético), linguagem figurada, hipérboles e a sabedoria como guia para a vida sob o temor do Senhor, não promessas mecânicas infalíveis. |
| **Profecia do AT** | Isaías, Jeremias, Amós, Malaquias | Mapear a mensagem original ao contexto pré-exílico, exílico ou pós-exílico. Compreender denúncia da quebra da aliança, apelo ao arrependimento, promessas messiânicas e cumprimento escatológico. |
| **Evangelhos** | Mateus, Marcos, Lucas, João | Interpretar à luz do Reino de Deus e do ministério de Jesus, comparando passagens paralelas nos Sinóticos e considerando a ênfase teológica única de cada evangelista. |
| **Epístolas** | Romanos, Filipenses, Hebreus, Tiago | Seguir o fluxo do argumento lógico, conjunções conectivas, ocasião histórica da carta, destinatários, problemas comunitários e a relação indissolúvel entre doutrina (indicativo) e prática (imperativo). |
| **Literatura Apocalíptica** | Daniel, Zacarias, Apocalipse | Interpretar símbolos, visões, imagética e horizonte escatológico à luz do contexto literário e do Antigo Testamento. Considerar perseguição, juízo, esperança e soberania divina quando o livro/passagem os sustentar, evitando previsões conspiratórias ou mapeamento literalista ingênuo de notícias modernas. |

---

## 4. Os Quatro Perfis Oficiais de Entrega

O repositório oferece quatro perfis editoriais, mas nenhum deles impõe uma quantidade fixa de seções, princípios, movimentos ou perguntas. O front matter registra `tipo` e, quando aplicável, `homiletica` ou `revisao`; o corpo do Markdown determina a composição real.

### Perfil 1: Devocional / Meditação Bíblica

* **Objetivo:** Edificação espiritual madura, meditação contemplativa e autoexame interior para o autor e pequenos grupos.
* **Tradução padrão para novos materiais:** NVI, salvo sobrescrita explícita, mantendo cotejo exegético discreto da ACF e dos termos originais na prosa quando iluminarem o sentido.
* **Arquitetura Editorial e Movimentos da Alma:**
  - **Fim de Rótulos Fixos/Enlatados:** Proibição de títulos corporativos ou infantis como "Contexto em 1 Minuto", "O Coração da Mensagem" ou "Princípios para Guardar no Coração". Os subtítulos (`h2`) devem ser orgânicos, poéticos e derivados do próprio texto bíblico.
  - **Quatro Movimentos Contemplativos:** O devocional conduz o leitor por uma jornada reflexiva natural:
    1. *A Cena e a Tensão:* A verdade bíblica em seu cenário humano original e o confronto com a nossa realidade.
    2. *O Segredo do Texto:* A iluminação da passagem e suas imagens originais.
    3. *O Espelho do Coração:* Onde a alma se esconde, resiste ou se apega a falsas seguranças (diagnóstico sem moralismo superficial).
    4. *O Repouso na Graça e a Resposta Silenciosa:* A suficiência de Cristo e perguntas que convidam à quietude.
* **Informação Técnica a Serviço da Contemplação:**
  - Nuances de hebraico ou grego e costumes históricos são entretecidos com leveza e beleza na prosa reflexiva como chaves de iluminação moral.
  - O devocional pode incluir uma gaveta lexical flexível (`<details class="lex-drawer">`), menos rígida e mais narrativa do que a dos estudos exegéticos, focada em aprofundar a compreensão contextual e cultural do termo principal.
* **Fôlego e Autoexame:**
  - **Extensão:** Fôlego médio equilibrado (~100 a 160 linhas; 700 a 1.100 palavras; 4 a 6 minutos de leitura lenta e ruminativa).
  - **Sondagem da Alma:** Conclui com apenas **1 ou 2 perguntas cortantes**, não óbvias e reflexivas, que tocam as motivações secretas e o medo de confiar na graça.
  - **Sem Orações Guiadas:** Proibição absoluta de orações prontas, deixando a alma em espaço de silêncio para a oração espontânea.

### Perfil 2: Estudo Exegético

* **Objetivo:** investigação histórico-gramatical e preparação teológica sólida centrada em uma perícope contínua; a entrega pode ou não incluir material para o púlpito.
* **Tradução padrão para novos materiais:** ACF, salvo sobrescrita explícita.
* **Progressão em Funil e Eliminação de Redundância:**
  - O estudo deve progredir em entendimento sem repetir informações: parte do cenário histórico e da ocasião concreta da escrita, avança pelo argumento do livro até a delimitação da perícope, aprofunda a exegese versículo a versículo (ou por unidades do texto) e culmina na síntese teológica e horizonte pastoral.
  - Não abrir o estudo com fichas catalográficas (`**Autor**`, `**Destinatários**`, `**Data**`, `**Ocasião**` seguidos de uma linha) que duplicam metadados do cabeçalho ou antecipam de forma telegráfica o que será explicado nas seções históricas.
* **Prosa Argumentativa e Hierarquia de Subtítulos (`h2` e `h3`):**
  - Erradicação de *bullet points* disfarçados: não usar sequências de subtítulos `###`, rótulos isolados em negrito ou pílulas soltas seguidos de apenas uma ou duas frases (como resumos capítulo a capítulo, cartões de "Certo / Provável / Em debate" ou listas numeradas de passos hermenêuticos).
  - Subtítulos `###` entram no índice lateral e devem ser reservados exclusivamente para subseções que sustentem múltiplos parágrafos de desenvolvimento e para cada versículo ou unidade da exegese central. Panoramas do argumento do livro, discussões de datação/autoria e desdobramentos pastorais devem ser redigidos em prosa contínua e articulada (recorrendo a listas ou tabelas apenas quando a comparação pontual for indispensável).
  - Não usar fórmulas burocráticas de trabalho de seminário ou sumário interno na prosa (como *"A ideia exegética da unidade pode ser formulada assim:"* ou *"A análise a seguir percorre essas unidades em ordem..."*): a tese da passagem e o movimento do texto devem emergir naturalmente na narrativa exegética.
* **Gavetas Lexicais Padronizadas (`<details class="lex-drawer">`):**
  - Cada versículo ou unidade exegética possui sua gaveta lexical com `<summary>` limpo e conciso (ex.: `Referência lexical e morfológica · μεριμνάω, προσευχή, γνωρίζω`), sem siglas de léxicos no título, apresentando no interior quadro ou tabela estruturada com lema, morfologia/sintaxe, campo semântico, sentido contextual e fontes acadêmicas consultadas (BDAG, Louw-Nida, HALOT, DCH, etc.).
* **Registro de escrita:** rigor histórico-gramatical aliado a uma prosa humana, fluida e envolvente desde a abertura — sem frieza de verbete acadêmico e sem didatismo artificial (sem metáforas inventadas, alegorias ou tom infantil). Siga o guia de voz editorial abaixo e execute obrigatoriamente uma revisão final de naturalidade com `humanizer-ptbr` antes de concluir o estudo.
* **Homilética:** proposição, movimentos, ilustrações, perguntas para grupo e apelo são entregáveis opcionais, ativados pelo pedido ou por `homiletica: true`.

### Perfil 3: Estudo Temático

* **Objetivo:** investigação bíblico-teológica e sistemática de um tema, atributo divino ou doutrina que atravessa o cânon bíblico articulando passagens do Antigo e do Novo Testamento em uma linha de pensamento contínua e aprofundada.
* **Tradução padrão para novos materiais:** ACF, salvo sobrescrita explícita.
* **Contrato de metadados:** exige obrigatoriamente `tema` no front matter; `passagem` resume as âncoras para o catálogo; `passagens_chave` estrutura o panorama canônico opcional (`antigo_testamento` e `novo_testamento`).
* **Arquitetura Narrativa e Conexão Orgânica:**
  - **Progressão Dialético-Cumulativa:** O estudo não deve ser um catálogo estático ou sumário maior de versículos agrupados mecanicamente por testamento. Ele deve desenvolver uma tese central onde cada seção responde, aprofunda e desdobra o problema teológico anterior com transições argumentativas explícitas.
  - **Prosa Argumentativa Sustentada:** Erradicação de listas enumeradas telegráficas (`1... 2... 3...`) na exegese. A exposição de cada perícope deve ser redigida em prosa reflexiva de alto fôlego (parágrafos articulados de 6 a 12 linhas), explicando o cenário histórico, a sintaxe, o argumento do autor e sua contribuição específica para o tema. A extensão do parágrafo deve servir ao desenvolvimento do raciocínio, não à ornamentação.
* **Seletividade de Âncoras e Protocolo Prévio Obrigatório:**
  - O estudo deve selecionar de 3 a 4 perícopes-âncora principais investigadas com profundidade exegética real. Textos complementares são tecidos organicamente na prosa como citações de sustentação.
  - **Protocolo de Alinhamento Prévio:** Antes de redigir qualquer novo estudo temático, a IA deve obrigatoriamente apresentar ao autor uma proposta contendo: (1) tese central, (2) âncoras exegéticas justificadas, (3) textos secundários e (4) arco de progressão teológica, aguardando aprovação prévia.
* **Gavetas Lexicais Densas:** Cada âncora principal possui sua própria gaveta lexical (`<details class="lex-drawer">`) posicionada após a exposição, focada no termo ou raiz nevrálgica da passagem com dados morfológicos, semânticos e fontes acadêmicas (HALOT/DCH para hebraico; BDAG/Louw-Nida para grego).
* **Integração Pastoral Orgânica:**
  - Proibição absoluta de fórmulas prontas, listas de autoajuda, tópicos clichês ("o que fazer", "como entender hoje") ou quebras artificiais de ritmo. A aplicação existencial (descanso da alma, oração perseverante, fidelidade na aflição) deve fluir naturalmente do texto sagrado.
  - **Registro de escrita:** mantenha uma voz ensaística adulta, teológica e viva, sem simplificar distinções necessárias nem cair em secura de manual. Use a linguagem figurada das próprias Escrituras e imagens concretas que realmente iluminem o argumento, seguindo a modulação de voz definida abaixo e a revisão de naturalidade em `humanizer-ptbr`.
  - Estudos temáticos não incluem proposição nem movimentos homiléticos. A reflexão pastoral permanece ligada ao argumento e às passagens examinadas.

### Perfil 4: Pregação (`pregacao`)

* **Objetivo:** arquivamento, leitura de púlpito e evolução iterativa (`R1`, `R2`, `R3`...) de esboços e manuscritos de pregações do autor, incluindo transcrições fiéis de esboços manuais enviados via pasta local `Esboços/`.
* **Contrato de metadados flexível:** apenas `id`, `tipo: pregacao` e `titulo` são obrigatórios. `passagem`, `tema`, `data`, `igreja`/`local`, `traducao`, `resumo`, `nota_revisao` e `estudo_origem` são todos opcionais (omitidos quando o esboço original não os informa).
* **Revisões em família:** a versão inicial vive em `estudo.md` (`revisao: R1` padrão) e revisões futuras ficam na mesma pasta (`r2.md`, `r3.md`...) compartilhando o mesmo `sermao_id`. O catálogo exibe a revisão mais recente enquanto a página de leitura permite alternar entre todas as versões.
* **Modo autor no navegador (GitHub API):** para visitantes sem token, a página é 100% leitura limpa (sem botões de edição nem anotações). Com um *Fine-grained Personal Access Token* restrito ao repositório salvo localmente no navegador, o autor desbloqueia anotações separadas por seção (`anotacoes/<id>.json`, instantâneas e sem disparar rebuild) e o editor de revisões (`Editar` ou `Nova revisão R2/R3...`) com commit direto em `Pregações/**` e publicação automática via GitHub Actions.
* **Sem `revisao.yml`:** pregações não utilizam quizzes/flashcards de revisão ativa; no modo de impressão e PDF, todos os controles do autor, notas e carimbos de data são suprimidos.

Em todos os perfis, a distinção entre observação textual, interpretação, inferência, síntese e aplicação deve aparecer naturalmente na prosa, sem etiquetas repetitivas nem formato de relatório de IA.

### Voz Editorial, Presença Autoral e Modulação

Os textos deste repositório devem soar como a escrita de uma pessoa real, lúcida e envolvida conduzindo outro leitor adulto pelo texto bíblico — nunca como um verbete asséptico de enciclopédia, relatório de seminário, texto de IA impessoal nem conversa informal de chat. O envolvimento nasce da força da cena histórica, da precisão das palavras bíblicas e do encadeamento vivo do raciocínio, **nunca** de metáforas inventadas para "facilitar", alegorias, tom escolar/infantil ou frases teatrais.

* **Princípios de escrita viva e humana (bússola, não fórmula):**
  - **Entrar pela cena ou tensão real do texto:** abra o estudo puxando o leitor para dentro do momento histórico, do conflito ou da pergunta que a própria passagem desperta. Datas, reis, geografia e contexto cultural entram costurados nesse movimento — mostrando *por que* importam para entender o texto — em vez de abrir com um fichamento cronológico frio (*"A narrativa de X transcorre no século..."*).
  - **Preferir sujeitos concretos a abstrações impessoais:** deixe pessoas, ações, lugares e escolhas do autor bíblico conduzirem a frase (*Naamã desce do carro*, *Lucas interrompe a frase no meio*, *Jesus olha para as pedras do templo*), em vez de uma fila de abstrações desencarnadas (*"a cláusula cumpre papel decisivo"*, *"o contraste evidencia"*, *"a formulação revela"*).
  - **Ligar cada dado histórico ou linguístico ao que muda na leitura:** se uma nuance de hebraico, grego ou arqueologia esclarece o sentido da frase, mostre logo o efeito na prosa; se for apenas dado técnico de apoio, deixe-o na gaveta lexical para manter o texto respirando.
  - **Envolvimento sem didatismo infantil nem metáforas forçadas:** confie na inteligência do leitor. Use apenas as imagens que já pertencem às Escrituras e ao mundo histórico da passagem; não crie analogias cotidianas artificiais, alegorias nem simplificações paternalistas para tornar o texto "acessível".
  - **Voz presente e ritmo orgânico:** quem escreve está junto com o leitor diante da Palavra — pode usar primeira pessoa do plural (*"nós"*) ou um convite natural à atenção quando o argumento pedir, sem falar de cima para baixo nem forçar intimidade. Varie o modo de abrir e desenvolver cada unidade ou versículo conforme o que o texto realmente exige, evitando coreografia espelhada entre seções.
* **Vícios típicos de IA em exegese a cortar sem concessão:**
  - **Abuso de contrastes binários (*"não X, mas Y"*, *"não apenas X, mas também Y"*, *"longe de X, Y"*):** dizer diretamente o que o texto afirma. Reservar a forma negativa apenas quando houver um equívoco real e específico a desfazer — nunca como cadência retórica repetida de parágrafo em parágrafo.
  - **Anúncios burocráticos e fórmulas de seminário:** cortar aberturas de sumário (*"A análise a seguir percorre versículo por versículo..."*), selos fixos (*"A ideia exegética da unidade pode ser formulada assim:"*) e compartimentos artificiais (*"No plano físico..."*, *"No plano teológico..."*, *"Em termos históricos..."*).
  - **Muletas de comentarista distante:** eliminar expressões de "apontador de quadro" (*"merece nota"*, *"chama atenção"*, *"merece atenção porque..."*, *"convém observar"*, *"percebe-se que"*, *"um detalhe confirma essa ênfase"*). Em vez de avisar que algo é notável, mostre diretamente o que o texto faz.
  - **Simetria mecânica e ênfase artificial:** evitar conclusões fatiadas em *"Primeiro... Segundo... Terceiro... Por fim..."*, slogans em negrito no meio dos parágrafos, travessões usados como dobradiça automática em quase todo parágrafo e frases curtas teatrais de impacto (*"E então acaba. De repente."*).
* **Modulação de temperatura por perfil e seção:** ajuste o equilíbrio entre rigor documental e proximidade conforme o perfil, sem jamais cair em frieza impessoal:
  - **Estudo Exegético:** *vivo, claro e envolvente desde o primeiro parágrafo*. Rigor histórico, textual e lexical não significa tom frio ou enciclopédico: o contexto histórico situa a cena com nitidez narrativa, a exposição por unidades caminha junto com o leitor dentro do texto e o horizonte pastoral nasce do mesmo fio condutor — sem partir o estudo em "metade acadêmica seca" e "final de sermão".
  - **Estudo Temático:** *ensaístico, autoral e rigoroso*, costurando as perícopes-âncora em uma investigação contínua onde cada texto responde à tensão anterior e desemboca organicamente na vida cristã.
  - **Devocional:** voz contemplativa, próxima e reflexiva desde a abertura, variando entre o tom *narrativo e humano* na cena inicial, *luminoso e claro* na exposição do texto, *direto e honesto* no espelho do coração e *sereno* no repouso na graça.
  - **Pregação:** registro mais oral, direto e comunitário, preservando a fluidez de púlpito.
* **Divisão clara de papéis e revisão obrigatória:** `estudos-teologicos` governa método, estrutura, evidência exegética e condução da prosa bíblica; esta seção de `CONTEXT.md` define a voz editorial do repositório; `humanizer-ptbr` deve ser aplicado como **passagem obrigatória de revisão final** antes de fechar qualquer estudo novo ou revisado, verificando naturalidade, ritmo e remoção integral dos vícios listados acima sem perder rigor nem evidência.

---

## 5. Design System: Padrão Visual *Paper & Forest*

Todos os arquivos HTML devem seguir rigorosamente este design system editorial calibrado para ergonomia de estudo:

```css
:root {
  /* Cores Principais */
  --bg: #f3f0e8;          /* Fundo quente tipo papel antigo */
  --paper: #fffdf8;       /* Fundo de cartões e áreas de leitura */
  --paper-2: #ece9df;     /* Fundo secundário para destaques sutis */
  --ink: #16201c;         /* Cor do texto principal (alto contraste > 11:1) */
  --muted: #47544d;       /* Textos de apoio e parágrafos secundários */
  --forest: #30493a;      /* Verde floresta para títulos e destaques */
  --forest-2: #20372a;    /* Verde escuro profundo para banners e cabeçalhos */
  --rust: #a64d2e;        /* Terracota para kickers e ênfases */
  --rust-dark: #8c3b20;   /* Terracota escuro de alto contraste para numerações */
  --gold: #b68a43;        /* Ocre dourado para bordas de atenção e avisos */
  --line: #c9c8bd;        /* Linhas divisórias principais */
  --soft-line: #deddd4;   /* Linhas divisórias suaves */
  
  /* Escala Tipográfica Equilibrada */
  --font-serif: "Newsreader", Georgia, "Times New Roman", serif;
  --font-sans: "DM Sans", system-ui, -apple-system, sans-serif;
  --reading-size: 18px;   /* Base desktop (17px no mobile) com line-height 1.75 */
  --page: 1320px;
  --topbar: 68px;
}
```

### Escala de Títulos e Parágrafos:
- `h1` (Título Principal): `clamp(2.2rem, 3.8vw, 3.2rem)`, `line-height: 1.12`.
- `h2` (Títulos de Seção): `clamp(1.75rem, 2.5vw, 2.3rem)`, `line-height: 1.22`.
- `h3` (Subseções, Versículos, Movimentos): `1.45rem`, `line-height: 1.28`.
- `.section-lead` (Parágrafo Guia): `1.14rem`, `line-height: 1.65`, cor `--muted`.
- Corpo de texto (`.prose p`): `1.05rem` (~19px), `line-height: 1.75`.
- Largura máxima de linha de leitura: `74ch` (evita fadiga ocular e quebra excessiva).

### Regras de Interatividade e Ergonomia:
1. **Gavetas Lexicais com `<details class="lex-drawer">` e Tooltips (`.lex-term`):**
   - `<summary>` estilizado com título limpo e conciso, sem siglas de léxicos ou dicionários no cabeçalho (evitando quebra de linha na UI), e botão/badge de alternância à direita.
   - Ao abrir, exibe a tabela/cartões com termos, morfologia, campos semânticos e as referências bibliográficas dos léxicos consultados (BDAG, HALOT, etc.) posicionadas elegantemente ao final do conteúdo interno.
   - Nos textos corridos e em tabelas não lexicais (fora de `<details class="lex-drawer">`), **todos** os termos e expressões/frases bíblicas originais (hebraico, aramaico ou grego) recebem `<span class="lex-term" data-tooltip="...">termo</span>` destacado em **negrito e itálico** — nunca devem ser formatados como código inline em crases (`` `...` ``) nem deixados soltos em itálico sem tooltip. A tooltip deve trazer um resumo lexical calibrado que **acrescente entendimento real** (sentido básico, nuance semântica ou força da flexão no contexto), evitando repetir literalmente a explicação já dada na frase ao redor e mantendo equilíbrio entre concisão e substância (sem excesso técnico). Repetições da mesma forma exata ao longo do estudo devem compartilhar **idêntica tooltip** e manter a mesma grafia (preferindo o original seguido da transliteração entre parênteses, evitando duplicar o mesmo vocábulo no Glossário do PDF ora no original, ora apenas transliterado), diferenciando-se apenas quando houver mudança de número (plural/singular) ou conjugação/flexão. Quando houver apenas transliteração, o tooltip é aplicado sobre ela; quando houver o par original–transliteração, o tooltip é aplicado sobre o termo na língua original. As tabelas lexicais internas das gavetas permanecem inalteradas.
2. **Navegação Fixa Inteligente:**
   - Desktop: Índice lateral sticky com destaque visual em verde floresta suave no item ativo e botão minimalista no cabeçalho superior para recolher/expandir o índice (`estudos_toc_collapsed_v1`), ampliando confortavelmente a largura útil de leitura sem exceder o teto ergonômico (`82ch`–`84ch`).
   - Mobile: Barra horizontal de pílulas com rolagem suave automática para o item ativo e alvos de toque confortáveis.
3. **Política de Imagens:**
   - Arquivos locais de mapas e diagramas ficam na pasta do estudo (`./nome-imagem.png`).
   - Quando não houver imagem, utilizar o container com placeholder neutro elegante.
4. **Formatação de Datas em Padrão Brasileiro (`DD/MM/AAAA`):**
   - No front matter YAML, mantém-se a data em formato ISO (`AAAA-MM-DD`) para consistência editorial e de ordenação cronológica.
   - Em todas as superfícies visuais (hero meta, rodapés e cartões da biblioteca), a data é apresentada no formato brasileiro `DD/MM/AAAA` (ex.: `10/09/2026`).
5. **Apresentação em Impressão e PDF (Navegação, Glossário e Referências):**
   - No PDF e modo de impressão, suprime-se a data e a hora do cabeçalho (`.hero-meta-date { display: none !important; }`), mantendo apenas os dados centrais do tema/título/passagem e garantindo um cabeçalho limpo sem carimbos de geração. A imagem de abertura permanece centralizada e o modo de impressão força sempre o esquema claro (blindado contra vazamentos de `html[data-theme="dark"]` em metadados, legendas e gavetas lexicais).
   - **Sumário clicável estilizado:** todos os estudos geram automaticamente em PDF um bloco editorial de **Sumário** (`templates/components/pdf-toc.html.j2`, visível apenas em `@media print`) com links internos clicáveis para cada seção (`h2`), subseção (`h3`), Apêndice de Glossário e Referências Bibliográficas — posicionado harmoniosamente na **Página 1** em devocionais (`.pdf-toc--inline-first-page`) para evitar lacuna vazia, e em página própria e única (`break-before: page; break-after: page; break-inside: avoid;`) em estudos exegéticos e temáticos.
   - **Sidebar de tópicos e subtópicos (PDF Outlines / Bookmarks):** o `build.py` injeta automaticamente marcadores hierárquicos (`pypdf`, `PageMode: /UseOutlines`) a partir dos destinos nomeados do documento, permitindo navegação direta pela barra lateral esquerda nos aplicativos de leitura de PDF (Sumário, `h2` → `h3` aninhados, Glossário e Referências).
   - **Glossário Lexical numerado com links internos:** todos os termos marcados com `<span class="lex-term" data-tooltip="...">` na prosa recebem automaticamente no build um link interno (`.lex-term-link`, inativo na web para preservar o tooltip interativo e clicável no PDF) acompanhado de numeração sobrescrita (`¹`, `²`, `³`..., exibida apenas no PDF com `<bdi>` para permanecer à direita mesmo em palavras hebraicas) que direciona exatamente ao verbete correspondente no **Glossário Lexical** ao final do PDF (`templates/components/pdf-appendices.html.j2`), onde cada entrada exibe número, termo original e transliteração logo abaixo na mesma linha.
   - **Referências Bibliográficas ABNT com links diretos ao texto usado:** ao final do PDF (em todos os perfis, incluindo devocionais, estudos temáticos, estudos exegéticos e pregações), o build consolida automaticamente a seção **Referências Bibliográficas** no padrão **ABNT NBR 6023** (ordem alfabética, entrada em caixa alta, título em negrito, **alinhamento integral à esquerda** e sem repetir o rodapé da web) a partir do front matter (`fontes_textuais`, `lexicos`, `imagens`, `passagem`, `passagens_chave`, `traducao`) e dos links externos citados no corpo/gavetas lexicais. Todos os links externos abrem em nova aba (`target="_blank" rel="noopener noreferrer"`) e, para edições bíblicas (ACF, NVI, ARA, BHS/WLC, LXX, NA28 e Textus Receptus), apontam diretamente para o **trecho bíblico realmente usado no estudo** (a passagem principal em exegéticos, devocionais e pregações; todas as passagens-âncora usadas em estudos temáticos, filtradas por testamento nas edições originais AT/NT). Por isso, todo novo estudo ou devocional deve preencher `passagem` (ou `passagens_chave`), `traducao`, `fontes_textuais`, `lexicos` e créditos de `imagens` com precisão no front matter.
6. **Quebra Semântica em Grades e Rótulos Curtos:**
   - Em colunas estreitas de tabelas e rótulos compostos, uma quebra de linha nunca deve mutilar uma unidade de sentido (como separar o nome/sigla do livro do número do capítulo e versículo).
   - O processo de build (`protect_semantic_units` em `build.py`) une automaticamente referências bíblicas, marcadores (`v.`, `vv.`, `cap.`, `cf.`) e datas (`a.C.`, `d.C.`) com espaço não-quebrável, deixando espaços quebráveis apenas nos limites lógicos (após `;` ou entre o título da unidade e seus paralelos). Para pares simbólicos ou rótulos curtos customizados (ex.: `A / A'`), utilize `&nbsp;` no Markdown.
   - As células de tabelas (`.prose th, .prose td` e `.lex-drawer-body table`) utilizam `vertical-align: middle`, garantindo equilíbrio visual entre linhas curtas e colunas de múltiplas linhas.
7. **Leitura Ativa e Revisão Ativa no Desktop (`revisao.yml`):**
   - Estudos do tipo `estudo_exegetico` e `estudo_tematico` podem incluir o arquivo irmão opcional `revisao.yml` (`version: 1`) na pasta do estudo para alimentar a coluna marginal direita (`.study-rail`) e o painel deslizante lateral (`.review-drawer`). `devocional` permanece sem revisão ativa.
   - **Exclusivo de Desktop (`>= 1180px`):** Tanto as perguntas de leitura ativa quanto os botões e o drawer de revisão ficam completamente ocultos abaixo de `1180px` (mobile/tablet) e em `@media print` / geração de PDF (`display: none !important`).
   - **Granularidade:** Perguntas de `leitura_ativa` são textuais (sem dicas nem respostas prontas) e ancoram-se em cada `h3` (ou nos `h2` em estudos temáticos sem `h3`). Os botões e sessões de `revisao_secoes` vinculam-se estritamente aos títulos `h2`.
   - **Composição e Antiviés:** Cada `h2` deve possuir no mínimo **6 itens** (`>= 2 quiz`, `>= 2 flashcard`, `>= 2 aberta`) cobrindo os três níveis (`facil`, `intermediario`, `dificil`) em ordem embaralhada e indistinguível visualmente na interface (pontuação ponderada 1/2/3 apenas no resultado final). As dificuldades devem alternar entre formatos e seções sem padrão implícito, evitando viés de extensão ou distratores óbvios nas múltiplas escolhas e priorizando a lógica central do estudo e o sentido teológico dos termos-chave (aceitando transliterações sem acento e equivalentes conceituais nos flashcards).

---

## 6. Servidor Local e Acesso Mobile (Wi-Fi & 4G)

O repositório inclui um servidor HTTP nativo em Python (`server.py`) de dependência zero para servir a saída já gerada em `dist/`, projetado para leitura ergonômica tanto no computador quanto no celular/tablet. Se a saída ainda não existir, ele executa o build completo uma vez.

### Como Iniciar o Servidor:
```bash
python server.py
```

### Modos de Conexão Suportados:
1. **Computador (Local):** `http://localhost:8000`
2. **Celular no mesmo Wi-Fi:** `http://<IP-LOCAL>:8000` (o IP local é exibido automaticamente no terminal ao iniciar o script).
3. **Fora de Casa via 4G / Rede Celular:**
   - **Opção 1 (Recomendada / Segura):** Usar o **Tailscale** no PC e no celular (acesse via `http://<IP-Tailscale>:8000` de qualquer lugar do mundo com criptografia de ponta a ponta).
   - **Opção 2 (Túnel Cloudflare):** Em outro terminal, execute `cloudflared tunnel --url http://localhost:8000` para gerar um link HTTPS público temporário e seguro.

### Build e indexação:
- Execute `py -X utf8 build.py` para regenerar HTML, PDF, manifesto e `dist/index.html`; use `py -X utf8 build.py <id>` para um estudo específico.
- O índice é renderizado pelo build a partir do front matter/manifesto e não tenta descobrir metadados lendo HTML. O `server.py` apenas serve essa saída.
- Os templates utilizam links relativos e `href="/"` no topo para retornar à biblioteca inicial com um toque no celular.
