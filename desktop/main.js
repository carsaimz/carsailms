// ═════════════════════════════════════════════════════════════
// Carsai LMS — Aplicação Windows (Electron shell) — v2.25
// PT: Wrapper desktop leve que carrega a plataforma web
//     (carsailms.vercel.app). Links externos abrem no browser.
// EN: Light desktop shell that loads the web platform
//     (carsailms.vercel.app). External links open in the browser.
// ═════════════════════════════════════════════════════════════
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

  // carrega a plataforma web (sempre actualizada)
  win.loadURL(APP_URL)

  // links externos (WhatsApp, pagamentos, etc.) abrem no browser do utilizador
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('mailto:')) shell.openExternal(url)
    return { action: 'deny' }
  })

  win.webContents.on('will-navigate', (e, url) => {
    // navegação para fora do domínio da app → browser; dentro → mantém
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
