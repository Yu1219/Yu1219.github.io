# Yu Sakurai, PhD

[Public portfolio](https://yu1219.github.io/) covering targeted lipid nanoparticles, RNA delivery and pharmaceutical development.

## Publishing

GitHub Pages serves the root of `main` directly. The repository includes the pre-rendered page, content and local assets. No dependency installation or server-side build is required.

1. Edit the source records in `content/` or the template in `scripts/render-research.cjs`. Publication markup comes from `scripts/publications.cjs`.
2. Run `node scripts/render-research.cjs` to refresh `index.html`. The generator checks unique IDs and internal links. When changing browser scripts or CSS, bump the version in the generator.
3. Preview with `python -m http.server 8000 --bind 127.0.0.1` and open [the local page](http://127.0.0.1:8000/). Check both mobile and desktop. Include the generated HTML in the change.

## Site behavior

The full profile, career, study details, patent publications and bibliography are available as HTML. The scripts enhance navigation and search. `library.js` starts with six featured papers and lets readers search all publications by title, author, journal, identifier or year. Individual papers retain stable anchors and show online and journal dates separately where known.

The first three studies show how an alternative hypothesis changed the direction of an investigation. The DoE example sits with formulation and data analysis. Expand each study to read the evidence. The three original graphical abstracts link to full-size files with complete citations. See [figure sources, reuse terms and hashes](RESEARCH_FIGURE_SOURCES.md).

Patent entries contain titles and linked publication numbers. A publication record does not necessarily represent a distinct invention. The downloadable CV is in `cv/CV.pdf`.

Typography uses locally served Newsreader and DM Sans from Fontsource. The OFL licenses are included in `assets/fonts/`.
