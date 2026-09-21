// ═══════════════════════════════════════════════════════════════
// Carsai LMS — Aplicação Windows (Electron) — v2.27
// PT: App COMPLETA: embute a UI inteira da plataforma (export estático em
//     app/) e fala com a API de produção (HTTPS + sessão Bearer). Sem UI
//     local embutida, cai no modo remoto (carrega a plataforma web).
// EN: COMPLETE app: bundles the whole platform UI (static export in app/)
//     and talks to the production API (HTTPS + Bearer session). Without the
//     bundled UI, falls back to remote mode (loads the web platform).
// ═══════════════════════════════════════════════════════════════
const { app, BrowserWindow, shell, Menu, nativeImage } = require('electron')
const path = require('path')
const fs = require('fs')

const APP_URL = process.env.CARSAI_APP_URL || 'https://carsailms.vercel.app/'
// v2.27: UI completa embutida (gerada por scripts/build-app-export.mjs)
const LOCAL_UI = path.join(__dirname, 'app', 'index.html')
const hasLocalUI = fs.existsSync(LOCAL_UI)
let win = null

function createWindow() {
  win = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    title: 'Carsai LMS',
    backgroundColor: '#1c1917',
    autoHideMenuBar: true,
    icon: nativeImage.createFromPath(path.join(__dirname, 'icon.ico')),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  })

  // v2.27: carrega a UI completa embutida (instantâneo, funciona offline na UI);
  // os dados vêm sempre da API de produção. Fallback: plataforma web remota.
  if (hasLocalUI) win.loadFile(LOCAL_UI)
  else win.loadURL(APP_URL)

  // links externos (WhatsApp, pagamentos, etc.) abrem no browser do utilizador
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('mailto:')) shell.openExternal(url)
    return { action: 'deny' }
  })

  win.webContents.on('will-navigate', (e, url) => {
    // v2.27: com UI local, https é a própria app/API; apenas domínios externos
    // (pagamentos, partilhas) abrem no browser do sistema
    if (hasLocalUI) {
      const apiBase = process.env.CARSAI_API_BASE || 'https://carsailms.vercel.app'
      const allowed = [apiBase, 'https://supabase', 'https://localhost']
      if (/^https?:/.test(url) && !allowed.some((b) => url.startsWith(b))) {
        e.preventDefault()
        shell.openExternal(url)
      }
      return
    }
    // modo remoto: navegação para fora do domínio da app → browser
    if (!url.startsWith(APP_URL.replace(/\/$/, '')) && /^https?:/.test(url)) {
      e.preventDefault()
      shell.openExternal(url)
    }
  })
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null)
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
