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
    if actual == expected:
        return True
    if not numeric:
        return False
    numbers = re.compile(r"(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)")
    a, b = numbers.split(actual), numbers.split(expected)
    return len(a) == len(b) and a[::2] == b[::2] and all(
        math.isclose(float(x), float(y), rel_tol=1e-5, abs_tol=1e-6)
        for x, y in zip(a[1::2], b[1::2])
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--tagged", action="store_true", help="Only curriculum regression examples")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    count = 0
    with tempfile.TemporaryDirectory() as folder:
        work = Path(folder) / "practice"
        work.mkdir()
        for file in sorted((root / "content").glob("level-*/*.js")):
            source = file.read_text(encoding="utf-8")
            chapter = json.JSONDecoder().raw_decode(source[source.index("{"):])[0]
            examples = {}
            lab = next(b for b in chapter["lessons"][-1]["blocks"] if "code" in b)
            if not args.tagged:
                examples["lab_" + file.stem] = lab
                if "project" in chapter:
                    examples["project_" + file.stem] = chapter["project"]
            for i, lesson in enumerate(chapter["lessons"]):
                for j, block in enumerate(lesson["blocks"]):
                    if block.get("verify") not in {"run", "numeric", "smoke"}:
                        continue
                    if block is lab and not args.tagged:
                        continue
                    examples[f"{file.stem}_{i}_{j}"] = block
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
                if name == "lab_machine":
                    assert proc.stdout.splitlines()[-2:] == ["practice", path.name]
                elif example.get("verify") != "smoke":
                    want, got = example["out"].strip(), proc.stdout.strip()
                    if not compare(got, want, example.get("verify") == "numeric"):
                        raise AssertionError(f"{name}\nExpected {want}\nReceived {got}")
                count += 1
    print(f"Passed {count} executable examples")


if __name__ == "__main__":
    main()
