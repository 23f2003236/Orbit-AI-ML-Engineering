"""Create a deterministic student kit from reviewed paths only."""
from pathlib import Path
import zipfile,sys,io
root=Path(__file__).resolve().parents[1]
field=root/'field'
output=root/'assets/downloads/Orbit-V5-Field-Kit.zip'
patterns=['src/orbitdesk/*.py','tests/test_*.py','infra/*.json','infra/*.tf','infra/*.sql','infra/*.yml','infra/stage/*.tf','documents/*.jsonl','documents/policy.md','*.md','*.py','pyproject.toml','uv.lock','models.txt','Dockerfile','compose.yaml','.github/workflows/test.yml']
paths=sorted({p.relative_to(field).as_posix() for pattern in [*patterns,'Campaign.Dockerfile'] for p in field.glob(pattern)})
archive=io.BytesIO()
with zipfile.ZipFile(archive,'w') as z:
    for name in paths:
        info=zipfile.ZipInfo(name)
        info.create_system=3
        info.external_attr=0o100644<<16
        z.writestr(info,(field/name).read_text('utf8').encode(),zipfile.ZIP_DEFLATED)
if '--check' in sys.argv:
    with zipfile.ZipFile(output) as z, zipfile.ZipFile(archive) as built:
        assert z.namelist()==paths and all(z.read(p)==built.read(p) for p in paths),"Rebuild with python tools/pack.py"
else:output.write_bytes(archive.getvalue())
print(len(paths),'kit files')
