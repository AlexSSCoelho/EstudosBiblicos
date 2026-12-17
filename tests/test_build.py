import os
import tempfile
import unittest
from pathlib import Path

import build


class BuildMetadataTests(unittest.TestCase):
    def setUp(self) -> None:
        self.path = Path("tests/fixture-estudo.md")
        self.base = {
            "id": "material-de-teste",
            "tipo": "devocional",
            "titulo": "Material de teste",
            "passagem": "João 1:1",
            "data": "2026-09-09",
            "resumo": "Resumo de teste.",
        }

    def test_devotional_defaults_to_nvi(self) -> None:
        metadata = build.normalize_metadata(self.base, self.path)
        self.assertEqual(metadata["traducao"], "NVI")
        self.assertTrue(metadata["traducao_inferida"])

    def test_exegetical_defaults_to_acf(self) -> None:
        metadata = build.normalize_metadata(
            {**self.base, "id": "estudo-de-teste", "tipo": "estudo_exegetico"},
            self.path,
        )
        self.assertEqual(metadata["traducao"], "ACF")
        self.assertTrue(metadata["traducao_inferida"])

    def test_thematic_defaults_to_acf_and_requires_tema(self) -> None:
        # Sem tema deve falhar
        with self.assertRaises(build.BuildError):
            build.normalize_metadata(
                {**self.base, "id": "estudo-tematico-teste", "tipo": "estudo_tematico"},
                self.path,
            )
        # Com tema deve passar e assumir ACF
        metadata = build.normalize_metadata(
            {**self.base, "id": "estudo-tematico-teste", "tipo": "estudo_tematico", "tema": "Teologia Própria"},
            self.path,
        )
        self.assertEqual(metadata["traducao"], "ACF")
        self.assertTrue(metadata["traducao_inferida"])
        self.assertEqual(metadata["tema"], "Teologia Própria")
        self.assertFalse(metadata["homiletica"])

        with self.assertRaisesRegex(build.BuildError, "estudos temáticos não incluem"):
            build.normalize_metadata(
                {
                    **self.base,
                    "id": "estudo-tematico-teste",
                    "tipo": "estudo_tematico",
                    "tema": "Teologia Própria",
                    "homiletica": True,
                },
                self.path,
            )

    def test_thematic_aliases_and_unknown_type_rejection(self) -> None:
        for alias in ("tematico", "estudo_doutrinario"):
            metadata = build.normalize_metadata(
                {**self.base, "tipo": alias, "tema": "Atributos"},
                self.path,
            )
            self.assertEqual(metadata["tipo"], "estudo_tematico")

        with self.assertRaises(build.BuildError):
            build.normalize_metadata(
                {**self.base, "tipo": "tipo_desconhecido"},
                self.path,
            )

    def test_passagens_chave_validation_and_normalization(self) -> None:
        valid_yaml = {
            **self.base,
            "tipo": "estudo_tematico",
            "tema": "Doutrina",
            "passagens_chave": {
                "antigo_testamento": [{"ref": "Ml 3.6", "texto": "Eu não mudo"}],
                "novo_testamento": [{"ref": "Tg 1.17"}],
            },
        }
        meta = build.normalize_metadata(valid_yaml, self.path)
        self.assertEqual(len(meta["passagens_chave"]["antigo_testamento"]), 1)
        self.assertEqual(meta["passagens_chave"]["antigo_testamento"][0]["texto"], "Eu não mudo")
        self.assertNotIn("texto", meta["passagens_chave"]["novo_testamento"][0])

        # Seção inesperada deve falhar
        invalid_yaml = {
            **self.base,
            "tipo": "estudo_tematico",
            "tema": "Doutrina",
            "passagens_chave": {"apocrifos": [{"ref": "Tobias 1.1"}]},
        }
        with self.assertRaises(build.BuildError):
            build.normalize_metadata(invalid_yaml, self.path)

        # Item sem ref deve falhar
        invalid_ref = {
            **self.base,
            "tipo": "estudo_tematico",
            "tema": "Doutrina",
            "passagens_chave": {"novo_testamento": [{"texto": "sem ref"}]},
        }
        with self.assertRaises(build.BuildError):
            build.normalize_metadata(invalid_ref, self.path)

    def test_external_links_open_in_new_tab(self) -> None:
        md = "Visite o [Logeion](https://logeion.uchicago.edu/) e veja o [mapa local](./mapa.png) e a [seção](#sec)."
        html, _ = build.render_markdown(md)
        self.assertIn('href="https://logeion.uchicago.edu/" target="_blank" rel="noopener noreferrer"', html)
        self.assertNotIn('href="./mapa.png" target="_blank"', html)
        self.assertNotIn('href="#sec" target="_blank"', html)

    def test_semantic_units_preserve_non_breaking_spaces_in_prose_and_tables(self) -> None:
        md = (
            "## Mateus 24.3–14\n\n"
            "| Unidade e Paralelos | Movimento |\n"
            "| :--- | :--- |\n"
            "| **vv. 4–5** (Mc 13.5–6; Lc 21.8) | Confira 1 Co 15.1–4 em 70 d.C. |\n\n"
            "Código `Lc 21.8` não é alterado.\n"
        )
        html, _ = build.render_markdown(md)
        self.assertIn("<strong>vv.\u00a04–5</strong> (Mc\u00a013.5–6; Lc\u00a021.8)", html)
        self.assertIn("1\u00a0Co\u00a015.1–4 em 70\u00a0d.C.", html)
        self.assertIn("<code>Lc 21.8</code>", html)
        self.assertIn(">Mateus 24.3–14</h2>", html)

    def test_explicit_translation_wins(self) -> None:
        metadata = build.normalize_metadata(
            {**self.base, "traducao": "ARA"},
            self.path,
        )
        self.assertEqual(metadata["traducao"], "ARA")
        self.assertFalse(metadata["traducao_inferida"])

    def test_format_date_br(self) -> None:
        self.assertEqual(build.format_date_br("2026-09-10"), "10/09/2026")
        self.assertEqual(build.format_date_br("2026-07-19"), "19/07/2026")
        self.assertEqual(build.format_date_br("data-invalida"), "data-invalida")
        metadata = build.normalize_metadata(self.base, self.path)
        self.assertEqual(metadata["data_formatada"], "09/09/2026")

    def test_null_translation_uses_default_and_optional_fields_are_safe(self) -> None:
        for translation in (None, "", "   "):
            metadata = build.normalize_metadata(
                {**self.base, "traducao": translation, "tema": None, "autor": None},
                self.path,
            )
            self.assertEqual(metadata["traducao"], "NVI")
            self.assertTrue(metadata["traducao_inferida"])
            self.assertEqual(metadata["tema"], "")
            self.assertEqual(metadata["autor"], "")
            self.assertEqual(metadata["tese"], "")


class BuildRenderingTests(unittest.TestCase):
    def test_lexical_drawer_renders_markdown_inside_details(self) -> None:
        html, toc = build.render_markdown(
            """## Unidade\n\n<details class=\"lex-drawer\">\n<summary>Gramática</summary>\n\n**Lema**\n\nTexto consultável.\n</details>\n"""
        )
        self.assertIn('<details class="lex-drawer">', html)
        self.assertIn("<strong>Lema</strong>", html)
        self.assertIn('class="lex-drawer-body"', html)
        self.assertIn('class="lex-toggle-badge"', html)
        self.assertEqual(toc[0]["name"], "Unidade")

    def test_verse_detection_and_badges_in_toc_and_body(self) -> None:
        md = "## Contexto\n\nVisão geral.\n\n4.6\n\n### Oração e gratidão\n\nTexto de exposição.\n\n4.6–7\n\n### Oração e paz\n\nTexto da unidade.\n"
        html, toc = build.render_markdown(md)
        self.assertIn('class="verse-marker"', html)
        self.assertIn('>Versículo</span> 4.6', html)
        self.assertIn('>Versículos</span> 4.6–7', html)
        self.assertEqual(len(toc), 3)
        self.assertEqual(toc[0]["badge"], "01")
        self.assertEqual(toc[0]["badge_type"], "number")
        self.assertEqual(toc[1]["badge"], "v. 6")
        self.assertEqual(toc[1]["badge_type"], "verse")
        self.assertTrue(toc[1]["is_verse"])
        self.assertEqual(toc[2]["badge"], "·")
        self.assertEqual(toc[2]["verse_range"], "4.6–7")

    def test_numbered_biblical_books_are_not_mistaken_for_verses_in_toc(self) -> None:
        md = "## 1 Samuel 15.10–31: O mistério das antropopatias\n\nTexto de exposição.\n"
        _html, toc = build.render_markdown(md)
        self.assertEqual(len(toc), 1)
        self.assertEqual(toc[0]["badge"], "01")
        self.assertEqual(toc[0]["badge_type"], "number")
        self.assertFalse(toc[0]["is_verse"])

    def test_minimal_devotional_and_exegetical_render_without_optional_fields(self) -> None:
        cases = (
            ("devocional", "devocional-minimo", "NVI"),
            ("estudo_exegetico", "estudo-minimo", "ACF"),
        )
        old_output_root = build.STUDY_OUTPUT_ROOT
        try:
            with tempfile.TemporaryDirectory(dir=Path.cwd()) as temp_dir:
                root = Path(temp_dir)
                build.STUDY_OUTPUT_ROOT = root / "dist" / "estudos"
                for study_type, study_id, translation in cases:
                    source = root / f"{study_id}.md"
                    source.write_text(
                        f"""---\nid: {study_id}\ntipo: {study_type}\ntitulo: Material mínimo\npassagem: Salmo 1\ndata: 2026-09-09\ntraducao: null\nresumo: Exposição organizada por unidade.\nhomiletica: false\n---\n\n## Unidade literária\n\nO conteúdo define a estrutura.\n""",
                        encoding="utf-8",
                    )
                    study = build.load_study(source)
                    card = build.render_study(study, build.environment(), skip_pdf=True)
                    html = (build.STUDY_OUTPUT_ROOT / study_id / f"{study_id}.html").read_text(
                        encoding="utf-8"
                    )
                    self.assertEqual(study.metadata["traducao"], translation)
                    self.assertEqual(card["traducao"], translation)
                    self.assertNotIn("None", html)
                    self.assertIn("Unidade literária", html)
        finally:
            build.STUDY_OUTPUT_ROOT = old_output_root

    def test_image_without_optional_fields_renders_for_string_and_mapping(self) -> None:
        old_output_root = build.STUDY_OUTPUT_ROOT
        try:
            with tempfile.TemporaryDirectory(dir=Path.cwd()) as temp_dir:
                root = Path(temp_dir)
                build.STUDY_OUTPUT_ROOT = root / "dist" / "estudos"
                (root / "figura.png").write_bytes(b"not-a-real-image")
                cases = (
                    ("imagem-string", '  - "./figura.png"'),
                    ("imagem-mapping", '  - src: "./figura.png"'),
                )
                for study_id, image_yaml in cases:
                    source = root / f"{study_id}.md"
                    source.write_text(
                        f"""---\nid: {study_id}\ntipo: devocional\ntitulo: Material com imagem\npassagem: Salmo 1\ndata: 2026-09-09\nresumo: Renderização de imagem sem campos opcionais.\nimagens:\n{image_yaml}\n---\n\n## Unidade\n\nTexto do estudo.\n""",
                        encoding="utf-8",
                    )
                    study = build.load_study(source)
                    build.render_study(study, build.environment(), skip_pdf=True)
                    html = (
                        build.STUDY_OUTPUT_ROOT / study_id / f"{study_id}.html"
                    ).read_text(encoding="utf-8")
                    self.assertIn('src="./figura.png"', html)
                    self.assertIn('alt="Imagem de apoio ao estudo"', html)
                    self.assertIn('decoding="sync"', html)
                    self.assertIn('fetchpriority="high"', html)
                    self.assertNotIn("None", html)
        finally:
            build.STUDY_OUTPUT_ROOT = old_output_root

    def test_unified_reading_desk_and_no_placeholder_hero(self) -> None:
        for slug in (
            "todas.html",
            "devocionais.html",
            "estudos-expositivos.html",
            "estudos-tematicos.html",
            "pregacoes.html",
        ):
            html = (Path("dist/tipos") / slug).read_text(encoding="utf-8")
            self.assertIn("reading-desk-page", html, msg=f"{slug} fora da Mesa de Leitura")
            self.assertIn('id="desk-list"', html)
            self.assertIn('id="desk-sheet-viewport"', html)
            self.assertIn('id="desk-catalog-data"', html)

        dev_html = Path("dist/estudos/romanos-12-2-devocional/index.html").read_text(encoding="utf-8")
        self.assertIn("hero--no-media", dev_html)
        self.assertNotIn("hero-placeholder", dev_html)


class BuildValidationTests(unittest.TestCase):
    def test_mobile_toc_uses_dropdown_without_scrolling_page_on_activate(self) -> None:
        source_script = Path("assets/study.js").read_text(encoding="utf-8")
        generated_script = Path("dist/assets/study.js").read_text(encoding="utf-8")
        self.assertEqual(source_script, generated_script)
        self.assertIn('mobile-toc-trigger', source_script)
        self.assertIn('tocList.scrollTo({ top: Math.max(0, top), behavior: "auto" });', source_script)
        self.assertNotIn('link.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" })', source_script)

    def test_workflow_rebuilds_when_any_study_file_changes(self) -> None:
        workflow = Path(".github/workflows/build-estudos.yml").read_text(encoding="utf-8")
        self.assertIn('      - "Pregações/**"', workflow)
        self.assertNotIn('      - "Pregações/**/estudo.md"', workflow)

    def test_base64_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            source_dir = Path(temp_dir)
            source = source_dir / "estudo.md"
            source.write_text("---\n---\n", encoding="utf-8")
            study = build.Study(
                metadata={},
                body="![mapa](data:image/png;base64,abc)",
                body_html="<img src=\"data:image/png;base64,abc\">",
                toc=[],
                source_path=source,
            )
            with self.assertRaises(build.BuildError):
                build.validate_source(study)

    def test_front_matter_base64_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            source = Path(temp_dir) / "estudo.md"
            study = build.Study(
                metadata={"imagens": [{"src": "data:image/png;base64,abc"}]},
                body="",
                body_html="",
                toc=[],
                source_path=source,
            )
            with self.assertRaises(build.BuildError):
                build.validate_source(study)

    def test_traversal_in_front_matter_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            source = Path(temp_dir) / "estudo.md"
            study = build.Study(
                metadata={"imagens": [{"src": "../segredo.png"}]},
                body="",
                body_html="",
                toc=[],
                source_path=source,
            )
            with self.assertRaises(build.BuildError):
                build.validate_source(study)

    def test_html_image_reference_is_validated(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            source_dir = Path(temp_dir)
            source = source_dir / "estudo.md"
            study = build.Study(
                metadata={},
                body="",
                body_html='<img src="./figura.png">',
                toc=[],
                source_path=source,
            )
            with self.assertRaises(build.BuildError):
                build.validate_source(study)

    def test_traversal_in_html_reference_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            source = Path(temp_dir) / "estudo.md"
            study = build.Study(
                metadata={},
                body="",
                body_html='<img src="../segredo.png">',
                toc=[],
                source_path=source,
            )
            with self.assertRaises(build.BuildError):
                build.validate_source(study)

    def test_local_html_reference_with_query_is_supported(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            source_dir = Path(temp_dir)
            source = source_dir / "estudo.md"
            (source_dir / "figura.png").write_bytes(b"not-a-real-image")
            study = build.Study(
                metadata={},
                body="",
                body_html=(
                    '<img src="./figura.png?versao=1#top">'
                    '<a href="https://example.com">Fonte</a>'
                ),
                toc=[],
                source_path=source,
            )
            build.validate_source(study)

    @unittest.skipUnless(hasattr(os, "symlink"), "symlink não disponível")
    def test_symlink_outside_study_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            root = Path(temp_dir)
            source_dir = root / "estudo"
            source_dir.mkdir()
            outside = root / "segredo.png"
            outside.write_bytes(b"secret")
            link = source_dir / "atalho.png"
            try:
                os.symlink(outside, link)
            except OSError as exc:
                self.skipTest(f"criação de symlink não autorizada: {exc}")
            study = build.Study(
                metadata={"imagens": [{"src": "./atalho.png"}]},
                body="",
                body_html="",
                toc=[],
                source_path=source_dir / "estudo.md",
            )
            with self.assertRaises(build.BuildError):
                build.validate_source(study)


class ReviewContractTests(unittest.TestCase):
    def _write_sample_review(self, directory: Path, section_id: str = "secao-principal") -> None:
        (directory / "revisao.yml").write_text(
            f"""version: 1
leitura_ativa:
  - target_id: subsecao-teste
    perguntas:
      - "Qual o contraste central desta subseção?"
revisao_secoes:
  - section_id: {section_id}
    itens:
      - id: q1
        tipo: quiz
        dificuldade: facil
        enunciado: "Pergunta 1?"
        alternativas:
          - texto: "A"
            correta: true
          - texto: "B"
            correta: false
          - texto: "C"
            correta: false
          - texto: "D"
            correta: false
        justificativa: "Justificativa 1."
      - id: q2
        tipo: quiz
        dificuldade: intermediario
        enunciado: "Pergunta 2?"
        alternativas:
          - texto: "A"
            correta: false
          - texto: "B"
            correta: true
          - texto: "C"
            correta: false
          - texto: "D"
            correta: false
        justificativa: "Justificativa 2."
      - id: f1
        tipo: flashcard
        dificuldade: intermediario
        frente: "Termo 1?"
        resposta_principal: "Chave 1"
        aceitas: ["chave 1"]
        nota_explicativa: "Nota 1."
      - id: f2
        tipo: flashcard
        dificuldade: facil
        frente: "Termo 2?"
        resposta_principal: "Chave 2"
        aceitas: ["chave 2"]
        nota_explicativa: "Nota 2."
      - id: a1
        tipo: aberta
        dificuldade: dificil
        enunciado: "Aberta 1?"
        resposta_modelo: "Modelo 1."
        rubrica:
          nucleos:
            - rotulo: "Núcleo 1"
              termos: ["nucleo", "ideia"]
            - rotulo: "Núcleo 2"
              expressoes: ["outro ponto"]
      - id: a2
        tipo: aberta
        dificuldade: dificil
        enunciado: "Aberta 2?"
        resposta_modelo: "Modelo 2."
        rubrica:
          nucleos:
            - rotulo: "Núcleo A"
              termos: ["alfa"]
            - rotulo: "Núcleo B"
              termos: ["beta"]
""",
            encoding="utf-8",
        )

    def test_filipenses_pilot_review_loads_and_renders(self) -> None:
        study = build.load_study(
            Path("Pregações/2026-07-19 - Filipenses 4.6-9 - IPR Paranaíba-MS/estudo.md")
        )
        self.assertIsNotNone(study.review)
        assert study.review is not None
        self.assertEqual(len(study.review["leitura_ativa"]), 7)
        self.assertEqual(len(study.review["revisao_secoes"]), 5)
        for sec in study.review["revisao_secoes"]:
            self.assertGreaterEqual(len(sec["itens"]), 6)

        generated = Path("dist/estudos/filipenses-4-6-9/index.html").read_text(encoding="utf-8")
        self.assertIn('id="study-review-data"', generated)
        self.assertIn('id="study-rail"', generated)
        self.assertIn('assets/review.js', generated)

    def test_all_exegetical_and_thematic_studies_have_valid_reviews(self) -> None:
        expected = {
            "filipenses-4-6-9": (5, 7),
            "daniel-3-16-18": (4, 6),
            "mateus-24-3-14": (4, 14),
            "a-imutabilidade-de-deus": (7, 7),
        }
        studies = {study.study_id: study for study in build.find_studies()}
        for study_id, (expected_h2, expected_prompts) in expected.items():
            self.assertIn(study_id, studies)
            study = studies[study_id]
            self.assertIsNotNone(study.review, msg=f"{study_id} sem revisao.yml")
            assert study.review is not None
            self.assertEqual(len(study.review["revisao_secoes"]), expected_h2)
            self.assertEqual(len(study.review["leitura_ativa"]), expected_prompts)
            for section in study.review["revisao_secoes"]:
                self.assertGreaterEqual(len(section["itens"]), 6)

            generated = Path(f"dist/estudos/{study_id}/index.html").read_text(encoding="utf-8")
            self.assertIn('id="study-review-data"', generated)
            self.assertIn('id="study-rail"', generated)
            self.assertIn('assets/review.js', generated)

        for study in studies.values():
            if study.metadata.get("tipo") == "devocional":
                self.assertIsNone(study.review)
                generated = Path(f"dist/estudos/{study.study_id}/index.html").read_text(
                    encoding="utf-8"
                )
                self.assertNotIn('id="study-review-data"', generated)
                self.assertNotIn('assets/review.js', generated)

    def test_devotional_rejects_revisao_yml(self) -> None:
        with tempfile.TemporaryDirectory(dir=Path.cwd()) as temp_dir:
            root = Path(temp_dir)
            study_path = root / "estudo.md"
            study_path.write_text(
                """---
id: dev-teste
tipo: devocional
titulo: Devocional teste
passagem: Sl 23.1
data: 2026-10-01
resumo: Resumo.
---

## Seção principal

### Subseção teste

Texto.
""",
                encoding="utf-8",
            )
            self._write_sample_review(root)
            with self.assertRaisesRegex(build.BuildError, "estudos expositivos e temáticos"):
                build.load_study(study_path)

    def test_review_section_must_target_h2_not_h3(self) -> None:
        with tempfile.TemporaryDirectory(dir=Path.cwd()) as temp_dir:
            root = Path(temp_dir)
            study_path = root / "estudo.md"
            study_path.write_text(
                """---
id: exe-teste
tipo: estudo_exegetico
titulo: Exegético teste
passagem: Fp 4.6
data: 2026-10-01
resumo: Resumo.
---

## Seção principal

### Subseção teste

Texto.
""",
                encoding="utf-8",
            )
            self._write_sample_review(root, section_id="subsecao-teste")
            with self.assertRaisesRegex(build.BuildError, "h2"):
                build.load_study(study_path)


class SermonModuleTests(unittest.TestCase):
    def setUp(self) -> None:
        self.path = Path("tests/fixture-pregacao.md")

    def test_sermon_allows_minimal_metadata_without_optional_fields(self) -> None:
        metadata = build.normalize_metadata(
            {
                "id": "sermao-minimo",
                "tipo": "pregacao",
                "titulo": "A Graça que Sustenta",
            },
            self.path,
        )
        self.assertEqual(metadata["tipo"], "pregacao")
        self.assertEqual(metadata["revisao"], "R1")
        self.assertEqual(metadata["revisao_numero"], 1)
        self.assertEqual(metadata["sermao_id"], "sermao-minimo")
        self.assertEqual(metadata["passagem"], "")
        self.assertEqual(metadata["data"], "")
        self.assertEqual(metadata["data_formatada"], "")
        self.assertEqual(metadata["igreja"], "")
        self.assertEqual(metadata["tema"], "")
        self.assertEqual(metadata["resumo"], "")
        self.assertEqual(metadata["traducao"], "")
        self.assertFalse(metadata["traducao_inferida"])

    def test_sermon_aliases_local_and_revision_normalization(self) -> None:
        for alias in ("pregação", "sermao", "sermão", "esboço", "mensagem"):
            metadata = build.normalize_metadata(
                {
                    "id": "sermao-r2",
                    "sermao_id": "sermao",
                    "revisao": "r2",
                    "tipo": alias,
                    "titulo": "Mensagem de Teste",
                    "local": "IPR Central",
                },
                self.path,
            )
            self.assertEqual(metadata["tipo"], "pregacao")
            self.assertEqual(metadata["revisao"], "R2")
            self.assertEqual(metadata["revisao_numero"], 2)
            self.assertEqual(metadata["igreja"], "IPR Central")

        with self.assertRaises(build.BuildError):
            build.normalize_metadata(
                {
                    "id": "sermao-invalido",
                    "tipo": "pregacao",
                    "titulo": "Revisão inválida",
                    "revisao": "v2",
                },
                self.path,
            )

    def test_sermon_revisions_group_render_and_deduplicate_in_catalog(self) -> None:
        old_source_root = build.SOURCE_ROOT
        old_dist_root = build.DIST_ROOT
        old_study_root = build.STUDY_OUTPUT_ROOT
        old_cat_root = build.CATEGORY_OUTPUT_ROOT
        try:
            with tempfile.TemporaryDirectory(dir=Path.cwd()) as temp_dir:
                root = Path(temp_dir)
                build.SOURCE_ROOT = root / "Pregações"
                build.DIST_ROOT = root / "dist"
                build.STUDY_OUTPUT_ROOT = build.DIST_ROOT / "estudos"
                build.CATEGORY_OUTPUT_ROOT = build.DIST_ROOT / "tipos"

                sermon_dir = build.SOURCE_ROOT / "Pregação - Fidelidade"
                sermon_dir.mkdir(parents=True)
                (sermon_dir / "estudo.md").write_text(
                    """---
id: fidelidade-de-deus
tipo: pregacao
titulo: A Fidelidade de Deus
---

## Introdução

Primeiro esboço sem data, local ou tema.

## Aplicação

Conclusão prática.
""",
                    encoding="utf-8",
                )
                (sermon_dir / "r2.md").write_text(
                    """---
id: fidelidade-de-deus-r2
sermao_id: fidelidade-de-deus
revisao: R2
tipo: pregacao
titulo: A Fidelidade de Deus
passagem: Lamentações 3.22–23
tema: Fidelidade
data: 2026-11-20
igreja: IPR Paranaíba-MS
nota_revisao: Adicionada ilustração na introdução.
---

## Introdução

Versão revisada para nova ministração.

## Aplicação

Apelo final.
""",
                    encoding="utf-8",
                )

                studies = build.find_studies()
                self.assertEqual(len(studies), 2)
                by_id = {s.study_id: s for s in studies}
                self.assertEqual(len(by_id["fidelidade-de-deus"].revisions), 2)
                self.assertEqual(
                    [r["revisao"] for r in by_id["fidelidade-de-deus-r2"].revisions],
                    ["R1", "R2"],
                )

                cards = build.build(skip_pdf=True)
                self.assertEqual(len(cards), 2)

                r1_html = (build.STUDY_OUTPUT_ROOT / "fidelidade-de-deus" / "index.html").read_text(
                    encoding="utf-8"
                )
                r2_html = (build.STUDY_OUTPUT_ROOT / "fidelidade-de-deus-r2" / "index.html").read_text(
                    encoding="utf-8"
                )
                self.assertIn("sermon-revisions-bar", r1_html)
                self.assertIn("../fidelidade-de-deus-r2/", r1_html)
                self.assertIn('id="sermon-editor-data"', r1_html)
                self.assertIn('"next_revisao_numero": 3', r1_html)
                self.assertIn("assets/sermon.js", r1_html)
                self.assertNotIn("None", r1_html)
                self.assertIn("Adicionada ilustração na introdução.", r2_html)
                self.assertIn("20/11/2026", r2_html)

                catalog_html = (build.CATEGORY_OUTPUT_ROOT / "pregacoes.html").read_text(
                    encoding="utf-8"
                )
                self.assertEqual(catalog_html.count('class="study-card '), 1)
                self.assertIn("reading-desk-page", catalog_html)
                self.assertIn("sermons-desk-page", catalog_html)
                self.assertIn('id="desk-list"', catalog_html)
                self.assertIn('id="desk-catalog-data"', catalog_html)
                self.assertNotIn("card-kicker", catalog_html)
                self.assertIn("fidelidade-de-deus-r2/", catalog_html)
                self.assertIn("2 revisões", catalog_html)

                todas_html = (build.CATEGORY_OUTPUT_ROOT / "todas.html").read_text(
                    encoding="utf-8"
                )
                self.assertIn("reading-desk-page", todas_html)
                self.assertIn("desk-filter-bar", todas_html)
                self.assertIn('data-filter-type="pregacao"', todas_html)
        finally:
            build.SOURCE_ROOT = old_source_root
            build.DIST_ROOT = old_dist_root
            build.STUDY_OUTPUT_ROOT = old_study_root
            build.CATEGORY_OUTPUT_ROOT = old_cat_root

    def test_sermon_duplicate_revision_number_raises(self) -> None:
        old_source_root = build.SOURCE_ROOT
        try:
            with tempfile.TemporaryDirectory(dir=Path.cwd()) as temp_dir:
                build.SOURCE_ROOT = Path(temp_dir) / "Pregações"
                folder = build.SOURCE_ROOT / "Pregação - Duplicada"
                folder.mkdir(parents=True)
                (folder / "estudo.md").write_text(
                    "---\nid: dup-1\nsermao_id: dup\nrevisao: R1\ntipo: pregacao\ntitulo: T\n---\n\nTexto.\n",
                    encoding="utf-8",
                )
                (folder / "r2.md").write_text(
                    "---\nid: dup-2\nsermao_id: dup\nrevisao: R1\ntipo: pregacao\ntitulo: T\n---\n\nTexto.\n",
                    encoding="utf-8",
                )
                with self.assertRaisesRegex(build.BuildError, "Revisão duplicada R1"):
                    build.find_studies()
        finally:
            build.SOURCE_ROOT = old_source_root

    def test_sermon_rejects_revisao_yml(self) -> None:
        with tempfile.TemporaryDirectory(dir=Path.cwd()) as temp_dir:
            root = Path(temp_dir)
            sermon_path = root / "estudo.md"
            sermon_path.write_text(
                "---\nid: preg-rev\ntipo: pregacao\ntitulo: Pregação\n---\n\n## Seção\n\nTexto.\n",
                encoding="utf-8",
            )
            (root / "revisao.yml").write_text("version: 1\n", encoding="utf-8")
            with self.assertRaisesRegex(build.BuildError, "estudos expositivos e temáticos"):
                build.load_study(sermon_path)

    def test_sort_cards_places_dated_desc_and_undated_alpha(self) -> None:
        cards = [
            {"titulo": "Zelo", "data": ""},
            {"titulo": "Antigo", "data": "2026-01-10"},
            {"titulo": "Aliança", "data": ""},
            {"titulo": "Recente", "data": "2026-11-15"},
        ]
        ordered = build.sort_cards(cards)
        self.assertEqual(
            [c["titulo"] for c in ordered],
            ["Recente", "Antigo", "Aliança", "Zelo"],
        )

    def test_bidirectional_study_sermon_linking_and_missing_target_validation(self) -> None:
        old_source_root = build.SOURCE_ROOT
        old_dist_root = build.DIST_ROOT
        old_study_root = build.STUDY_OUTPUT_ROOT
        old_cat_root = build.CATEGORY_OUTPUT_ROOT
        try:
            with tempfile.TemporaryDirectory(dir=Path.cwd()) as temp_dir:
                root = Path(temp_dir)
                build.SOURCE_ROOT = root / "Pregações"
                build.DIST_ROOT = root / "dist"
                build.STUDY_OUTPUT_ROOT = build.DIST_ROOT / "estudos"
                build.CATEGORY_OUTPUT_ROOT = build.DIST_ROOT / "tipos"

                study_with_sermon = build.SOURCE_ROOT / "Estudo Com Pregacao"
                study_without_sermon = build.SOURCE_ROOT / "Estudo Sem Pregacao"
                sermon_linked = build.SOURCE_ROOT / "Pregacao Vinculada"
                sermon_standalone = build.SOURCE_ROOT / "Pregacao Avulsa"
                for folder in (
                    study_with_sermon,
                    study_without_sermon,
                    sermon_linked,
                    sermon_standalone,
                ):
                    folder.mkdir(parents=True)

                (study_with_sermon / "estudo.md").write_text(
                    "---\nid: estudo-base\ntipo: estudo_tematico\ntitulo: Estudo Base\ntema: Graça\npassagem: Ef 2.8\ndata: 2026-10-01\nresumo: Resumo.\n---\n\n## Seção\n\nTexto.\n",
                    encoding="utf-8",
                )
                (study_without_sermon / "estudo.md").write_text(
                    "---\nid: estudo-isolado\ntipo: devocional\ntitulo: Estudo Isolado\npassagem: Sl 23.1\ndata: 2026-10-02\nresumo: Resumo.\n---\n\n## Seção\n\nTexto.\n",
                    encoding="utf-8",
                )
                (sermon_linked / "estudo.md").write_text(
                    "---\nid: preg-vinc\ntipo: pregacao\ntitulo: Pregação Vinculada\nestudo_origem: estudo-base\n---\n\n## Ponto 1\n\nR1.\n",
                    encoding="utf-8",
                )
                (sermon_linked / "r2.md").write_text(
                    "---\nid: preg-vinc-r2\nsermao_id: preg-vinc\nrevisao: R2\ntipo: pregacao\ntitulo: Pregação Vinculada\nestudo_origem: estudo-base\n---\n\n## Ponto 1\n\nR2.\n",
                    encoding="utf-8",
                )
                (sermon_standalone / "estudo.md").write_text(
                    "---\nid: preg-avulsa\ntipo: pregacao\ntitulo: Pregação Avulsa\n---\n\n## Ponto 1\n\nSem estudo base.\n",
                    encoding="utf-8",
                )

                build.build(skip_pdf=True)

                base_html = (build.STUDY_OUTPUT_ROOT / "estudo-base" / "index.html").read_text(
                    encoding="utf-8"
                )
                isolated_html = (
                    build.STUDY_OUTPUT_ROOT / "estudo-isolado" / "index.html"
                ).read_text(encoding="utf-8")
                linked_sermon_html = (
                    build.STUDY_OUTPUT_ROOT / "preg-vinc-r2" / "index.html"
                ).read_text(encoding="utf-8")
                standalone_sermon_html = (
                    build.STUDY_OUTPUT_ROOT / "preg-avulsa" / "index.html"
                ).read_text(encoding="utf-8")

                # Estudo base aponta para a revisão mais recente (R2) sem duplicar R1
                self.assertIn("related-sermons-bar", base_html)
                self.assertIn("../preg-vinc-r2/", base_html)
                self.assertNotIn("../preg-vinc/", base_html)
                # Estudo isolado não exibe bloco de pregações
                self.assertNotIn("related-sermons-bar", isolated_html)
                # Pregação vinculada aponta para o estudo base com título
                self.assertIn("../estudo-base/", linked_sermon_html)
                self.assertIn("Estudo base: Estudo Base", linked_sermon_html)
                # Pregação avulsa não exibe link de estudo base
                self.assertNotIn("sermon-origin-link", standalone_sermon_html)
                # Links da topbar apontam para a biblioteca inicial e para a seção do tipo
                self.assertIn('href="../../tipos/estudos-tematicos.html"', base_html)
                self.assertIn('href="../../tipos/pregacoes.html"', standalone_sermon_html)
                self.assertIn('class="topbar-section-link"', standalone_sermon_html)

                # Vínculo quebrado para estudo inexistente deve falhar no build
                (sermon_standalone / "estudo.md").write_text(
                    "---\nid: preg-avulsa\ntipo: pregacao\ntitulo: Pregação Quebrada\nestudo_origem: nao-existe\n---\n\nTexto.\n",
                    encoding="utf-8",
                )
                with self.assertRaisesRegex(build.BuildError, "não corresponde a nenhum estudo"):
                    build.find_studies()
        finally:
            build.SOURCE_ROOT = old_source_root
            build.DIST_ROOT = old_dist_root
            build.STUDY_OUTPUT_ROOT = old_study_root
            build.CATEGORY_OUTPUT_ROOT = old_cat_root


class BuildEfficiencyTests(unittest.TestCase):
    def test_print_css_is_separated_and_assets_are_versioned(self) -> None:
        study_css = Path("assets/study.css").read_text(encoding="utf-8")
        print_css = Path("assets/print.css").read_text(encoding="utf-8")
        self.assertNotIn("@media print", study_css)
        self.assertIn("@media print", print_css)

        versions = build.compute_asset_versions()
        for name in ("study.css", "print.css", "study.js", "review.js", "sermon.js"):
            self.assertIn(name, versions)
            self.assertEqual(len(versions[name]), 8)

    def test_frontend_qa_scope_filters_content_only_changes(self) -> None:
        from tests import frontend_qa

        studies = [
            {
                "id": "estudo-a",
                "html": "estudos/estudo-a/",
                "fonte": "Pregações/Estudo A/estudo.md",
                "related_sermons": [{"id": "preg-a", "html": "estudos/preg-a/"}],
            },
            {
                "id": "preg-a",
                "html": "estudos/preg-a/",
                "fonte": "Pregações/Preg A/estudo.md",
                "origin_study": {"id": "estudo-a", "html": "estudos/estudo-a/"},
            },
            {
                "id": "estudo-b",
                "html": "estudos/estudo-b/",
                "fonte": "Pregações/Estudo B/estudo.md",
            },
        ]
        all_paths = [f"/{s['html']}" for s in studies]

        # Edição somente de conteúdo em Pregações/ -> escopo focado incluindo vínculo
        paths, run_review, run_full = frontend_qa.resolve_qa_scope(
            ["Pregações/Preg A/estudo.md"], all_paths, studies
        )
        self.assertFalse(run_full)
        self.assertFalse(run_review)
        self.assertEqual(paths, ["/estudos/estudo-a/", "/estudos/preg-a/"])

        # Edição em revisao.yml -> ativa QA de revisão mantendo escopo focado
        paths_rev, run_review_rev, run_full_rev = frontend_qa.resolve_qa_scope(
            ["Pregações/Estudo B/revisao.yml"], all_paths, studies
        )
        self.assertFalse(run_full_rev)
        self.assertTrue(run_review_rev)
        self.assertEqual(paths_rev, ["/estudos/estudo-b/"])

        # Edição em código/CSS -> força bateria completa
        paths_all, run_review_all, run_full_all = frontend_qa.resolve_qa_scope(
            ["Pregações/Preg A/estudo.md", "assets/study.css"], all_paths, studies
        )
        self.assertTrue(run_full_all)
        self.assertTrue(run_review_all)
        self.assertEqual(paths_all, all_paths)


if __name__ == "__main__":
    unittest.main()
