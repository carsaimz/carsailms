package com.carsaimz.lab.terminal;

import android.system.Os;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/**
 * Extracção de ficheiros .tar (dentro de .gz feita pelo chamador) sem
 * dependências externas — formato ustar (512-byte headers) com suporte a:
 * nomes longos GNU ('L'), prefixo ustar, headers pax ('x'/'g'), directórios,
 * ficheiros regulares, symlinks ('2', via android.system.Os.symlink) e
 * hardlinks ('1', via cópia).
 * Usada para extrair o rootfs Alpine (alpine.rootfs) para o armazenamento
 * privado da app, preservando modos (executáveis) e links.
 *
 * v2.178 (fix ENOTDIR): o formato tar armazena o corpo de cada entrada
 * PADRADO a múltiplos de 512 bytes — o parser anterior lia o corpo mas
 * nunca saltava esse padding, perdendo o alinhamento após o primeiro
 * ficheiro com tamanho não alinhado (o rootfs tem 86!) e passando a
 * interpretar dados binários como headers (nomes lixo → ENOTDIR).
 * Agora o padding é sempre saltado e o checksum de cada header é
 * validado, falhando com erro claro em vez de criar ficheiros lixo.
 */
final class TarUtils {

    private TarUtils() {}

    /** Extrai um stream .tar para destDir. Retorna o número de entradas. */
    static int extract(InputStream tar, File destDir) throws IOException {
        int count = 0;
        byte[] header = new byte[512];
        byte[] block = new byte[8192];
        String longName = null;

        File dest = destDir.getCanonicalFile();
        if (!dest.exists() && !dest.mkdirs()) throw new IOException("Cannot create " + dest);

        while (true) {
            int off = 0, r;
            while (off < 512 && (r = tar.read(header, off, 512 - off)) != -1) off += r;
            if (off < 512) break;                            // EOF (ou stream truncado)
            boolean zero = true;
            for (byte b : header) { if (b != 0) { zero = false; break; } }
            if (zero) continue;                              // blocos de preenchimento final

            if (!checksumOk(header)) {
                throw new IOException("Arquivo tar corrompido (checksum de header inválido) — verifique o rootfs");
            }

            String name = parseString(header, 0, 100);
            long size = parseOctal(header, 124, 12);
            long mtime = parseOctal(header, 136, 12);
            int typeflag = header[156] == 0 ? '0' : (header[156] & 0xff);
            String linkname = parseString(header, 157, 100);
            String magic = parseString(header, 257, 6);
            int mode = (int) parseOctal(header, 100, 8);
            if ("ustar\0".equals(magic) || "ustar ".equals(magic)) {
                String prefix = parseString(header, 345, 155);
                if (prefix.length() > 0) name = prefix + "/" + name;
            }

            boolean bodyConsumed = false;
            switch (typeflag) {
                case 'L': { // GNU long name: o header seguinte usa este nome
                    byte[] buf = new byte[(int) size];
                    readFully(tar, buf);
                    int end = buf.length;
                    if (end > 0 && buf[end - 1] == 0) end--;
                    longName = new String(buf, 0, end, StandardCharsets.UTF_8);
                    bodyConsumed = true;
                    break;
                }
                case 'x': case 'g': { // headers pax — ignorar conteúdo
                    skipFully(tar, size);
                    bodyConsumed = true;
                    break;
                }
                default: break;
            }

            String entryName = (longName != null && longName.length() > 0) ? longName : name;
            longName = null;
            // bytes de controlo no nome só existem em headers corruptos
            boolean saneName = true;
            for (int i = 0; i < entryName.length(); i++) {
                char c = entryName.charAt(i);
                if (c < 32 || c == 127) { saneName = false; break; }
            }
            if (!saneName) {
                if (!bodyConsumed) skipFully(tar, size);
                skipPadding(tar, size);
                continue;
            }
            if (entryName == null || entryName.length() == 0) {
                if (!bodyConsumed) skipFully(tar, size);
                skipPadding(tar, size);
                continue;
            }
            entryName = entryName.replace("\\", "/");
            while (entryName.startsWith("./")) entryName = entryName.substring(2);
            if (entryName.startsWith("/")) entryName = entryName.substring(1);
            // saneamento anti path-traversal: resolver e exigir que fique dentro de dest
            File out = new File(dest, entryName).getCanonicalFile();
            if (!out.getPath().startsWith(dest.getPath() + File.separator) && !out.equals(dest)) {
                if (!bodyConsumed) skipFully(tar, size);
                skipPadding(tar, size);
                continue;
            }

            try {
                switch (typeflag) {
                    case '5': { // directório
                        if (!out.isDirectory() && !out.mkdirs()) {
                            throw new IOException("Não foi possível criar a pasta " + out);
                        }
                        count++;
                        break;
                    }
                    case '2': { // symlink
                        out.getParentFile().mkdirs();
                        if (out.exists() && !out.isDirectory()) out.delete();
                        try {
                            Os.symlink(linkname, out.getAbsolutePath());
                        } catch (Exception se) {
                            File target = new File(out.getParentFile(), linkname);
                            if (target.isFile()) copyFile(target, out);
                        }
                        count++;
                        break;
                    }
                    case '1': { // hardlink — sempre dentro do próprio tar: copiar
                        File target = new File(dest, linkname);
                        out.getParentFile().mkdirs();
                        if (target.isFile()) copyFile(target, out);
                        count++;
                        break;
                    }
                    case '3': case '4': case '6': { // device nodes — proot -0 prescinde
                        break;
                    }
                    default: { // '0' ou '\0' — ficheiro regular
                        File parent = out.getParentFile();
                        if (parent != null && !parent.isDirectory() && !parent.mkdirs()) {
                            throw new IOException("Caminho bloqueado por ficheiro: " + parent);
                        }
                        try (FileOutputStream fo = new FileOutputStream(out)) {
                            long left = size;
                            while (left > 0) {
                                int n = tar.read(block, 0, (int) Math.min(block.length, left));
                                if (n == -1) throw new IOException("Truncated tar stream");
                                fo.write(block, 0, n);
                                left -= n;
                            }
                        }
                        applyMode(out, mode);
                        if (mtime > 0) out.setLastModified(mtime * 1000L);
                        count++;
                        bodyConsumed = true; // o corpo já foi lido acima
                        break;
                    }
                }
            } finally {
                if (!bodyConsumed) skipFully(tar, size);
                skipPadding(tar, size);          // v2.178: alinhamento de 512 bytes
            }
        }
        return count;
    }

    /** Extrai um stream .tar.gz para destDir. Retorna o número de entradas. */
    static int extractGzip(InputStream gz, File destDir) throws IOException {
        java.util.zip.GZIPInputStream in = new java.util.zip.GZIPInputStream(gz, 65536);
        try {
            return extract(in, destDir);
        } finally {
            try { in.close(); } catch (IOException ignored) {}
        }
    }

    // ── helpers ──────────────────────────────────────────────────────────

    private static String parseString(byte[] h, int off, int len) {
        int end = off;
        for (int i = off; i < off + len; i++) {
            if (h[i] == 0) { end = i; break; }
            end = i + 1;
        }
        return new String(h, off, end - off, StandardCharsets.UTF_8);
    }

    private static long parseOctal(byte[] h, int off, int len) {
        long v = 0;
        boolean started = false;
        for (int i = off; i < off + len; i++) {
            byte b = h[i];
            if (b == 0 || b == ' ') {
                if (started) break;
                continue;
            }
            if (b < '0' || b > '7') break;
            v = (v << 3) + (b - '0');
            started = true;
        }
        return v;
    }

    private static void readFully(InputStream in, byte[] buf) throws IOException {
        int off = 0;
        while (off < buf.length) {
            int n = in.read(buf, off, buf.length - off);
            if (n == -1) throw new IOException("Truncated tar stream");
            off += n;
        }
    }

    private static void skipFully(InputStream in, long size) throws IOException {
        long left = size;
        byte[] buf = new byte[8192];
        while (left > 0) {
            int n = in.read(buf, 0, (int) Math.min(buf.length, left));
            if (n == -1) return;
            left -= n;
        }
    }

    /** Salta o zero-padding que alinha o corpo à fronteira de 512 bytes. */
    private static void skipPadding(InputStream in, long size) throws IOException {
        long pad = (512 - (size % 512)) % 512;
        if (pad > 0) skipFully(in, pad);
    }

    /**
     * Valida o checksum do header tar (campo em 148..155, tratado como
     * espaços no cálculo). Aceita a soma unsigned e a variante signed
     * (tars antigos). Header sem checksum válido = stream desalinhado ou
     * arquivo corrompido.
     */
    private static boolean checksumOk(byte[] h) {
        long stored = parseOctal(h, 148, 8);
        if (stored <= 0) return false;
        long unsigned = 0, signed = 0;
        for (int i = 0; i < 512; i++) {
            byte b = h[i];
            if (i >= 148 && i < 156) b = ' ';
            unsigned += (b & 0xff);
            signed += b;
        }
        return stored == unsigned || stored == signed;
    }

    private static void applyMode(File f, int mode) {
        if ((mode & 0100) != 0) f.setExecutable(true, false);
        if ((mode & 0200) != 0) f.setWritable(true, false);
        if ((mode & 0400) != 0) f.setReadable(true, false);
    }

    private static void copyFile(File src, File dst) throws IOException {
        try (FileInputStream in = new FileInputStream(src);
             FileOutputStream out = new FileOutputStream(dst)) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        }
        applyMode(dst, 0755);
    }
}
