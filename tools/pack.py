"""Create a deterministic student kit from reviewed paths only."""
from pathlib import Path
import zipfile,sys,io
# Resolve the repository root, field kit source folder, and downloadable ZIP destination.
root=Path(__file__).resolve().parents[1]
field=root/'field'
output=root/'assets/downloads/Orbit-V5-Field-Kit.zip'
# Allowlist only reviewed curriculum, infra, test, and project files for packaging.
patterns=['src/orbitdesk/*.py','tests/test_*.py','infra/*.json','infra/*.tf','infra/*.sql','infra/*.yml','infra/stage/*.tf','documents/*.jsonl','documents/policy.md','*.md','*.py','pyproject.toml','uv.lock','models.txt','Dockerfile','compose.yaml','.github/workflows/test.yml']
# Expand globs into sorted POSIX paths relative to field/ for cross-OS determinism.
paths=sorted({p.relative_to(field).as_posix() for pattern in [*patterns,'Campaign.Dockerfile'] for p in field.glob(pattern)})
archive=io.BytesIO()
with zipfile.ZipFile(archive,'w') as z:
    for name in paths:
        # Normalize ZipInfo timestamps and POSIX file permissions so builds are reproducible.
        info=zipfile.ZipInfo(name)
        info.create_system=3
        info.external_attr=0o100644<<16
        z.writestr(info,(field/name).read_text('utf8').encode(),zipfile.ZIP_DEFLATED)
# In --check mode, verify the committed ZIP matches a fresh in-memory archive byte-for-byte.
if '--check' in sys.argv:
    with zipfile.ZipFile(output) as z, zipfile.ZipFile(archive) as built:
        assert z.namelist()==paths and all(z.read(p)==built.read(p) for p in paths),"Rebuild with python tools/pack.py"
else:output.write_bytes(archive.getvalue())
# Report total packaged files to confirm manifest coverage.
print(len(paths),'kit files')
