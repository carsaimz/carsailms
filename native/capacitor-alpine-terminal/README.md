# carsai-capacitor-alpine-terminal

Plugin Capacitor **local** do Carsai LMS — terminal **Alpine Linux real** (proot) dentro da app Android. Arquitectura idêntica à do **XCoder** (`carsaimz/xcoder`):

- Os binários vivem como **jniLibs** (`arm64-v8a/libproot.so`, `libproot-xed.so`, `libproot32.so`, `libtalloc.so`) — o Android extrai-os para o `nativeLibraryDir`, o único sítio onde uma app `targetSdk ≥ 29` pode executar código.
- O **rootfs** (`assets/alpine.rootfs`, tar.gz do Alpine Linux) é extraído para o armazenamento privado da app e ligado por **proot** (ptrace, sem root).
- `libtalloc.so.2` é resolvido por **symlink** no prefixo → `nativeLibraryDir/libtalloc.so`.
- A sessão liga os streams do processo ao WebView por **eventos Capacitor** (`output`, `exit`, `progress`) e escreve no stdin via `write()`.

## API (registerPlugin('AlpineTerminal'))

| Acção | Argumentos | Retorna | Eventos |
|---|---|---|---|
| `status()` | — | `{installed, running, version, arch}` | — |
| `install()` | — | `{installed, entries?}` | `progress {stage,pct,label}` |
| `uninstall()` | — | `{installed:false}` | — |
| `start()` | — | `{started:true}` | `output {data}`, `exit {code}` |
| `write()` | `{data}` (linha completa com `\n`) | — | — |
| `stop()` | — | — | — |

No lado web (`src/lib/native-terminal.ts`) o plugin só fica disponível dentro da app Android (Capacitor); no navegador o Laboratório mantém o terminal **simulado**.

## Créditos e licenças

- **proot** (libproot-xed.so / loader) — GPL-2.0+ — fontes: <https://github.com/proot-me/proot> (build «xed» do XCoder)
- **talloc** (libtalloc.so) — LGPL-3.0+ — <https://www.samba.org/talloc/>
- **Alpine Linux minirootfs** (aarch64) — licença dos respectivos pacotes — <https://alpinelinux.org> (build 3.21 arm64, do XCoder)
- Binários e rootfs provenientes do projecto **XCoder** (carsaimz/xcoder), testados em produção.
