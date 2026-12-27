"""Run chapter downloads and tagged examples in fresh Python processes."""
import argparse
import json
import math
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile


def compare(actual, expected, numeric):
    """Compare actual stdout to expected output, allowing numeric tolerance when tagged."""
    if actual == expected:
        return True
    if not numeric:
        return False
    # Split surrounding text and numeric tokens so strings match exactly while floats compare with tolerance.
    numbers = re.compile(r"(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)")
    a, b = numbers.split(actual), numbers.split(expected)
    return len(a) == len(b) and a[::2] == b[::2] and all(
        math.isclose(float(x), float(y), rel_tol=1e-5, abs_tol=1e-6)
        for x, y in zip(a[1::2], b[1::2])
    )


def main():
    # Parse CLI option to run either full labs/projects or only tagged regression snippets.
    parser = argparse.ArgumentParser()
    parser.add_argument("--tagged", action="store_true", help="Only curriculum regression examples")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    count = 0
    # Execute all scripts inside an isolated temp directory so generated files never pollute the repo.
    with tempfile.TemporaryDirectory() as folder:
        work = Path(folder) / "practice"
        work.mkdir()
        for file in sorted((root / "content").glob("level-*/*.js")):
            # Strip the registerChapter(...) wrapper to decode the embedded chapter JSON payload.
            source = file.read_text(encoding="utf-8")
            chapter = json.JSONDecoder().raw_decode(source[source.index("{"):])[0]
            examples = {}
            # Each chapter's final lesson is its worked lab; collect it and optional level project.
            lab = next(b for b in chapter["lessons"][-1]["blocks"] if "code" in b)
            if not args.tagged:
                examples["lab_" + file.stem] = lab
                if "project" in chapter:
                    examples["project_" + file.stem] = chapter["project"]
            # Collect individual lesson code blocks annotated with verify metadata ('run', 'numeric', 'smoke').
            for i, lesson in enumerate(chapter["lessons"]):
                for j, block in enumerate(lesson["blocks"]):
                    if block.get("verify") not in {"run", "numeric", "smoke"}:
                        continue
                    if block is lab and not args.tagged:
                        continue
                    examples[f"{file.stem}_{i}_{j}"] = block
            # Run each extracted snippet in a fresh deterministic subprocess with bounded threads.
            for name, example in examples.items():
                path = work / (name + ".py")
                path.write_text(example["code"], encoding="utf-8")
                env = dict(os.environ, OMP_NUM_THREADS="1", OPENBLAS_NUM_THREADS="1",
                           MPLCONFIGDIR=folder, PYTHONHASHSEED="0")
                proc = subprocess.run([sys.executable, "-B", "-X", "utf8", path.name],
                                      cwd=work, capture_output=True, text=True, encoding="utf-8",
                                      timeout=120, env=env)
                if proc.returncode:
                    raise RuntimeError(f"{name}\n{proc.stderr}")
                # Check chapter lab output contract or compare recorded stdout against expected text/numbers.
                if name == "lab_machine":
                    assert proc.stdout.splitlines()[-2:] == ["practice", path.name]
                elif example.get("verify") != "smoke":
                    want, got = example["out"].strip(), proc.stdout.strip()
                    if not compare(got, want, example.get("verify") == "numeric"):
                        raise AssertionError(f"{name}\nExpected {want}\nReceived {got}")
                count += 1
    # Summarize total passing scripts once all chapters finish.
    print(f"Passed {count} executable examples")


if __name__ == "__main__":
    main()
