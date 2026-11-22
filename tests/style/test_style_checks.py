import pytest

from grader import analyze_code, check_raw_text_style


def test_line_length_over_79_is_mandatory():
    mandatory, recommendations = check_raw_text_style("value = '" + ("x" * 80) + "'\n", "sample.py")

    assert any("line exceeds 79 characters" in issue for issue in mandatory)
    assert recommendations == []


def test_tabs_are_mandatory():
    mandatory, _ = check_raw_text_style("def example():\n\tpass\n", "sample.py")

    assert any("Tabs are not allowed" in issue for issue in mandatory)


def test_comment_spacing_is_a_recommendation():
    mandatory, recommendations = check_raw_text_style("#comment\n", "sample.py")

    assert mandatory == []
    assert any("Missing space after '#'" in issue for issue in recommendations)


def test_syntax_error_is_reported_as_rule_violation():
    result = analyze_code("def unfinished(:\n    pass\n", "sample.py", {})

    assert any("Syntax error" in issue for issue in result["rule_violations"])


def test_forbidden_import_is_reported():
    result = analyze_code(
        'import os\n\ndef answer():\n    """Return a value."""\n    return 1\n',
        "sample.py",
        {"sample.py": {"allowed_imports": ["math"]}},
    )

    assert any("Forbidden import: os" in issue for issue in result["rule_violations"])


def test_missing_required_call_is_reported():
    result = analyze_code(
        'def answer():\n    """Return a value."""\n    return 1\n',
        "sample.py",
        {"sample.py": {"required_calls": ["required_helper"]}},
    )

    assert any("Missing required function call: required_helper" in issue for issue in result["rule_violations"])


def test_function_without_docstring_is_reported():
    result = analyze_code("def answer():\n    return 1\n", "sample.py", {})

    assert any("Missing docstring" in issue for issue in result["docstring"])
