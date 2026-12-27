"""Compare HubSign's LZFSE-packaged workflows with the tested source plists.
Requires the lzfse package. iOS performs signature validation during import.
"""
import plistlib
from pathlib import Path
import lzfse

root = Path(__file__).resolve().parents[1]
for name in ('NyetScroll Unlock', 'NyetScroll Gate', 'NyetScroll Settings'):
    signed = (root/'docs'/'shortcuts'/(name + '.shortcut')).read_bytes()
    assert signed.startswith(b'AEA1')
    original = plistlib.loads((root/'shortcuts'/(name + '_unsigned.shortcut')).read_bytes())
    archive = lzfse.decompress(signed[signed.index(b'bvxn'):])
    assert archive.startswith(b'AA01') and b'Shortcut.wflow' in archive
    workflow = plistlib.loads(archive[archive.index(b'bplist00'):])
    for obj in (original, workflow):
        obj.pop('WFWorkflowClientVersion', None)
        assert obj.pop('WFWorkflowTriggers', []) == []
    assert workflow == original, name
    print(name, len(workflow['WFWorkflowActions']), 'matching actions')
