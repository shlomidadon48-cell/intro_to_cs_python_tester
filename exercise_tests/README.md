# Administrator-authored exercise suites

This directory is reserved for pytest suites maintained by the project administrator, organized by exercise (for example, `exercise_tests/ex6/`). These files are intended to test student submissions; students should not upload or control them.

**Current integration status:** the grader does not yet load tests from this directory. Individual system checks are currently declared in the root `config.json` under each exercise's `specific_tests`. The existing `pytest_files` runner looks inside the extracted submission, so adding a suite here alone will not make it run. The grader/config loader must be updated before placing active test files here.

When migrating the runner, keep administrator suites separate from the extracted student ZIP, and configure explicit test paths per exercise rather than discovering and running arbitrary files.
