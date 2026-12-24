// ═══════════════════════════════════════════════════════════════
// Carsai Academy — Aplicação Windows (Electron) — v2.117.0
// PT: v2.44: a app carrega a PLATAFORMA WEB de produção (carsailms.vercel.app)
//     — UI sempre actualizada, CSS e dados garantidos. O export estático
//     embutido (v2.27–v2.43) foi retirado: no WebView carregava sem CSS e sem
//     dados. Navegação para domínios externos abre no browser do utilizador.
// EN: v2.44: the app loads the production WEB PLATFORM (carsailms.vercel.app)
//     — always up-to-date UI, CSS and data guaranteed. The embedded static
//     export (v2.27–v2.43) was removed: it loaded without CSS/data in the
//     WebView. External domains open in the user's browser.
// v2.117: ACTUALIZAÇÕES dentro do app (dono: «baixar nova versão dentro do app
//     sem redirecionar para web») — (1) injecta window.__CARSAI_SHELL__ com a
//     versão da shell para a verificação automática da UI; (2) will-download
//     guarda o instalador em Downloads e abre a pasta no fim — a UI chama
//     /api/app-download e o Electron trata do resto, SEM sair da app.
// ═══════════════════════════════════════════════════════════════
const { app, BrowserWindow, shell, Menu, nativeImage, session } = require('electron')
const path = require('path')

const APP_URL = process.env.CARSAI_APP_URL || 'https://carsailms.vercel.app/'
let win = null

function createWindow() {
  win = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    title: 'Carsai Academy',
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

  // v2.44: carrega sempre a plataforma web de produção (UI + dados completos)
  win.loadURL(APP_URL)

  // v2.117: versão da SHELL visível à UI (verificação de actualizações compara
  // com /api/app-version) — injectado em cada carga (a navegação limpa o global)
  win.webContents.on('did-finish-load', () => {
    win.webContents.executeJavaScript(
      `window.__CARSAI_SHELL__=${JSON.stringify({ version: app.getVersion(), platform: process.platform, shell: 'electron' })};`
    ).catch(() => {})
  })

  // v2.117: download DA ACTUALIZAÇÃO dentro do app — sem diálogo de «Guardar
  // como» (grava directamente em Downloads) e abre a pasta quando termina
  session.defaultSession.on('will-download', (event, item) => {
    try {
      const dest = path.join(app.getPath('downloads'), item.getFilename())
      item.setSavePath(dest)
      item.once('done', (_e, state) => {
        if (state === 'completed') {
          try { shell.showItemInFolder(dest) } catch { /* sem gestor de ficheiros */ }
        }
      })
    } catch { /* sem save path → o Electron usa o comportamento padrão */ }
  })

  // links externos (WhatsApp, pagamentos, etc.) abrem no browser do utilizador
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('mailto:')) shell.openExternal(url)
    return { action: 'deny' }
  })

  win.webContents.on('will-navigate', (e, url) => {
    // navegação para fora do domínio da app → browser do sistema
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
