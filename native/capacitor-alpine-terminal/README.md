# carsai-capacitor-alpine-terminal

Plugin Capacitor **local** do Carsai Academy — terminal **Alpine Linux real** (proot) dentro da app Android. Arquitectura idêntica à do **XCoder** (`carsaimz/xcoder`):

- Os binários vivem como **jniLibs** em **duas ABIs** — `arm64-v8a/` e `armeabi-v7a/` (`libproot.so`, `libproot-xed.so`, `libtalloc.so`; `libproot32.so` só em arm64) — o Android extrai para o `nativeLibraryDir` (o único sítio onde uma app `targetSdk ≥ 29` pode executar código) **só os da ABI do dispositivo**.
- **v2.177 (fix instalação):** desde v2.174 o APK só tinha libs `arm64-v8a` e era **recusado em telemóveis de 32 bits** (`INSTALL_FAILED_NO_MATCHING_ABIS` — «App não instalado», mesmo depois de desinstalar a versão anterior). Com as duas ABIs, qualquer telemóvel Android (arm64 ou armv7) volta a instalar.
- O **rootfs** acompanha a arquitectura: `assets/alpine.rootfs` (aarch64) e `assets/alpine-arm32.rootfs` (armv7) — o Java escolhe pela ABI primária (`Build.SUPPORTED_ABIS[0]`) na instalação.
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
- **Alpine Linux minirootfs** (aarch64 + armv7) — licença dos respectivos pacotes — <https://alpinelinux.org> (builds 3.21 do XCoder)
- Binários e rootfs provenientes do projecto **XCoder** (carsaimz/xcoder), testados em produção.
