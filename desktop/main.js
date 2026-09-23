// ═══════════════════════════════════════════════════════════════
// Carsai LMS — Aplicação Windows (Electron) — v2.44
// PT: v2.44: a app carrega a PLATAFORMA WEB de produção (carsailms.vercel.app)
//     — UI sempre actualizada, CSS e dados garantidos. O export estático
//     embutido (v2.27–v2.43) foi retirado: no WebView carregava sem CSS e sem
//     dados. Navegação para domínios externos abre no browser do utilizador.
// EN: v2.44: the app loads the production WEB PLATFORM (carsailms.vercel.app)
//     — always up-to-date UI, CSS and data guaranteed. The embedded static
//     export (v2.27–v2.43) was removed: it loaded without CSS/data in the
//     WebView. External domains open in the user's browser.
// ═══════════════════════════════════════════════════════════════
const { app, BrowserWindow, shell, Menu, nativeImage } = require('electron')
const path = require('path')

const APP_URL = process.env.CARSAI_APP_URL || 'https://carsailms.vercel.app/'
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

  // v2.44: carrega sempre a plataforma web de produção (UI + dados completos)
  win.loadURL(APP_URL)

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
