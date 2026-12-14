package com.carsaimz.lab.terminal;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import android.content.Context;
import android.system.Os;
import android.util.Log;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/**
 * Carsai LMS — terminal Alpine Linux REAL (proot) — v2.177 (fix instalação).
 *
 * Arquitectura (igual ao XCoder, carsaimz/xcoder):
 *   • os binários vivem como jniLibs (libproot.so = loader, libproot-xed.so =
 *     proot principal, libproot32.so, libtalloc.so) e o Android extrai-os para
 *     o nativeLibraryDir — o ÚNICO sítio onde a app pode executar código
 *     quando targetSdk ≥ 29;
 *   • v2.177: os jniLibs passam a existir em arm64-v8a E armeabi-v7a — desde
 *     v2.174 o APK só tinha arm64-v8a e era recusado em telemóveis de 32 bits
 *     (INSTALL_FAILED_NO_MATCHING_ABIS, «App não instalado» mesmo depois de
 *     desinstalar a versão anterior). O rootfs (alpine.rootfs para aarch64,
 *     alpine-arm32.rootfs para armv7) é escolhido pela ABI do dispositivo;
 *   • o rootfs Alpine (alpine.rootfs, asset) é extraído para o armazenamento
 *     PRIVADO da app — nunca é executado directamente: o proot (via ptrace)
 *     intercepta os execve dos binários convidados;
 *   • libtalloc.so.2 é resolvido por um symlink no PREFIX → nativeLibraryDir
 *     (o SELinux avalia o ficheiro REAL, que vive no directório de libs);
 *   • a sessão é um ProcessBuilder com streams ligados ao WebView por
 *     eventos Capacitor («output»/«exit») e escrita via stdin («write»).
 *
 * Acções: status, install, uninstall, start, write, stop.
 * Eventos: progress (instalação), output (dados), exit (código).
 *
 * v2.178 (fix ENOTDIR): o rootfs anterior extraía com nomes lixo
 * (�/�A0@�) e abortava com «open failed: ENOTDIR» — o parser tar não
 * saltava o padding de alinhamento de 512 bytes dos corpos (fix no
 * TarUtils). Aqui: o asset copiado é validado (magic gzip + tamanho)
 * antes de extrair, e qualquer falha apaga o estado parcial para que
 * o próximo «Instalar» comece limpo.
 */
@CapacitorPlugin(name = "AlpineTerminal")
public class AlpineTerminalPlugin extends Plugin {

    private static final String TAG = "AlpineTerminal";
    private static final String VERSION = "1.0.0";

    private File baseDir;      // PREFIX  — <filesDir>/carsai-alpine
    private File rootfsDir;    // <PREFIX>/alpine
    private File homeDir;      // <PREFIX>/public  (ligado a /root e /home)
    private File tmpDir;       // PROOT_TMP_DIR
    private String nativeDir;  // nativeLibraryDir (libproot-xed.so etc.)

    private volatile Process session;

    @Override
    public void load() {
        Context ctx = getContext();
        baseDir = new File(ctx.getFilesDir(), "carsai-alpine");
        rootfsDir = new File(baseDir, "alpine");
        homeDir = new File(baseDir, "public");
        tmpDir = new File(baseDir, "tmp");
        try {
            nativeDir = ctx.getApplicationInfo().nativeLibraryDir;
        } catch (Exception e) {
            nativeDir = null;
        }
    }

    // ── estado ───────────────────────────────────────────────────────────

    @PluginMethod
    public void status(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("installed", isInstalled());
        ret.put("running", session != null && session.isAlive());
        ret.put("version", VERSION);
        ret.put("arch", android.os.Build.SUPPORTED_ABIS != null && android.os.Build.SUPPORTED_ABIS.length > 0
                ? android.os.Build.SUPPORTED_ABIS[0] : "unknown");
        ret.put("nativeDir", nativeDir == null ? "" : nativeDir);
        call.resolve(ret);
    }

    private boolean isInstalled() {
        return new File(rootfsDir, "bin/busybox").isFile()
                && new File(baseDir, ".installed").isFile();
    }

    private String libPath(String name) {
        return nativeDir == null ? null : new File(nativeDir, name).getAbsolutePath();
    }

    private String requireLib(String name) {
        String p = libPath(name);
        if (p == null || !new File(p).isFile()) return null;
        return p;
    }

    /**
     * Rootfs certo para a CPU do dispositivo — v2.177 (fix instalação).
     * PT: o APK passa a embalar binários proot em DUAS ABIs (arm64-v8a +
     * armeabi-v7a) — era a razão de «App não instalado» em telemóveis de
     * 32 bits (INSTALL_FAILED_NO_MATCHING_ABIS). O rootfs tem de corresponder
     * à ABI extraída: o PackageManager só coloca no nativeLibraryDir as libs
     * da ABI do dispositivo.
     * EN: pick the Alpine rootfs asset matching the device's primary ABI.
     */
    private String rootfsAssetForDevice() {
        String[] abis = android.os.Build.SUPPORTED_ABIS;
        String primary = (abis != null && abis.length > 0) ? abis[0] : "arm64-v8a";
        if ("arm64-v8a".equals(primary)) return "alpine.rootfs";        // arm64 rootfs (aarch64)
        return "alpine-arm32.rootfs";                                   // armeabi-v7a (armv7)
    }

    // ── instalação ───────────────────────────────────────────────────────

    @PluginMethod
    public void install(PluginCall call) {
        if (isInstalled()) {
            JSObject ret = new JSObject();
            ret.put("installed", true);
            ret.put("already", true);
            call.resolve(ret);
            return;
        }
        final String proot = requireLib("libproot-xed.so");
        if (proot == null || nativeDir == null) {
            call.reject("Os binários do terminal não estão neste build (JNI libs ausentes). Actualize a app.");
            return;
        }
        Thread worker = new Thread(() -> {
            try {
                // 1. copiar assets para a cache local (rootfs conforme à CPU)
                progress("copy", 5, "Preparar ficheiros");
                File cache = new File(baseDir, "cache");
                if (!cache.exists()) cache.mkdirs();
                String rootfsAsset = rootfsAssetForDevice();
                Log.i(TAG, "install: device ABI=" + android.os.Build.SUPPORTED_ABIS[0]
                        + " → rootfs asset=" + rootfsAsset);
                File rootfsTgz = new File(cache, "alpine.rootfs");
                copyAsset(rootfsAsset, rootfsTgz);
                copyAsset("init-alpine.sh", new File(baseDir, "init-alpine.sh"));
                verifyGzip(rootfsTgz);

                // 2. extrair rootfs
                progress("extract", 15, "Instalar Alpine Linux");
                File old = rootfsDir;
                if (old.exists()) deleteRecursive(old);
                if (!rootfsDir.mkdirs()) throw new IOException("Não foi possível criar " + rootfsDir);
                int entries;
                try (FileInputStream fin = new FileInputStream(rootfsTgz)) {
                    entries = TarUtils.extractGzip(fin, rootfsDir);
                }
                if (!new File(rootfsDir, "bin/busybox").isFile()) {
                    throw new IOException("Rootfs incompleto (busybox ausente)");
                }

                // 3. configurar convidado: DNS, dirs persistentes, motd
                progress("configure", 55, "Configurar sistema");
                File etc = new File(rootfsDir, "etc");
                if (!etc.exists()) etc.mkdirs();
                writeText(new File(etc, "resolv.conf"),
                        "nameserver 1.1.1.1\nnameserver 8.8.8.8\nnameserver 2001:4860:4860::8888\n");

                if (!homeDir.exists()) homeDir.mkdirs();
                if (!tmpDir.exists()) tmpDir.mkdirs();
                File guestTmp = new File(rootfsDir, "tmp");
                if (!guestTmp.exists()) guestTmp.mkdirs();
                File welcome = new File(homeDir, "leiame.txt");
                if (!welcome.exists()) {
                    writeText(welcome,
                        "Bem-vindo ao teu terminal Alpine Linux real (Carsai LMS).\n\n" +
                        "Este é um sistema Linux verdadeiro, isolado dentro da app:\n" +
                        "  apk update && apk upgrade   actualizar o sistema\n" +
                        "  apk add python3              instalar Python (exemplo)\n" +
                        "  apk add nodejs               instalar Node.js (exemplo)\n" +
                        "  apk search <termo>           procurar pacotes\n" +
                        "  ls / cd / cat / grep         o básico da linha de comandos\n\n" +
                        "Tudo o que criares fica na tua app (pasta /root) — nada sai do dispositivo.\n");
                }

                // 4. symlink libtalloc.so.2 → nativeLibraryDir/libtalloc.so
                progress("libs", 75, "Bibliotecas");
                File tallocLink = new File(baseDir, "libtalloc.so.2");
                try {
                    if (tallocLink.exists() || isSymlink(tallocLink)) tallocLink.delete();
                    Os.symlink(libPath("libtalloc.so"), tallocLink.getAbsolutePath());
                } catch (Exception se) {
                    Log.w(TAG, "symlink falhou — cópia como fallback", se);
                    copyFile(new File(libPath("libtalloc.so")), tallocLink);
                }

                // 5. marcador de instalação
                writeText(new File(baseDir, ".installed"), VERSION + "\n" + System.currentTimeMillis() + "\n");
                progress("done", 100, "Instalado");
                new File(cache, "alpine.rootfs").delete();

                JSObject ret = new JSObject();
                ret.put("installed", true);
                ret.put("entries", entries);
                ret.put("version", VERSION);
                call.resolve(ret);
            } catch (Exception e) {
                Log.e(TAG, "install falhou", e);
                // limpar estado parcial — o próximo install tem de começar limpo
                try { if (rootfsDir.exists()) deleteRecursive(rootfsDir); } catch (Exception ignore) {}
                try { new File(baseDir, "cache/alpine.rootfs").delete(); } catch (Exception ignore) {}
                call.reject("Instalação falhou: " + e.getMessage());
            }
        }, "alpine-install");
        worker.start();
    }

    @PluginMethod
    public void uninstall(PluginCall call) {
        Thread worker = new Thread(() -> {
            stopSession();
            deleteRecursive(baseDir);
            JSObject ret = new JSObject();
            ret.put("installed", false);
            call.resolve(ret);
        }, "alpine-uninstall");
        worker.start();
    }

    // ── sessão ───────────────────────────────────────────────────────────

    @PluginMethod
    public void start(PluginCall call) {
        if (!isInstalled()) {
            call.reject("O terminal não está instalado.");
            return;
        }
        if (session != null && session.isAlive()) {
            call.reject("Já existe uma sessão activa.");
            return;
        }
        final String proot = requireLib("libproot-xed.so");
        final String loader = requireLib("libproot.so");
        final String loader32 = requireLib("libproot32.so");
        final String initScript = new File(baseDir, "init-alpine.sh").getAbsolutePath();
        if (proot == null || loader == null || nativeDir == null) {
            call.reject("Binários do terminal ausentes neste dispositivo.");
            return;
        }

        List<String> args = new ArrayList<>();
        args.add(proot);
        args.add("--kill-on-exit");
        // ligações essenciais (mesmo padrão do XCoder — init-sandbox.sh)
        args.add("-b"); args.add("/dev");
        args.add("-b"); args.add("/dev/urandom:/dev/random");
        args.add("-b"); args.add("/proc");
        args.add("-b"); args.add("/sys");
        args.add("-b"); args.add(baseDir.getAbsolutePath());
        args.add("-b"); args.add(nativeDir);
        args.add("-b"); args.add(homeDir.getAbsolutePath() + ":/public");
        args.add("-b"); args.add(homeDir.getAbsolutePath() + ":/home");
        args.add("-b"); args.add(homeDir.getAbsolutePath() + ":/root");
        args.add("-b"); args.add(new File(rootfsDir, "tmp").getAbsolutePath() + ":/dev/shm");
        args.add("-r"); args.add(rootfsDir.getAbsolutePath());
        args.add("-0");
        args.add("--link2symlink");
        args.add("--sysvipc");
        args.add("-w"); args.add("/root");
        args.add("/bin/sh");
        args.add(initScript);

        try {
            ProcessBuilder pb = new ProcessBuilder(args);
            pb.redirectErrorStream(true);
            java.util.Map<String, String> env = pb.environment();
            env.put("LD_LIBRARY_PATH", baseDir.getAbsolutePath());
            env.put("PROOT", proot);
            env.put("PROOT_LOADER", loader);
            if (loader32 != null) env.put("PROOT_LOADER32", loader32);
            env.put("PROOT_TMP_DIR", tmpDir.getAbsolutePath());
            env.put("PROOT_NO_SECCOMP", "1");
            env.put("PATH", "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin");
            env.put("HOME", "/root");
            env.put("SHELL", "/bin/sh");
            env.put("TERM", "xterm-256color");
            env.put("LANG", "C.UTF-8");
            session = pb.start();
        } catch (IOException e) {
            session = null;
            call.reject("Não foi possível arrancar o terminal: " + e.getMessage());
            return;
        }

        final Process proc = session;
        final OutputStream stdin = proc.getOutputStream();
        // leitor de output → evento «output» (UTF-8 com charsets parciais preservados)
        Thread reader = new Thread(() -> {
            try (InputStreamReader in = new InputStreamReader(proc.getInputStream(), StandardCharsets.UTF_8)) {
                char[] buf = new char[4096];
                int n;
                StringBuilder pending = new StringBuilder();
                while ((n = in.read(buf)) != -1) {
                    pending.append(buf, 0, n);
                    if (pending.length() >= 1024 || in.ready() == false) {
                        JSObject o = new JSObject();
                        o.put("data", pending.toString());
                        pending.setLength(0);
                        notifyListeners("output", o);
                    }
                }
                if (pending.length() > 0) {
                    JSObject o = new JSObject();
                    o.put("data", pending.toString());
                    notifyListeners("output", o);
                }
            } catch (IOException ignored) {
            } finally {
                int code = -1;
                try { code = proc.waitFor(); } catch (InterruptedException ie) { Thread.currentThread().interrupt(); }
                if (session == proc) session = null;
                JSObject o = new JSObject();
                o.put("code", code);
                notifyListeners("exit", o);
            }
        }, "alpine-reader");
        reader.setDaemon(true);
        reader.start();

        JSObject ret = new JSObject();
        ret.put("started", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void write(PluginCall call) {
        String data = call.getString("data", "");
        Process proc = session;
        if (proc == null || !proc.isAlive()) {
            call.reject("Sem sessão activa.");
            return;
        }
        try {
            OutputStream os = proc.getOutputStream();
            byte[] bytes = (data == null ? "" : data).getBytes(StandardCharsets.UTF_8);
            os.write(bytes);
            os.flush();
            call.resolve();
        } catch (IOException e) {
            call.reject("Erro a escrever: " + e.getMessage());
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        stopSession();
        call.resolve();
    }

    private void stopSession() {
        Process proc = session;
        if (proc != null) {
            try { proc.getOutputStream().close(); } catch (IOException ignored) {}
            proc.destroy();
            try {
                if (!proc.waitFor(500, java.util.concurrent.TimeUnit.MILLISECONDS)) {
                    proc.destroyForcibly();
                }
            } catch (InterruptedException ignored) {
                proc.destroyForcibly();
                Thread.currentThread().interrupt();
            }
        }
        session = null;
    }

    // ── helpers ──────────────────────────────────────────────────────────

    private void progress(String stage, int pct, String label) {
        JSObject o = new JSObject();
        o.put("stage", stage);
        o.put("pct", pct);
        o.put("label", label);
        notifyListeners("progress", o);
    }

    private void copyAsset(String asset, File to) throws IOException {
        InputStream in = null;
        try {
            // os assets do plugin ficam em assets/<nome> dentro do APK
            in = getContext().getAssets().open(asset);
        } catch (IOException primary) {
            try {
                in = getContext().getAssets().open("native/capacitor-alpine-terminal/" + asset);
            } catch (IOException secondary) {
                try {
                    in = getContext().getAssets().open("public/" + asset);
                } catch (IOException tertiary) {
                    throw new IOException("Asset ausente no APK: " + asset);
                }
            }
        }
        try (InputStream src = in; FileOutputStream out = new FileOutputStream(to)) {
            byte[] buf = new byte[65536];
            int n;
            while ((n = src.read(buf)) > 0) out.write(buf, 0, n);
        }
    }

    private void writeText(File f, String content) throws IOException {
        try (OutputStreamWriter w = new OutputStreamWriter(new FileOutputStream(f), StandardCharsets.UTF_8)) {
            w.write(content);
        }
    }

    /** v2.178: garante que o rootfs copiado é mesmo gzip antes de extrair. */
    private void verifyGzip(File f) throws IOException {
        long len = f.length();
        try (FileInputStream in = new FileInputStream(f)) {
            byte[] magic = new byte[2];
            int n = in.read(magic);
            if (n < 2 || magic[0] != 0x1f || magic[1] != (byte) 0x8b) {
                throw new IOException("Rootfs corrompido (não é gzip): " + f.getName()
                        + " — reinstale a app");
            }
        }
        if (len < 1024) {
            throw new IOException("Rootfs demasiado pequeno (" + len + " bytes) — reinstale a app");
        }
    }

    private void copyFile(File src, File dst) throws IOException {
        try (FileInputStream in = new FileInputStream(src); FileOutputStream out = new FileOutputStream(dst)) {
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        }
        dst.setExecutable(true, false);
    }

    private boolean isSymlink(File f) {
        try {
            return !f.getCanonicalPath().equals(f.getAbsolutePath());
        } catch (IOException e) {
            return false;
        }
    }

    private void deleteRecursive(File f) {
        if (f == null) return;
        File[] kids = f.listFiles();
        if (kids != null) for (File k : kids) deleteRecursive(k);
        // apagar symlink antes do conteúdo (segurança)
        if (isSymlink(f)) { f.delete(); return; }
        f.delete();
    }
}
