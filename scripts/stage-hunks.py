#!/usr/bin/env python3
"""Stage only the hunks of a file whose content matches a regex (git add -p scriptable)."""
import re, subprocess, sys

def hunks_of(path):
    diff = subprocess.run(['git', 'diff', '--', path], capture_output=True, text=True).stdout
    if not diff.strip():
        return None, []
    lines = diff.splitlines(keepends=True)
    header, out, cur = [], [], None
    for ln in lines:
        if ln.startswith('@@'):
            if cur is not None:
                out.append(cur)
            cur = [ln]
        elif cur is None:
            header.append(ln)
        else:
            cur.append(ln)
    if cur is not None:
        out.append(cur)
    return ''.join(header), out

def stage_matching(path, pattern):
    rx = re.compile(pattern)
    header, hs = hunks_of(path)
    sel = [''.join(b) for b in hs if rx.search('\n'.join(b))]
    if not sel:
        print(f'  [skip] {path}: no hunk matches {pattern!r}')
        return 0
    patch = header + ''.join(sel)
    p = subprocess.run(['git', 'apply', '--cached', '--recount', '-'], input=patch, capture_output=True, text=True)
    if p.returncode != 0:
        print(f'  [FAIL] {path}: {p.stderr[:400]}')
        sys.exit(1)
    print(f'  [ok] {path}: {len(sel)} hunk(s) staged')
    return len(sel)

if __name__ == '__main__':
    stage_matching(sys.argv[1], sys.argv[2])
