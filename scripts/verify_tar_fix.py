#!/usr/bin/env python3
"""
Verificacao do fix TarUtils v2.178 (ENOTDIR).

Simula, byte a byte, o parser tar Java (TarUtils.extract) em duas versoes:
  OLD = sem salto de padding de 512 bytes  (versao avariada em producao)
  NEW = com skipPadding + checksum          (versao corrigida)

Corre sobre o rootfs REAL embalado no APK e compara com a extracao de
referencia do tarfile (Python). Prova:
  1. OLD perde alinhamento e "cria" ficheiros com nomes lixo (o sintoma
     exacto do utilizador: alpine/\\xef/... -> ENOTDIR).
  2. NEW extrai 520/520 entradas identicas ao tarfile e bin/busybox existe.
"""
import gzip, io, struct, sys

ROOTFS = '/home/z/my-project/native/capacitor-alpine-terminal/android/src/main/assets/alpine.rootfs'

def parse_string(h, off, ln):
    end = off
    for i in range(off, off + ln):
        if h[i] == 0:
            end = i
            break
        end = i + 1
    return h[off:end].decode('utf-8', 'replace')

def parse_octal(h, off, ln):
    v = 0
    started = False
    for i in range(off, off + ln):
        b = h[i]
        if b == 0 or b == 0x20:
            if started:
                break
            continue
        if b < 0x30 or b > 0x37:
            break
        v = (v << 3) + (b - 0x30)
        started = True
    return v

def checksum_ok(h):
    stored = parse_octal(h, 148, 8)
    if stored <= 0:
        return False
    unsigned = sum((b if not (148 <= i < 156) else 0x20) & 0xff for i, b in enumerate(h))
    signed = sum(b if not (148 <= i < 156) else 0x20 for i, b in enumerate(h))
    return stored == unsigned or stored == signed

class Cursor:
    def __init__(self, data):
        self.data = data
        self.pos = 0
    def read(self, n):
        if self.pos + n > len(self.data):
            got = len(self.data) - self.pos
            chunk = self.data[self.pos:self.pos + n]
            self.pos += got
            return chunk if chunk else b''
        chunk = self.data[self.pos:self.pos + n]
        self.pos += n
        return chunk

def simulate(data, fix_padding):
    """Replica TarUtils.extract; devolve (entradas_criadas, eventos_erro)."""
    cur = Cursor(data)
    created, errors = [], []
    long_name = None
    created_names = {}
    while True:
        header = cur.read(512)
        if len(header) < 512:
            break
        if all(b == 0 for b in header):
            continue
        if fix_padding and not checksum_ok(header):
            errors.append(('corrupt-header', cur.pos))
            break
        name = parse_string(header, 0, 100)
        size = parse_octal(header, 124, 12)
        typeflag = chr(header[156]) if header[156] != 0 else '0'
        long_name = long_name if typeflag in ('0', '5', '2', '1', None) else long_name
        if typeflag == 'L':
            buf = cur.read(size)
            if len(buf) < size:
                errors.append(('truncated', cur.pos)); break
            long_name = buf.rstrip(b'\x00').decode('utf-8', 'replace')
            continue
        if typeflag in ('x', 'g'):
            cur.read(size)
            continue
        entry = long_name if (long_name and len(long_name) > 0) else name
        long_name = None
        if entry.startswith('./'):
            entry = entry[2:] if not entry.startswith('./.') else entry
            entry = entry.lstrip('./') if entry.startswith('./') else entry
        entry = entry.replace('\\', '/').lstrip('/')
        sane = all(32 <= ord(c) < 127 for c in entry)
        if not sane:
            created.append(('<GARBAGE-NAME>', 'skip'))
            cur.read(size)
            continue
        if typeflag == '5':
            # mkdirs: ENOTDIR acontece quando um FICHEIRO ja existe no caminho
            parts = entry.split('/')
            for i in range(1, len(parts) + 1):
                p = '/'.join(parts[:i])
                if p in created_names and created_names[p] == 'file':
                    errors.append(('ENOTDIR-mkdir', entry, p))
                    break
            created_names[entry] = 'dir'
            created.append((entry, 'dir'))
        elif typeflag in ('0',):
            parent = '/'.join(entry.split('/')[:-1])
            if parent in created_names and created_names[parent] == 'file':
                errors.append(('ENOTDIR-open', entry, parent))
                cur.read(size)
                continue
            created_names[entry] = 'file'
            created.append((entry, 'file', size))
        else:
            created.append((entry, typeflag))
        cur.read(size)
        if fix_padding:
            pad = (512 - (size % 512)) % 512
            if pad:
                cur.read(pad)
    return created, errors, cur.pos, len(data)

def main():
    import tarfile
    raw = open(ROOTFS, 'rb').read()
    assert raw[:2] == b'\x1f\x8b', 'asset nao e gzip'
    data = gzip.decompress(raw)
    print(f'rootfs: gzip OK, tar decomprimido = {len(data)} bytes\n')

    # ---- OLD (sem fix) ----
    old, old_err, old_pos, _ = simulate(data, fix_padding=False)
    garbage = [e for e in old if e[0] == '<GARBAGE-NAME>']
    enotdir = [e for e in old_err if e[0].startswith('ENOTDIR')]
    print('=== OLD parser (sem skip de padding) — reproducao do bug ===')
    print(f'entradas processadas: {len(old)}')
    print(f'nomes lixo gerados:   {len(garbage)}')
    print(f'eventos ENOTDIR:      {len(enotdir)}')
    if enotdir:
        e = enotdir[0]
        print(f'  primeiro ENOTDIR: {e[1]}  (pai {e[2]!r} ja era ficheiro)')
    streams = [g for g in garbage]
    if streams or enotdir:
        print('  -> SINTOMA REPRODUZIDO: nomes binarios lixo -> open failed: ENOTDIR')

    # ---- NEW (com fix) ----
    new, new_err, _, _ = simulate(data, fix_padding=True)
    print('\n=== NEW parser (fix v2.178) ===')
    print(f'entradas: {len(new)} | erros: {len(new_err)}')

    # ---- referencia tarfile ----
    ref = []
    with tarfile.open(ROOTFS) as t:
        for m in t:
            nm = m.name[2:] if m.name.startswith('./') else m.name
            nm = nm or '.'
            ty = 'dir' if m.type == b'5' else ('file' if m.type == b'0' else m.type.decode())
            ref.append((nm, ty, m.size))
    # normalizar NEW para (nome, tipo, tamanho) — dirs têm tamanho 0
    new_norm = set()
    for e in new:
        if e[0] == '<GARBAGE-NAME>':
            continue
        if e[1] == 'dir':
            new_norm.add((e[0], 'dir', 0))
        elif e[1] == 'file':
            new_norm.add((e[0], 'file', e[2]))
        else:
            new_norm.add((e[0], e[1], 0))
    ref_set = set()
    for nm, ty, sz in ref:
        if ty in ('dir', 'file'):
            ref_set.add((nm, ty, sz))
    new_set = {e for e in new_norm if e[1] in ('dir', 'file')}
    diff = sorted(new_set ^ ref_set)
    busy = ('bin/busybox', 'file') in {(n, ty) for n, ty, _ in new_norm}
    print('\n=== comparacao com tarfile (referencia) ===')
    print(f'diferencas dir/file NEW vs tarfile: {len(diff)}')
    print(f'bin/busybox extraido: {busy}')
    ok = (not new_err) and len(new) == len(ref) and not diff and busy
    print()
    print('RESULTADO:', 'FIX VALIDADO ✓' if ok else 'FALHOU ✗')
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()
