# Current book organization

The Preface and Introduction are unnumbered. The fifteen published teaching chapters are numbered consecutively from 1 to 15. `chapters.json` controls the sidebar labels; `edition.json` records the print page ranges.

Existing URLs and media paths remain stable so printed QR codes and previously shared links keep working. A legacy folder number is not the displayed chapter number. Use the number and title from `chapters.json` in new visible text.

The complete student print book intentionally includes answers and model responses at the back, as requested by the author. Separate instructor answer PDFs remain outside this repository. The print book and chapter PDFs must be rebuilt together whenever pagination changes, so answer-page references remain correct.

The reproducible assembly and verification files are in the task workspace under `work/book-reorganization/`. Its baseline directory preserves the approved source PDFs. Do not replace those baselines with generated files or run an older chapter builder over the published PDFs without repeating the book assembly.
