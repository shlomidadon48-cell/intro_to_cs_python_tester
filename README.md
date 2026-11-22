# Project layout

The project is a GitHub Pages app. `index.html` remains at the repository root because that is the Pages entry point. Its worker URL remains `worker.js` for compatibility; that small root file now forwards to the implementation in `web/worker.js`.

## Current folders

- `web/worker.js` — Pyodide startup, loading grader resources, and message handling for browser-side grading.
- `tests/style/` — pytest regression tests for the grader's style/static-analysis rules.
- `exercise_tests/` — location and authoring notes for administrator-maintained exercise tests.
- `images/` — existing exercise image fixtures, retained at the root because the current grader looks for this path.
- `karel.py` — shared Karel support module, retained at the root because the browser loader and grader currently expect this path.

## Adding or changing checks today

The authoritative exercise definitions and individual test cases are still in `config.json`. Add declarative tests to the exercise's `specific_tests` list and rules to its `ast_rules` object. The style analyzer is currently implemented in `grader.py`; its behavior is covered by `tests/style/test_style_checks.py`.

The `pytest_files` configuration currently runs files from the extracted submission directory. It is not yet a mechanism for loading administrator-owned pytest suites from `exercise_tests/`. For now, keep administrator-authored checks in `config.json`'s `specific_tests`; migrating the pytest runner and test definitions into separate per-exercise files is a follow-up step that needs to update the grader and configuration loader together.

## Run the grader's regression tests

Install `requirements-dev.txt`, then run:

```bash
python -m pytest
```
