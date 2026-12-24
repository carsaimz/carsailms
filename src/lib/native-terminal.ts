// Carsai Academy — v2.174 (ER): ponte web ⇄ plugin nativo do terminal Alpine REAL.
// O plugin (native/capacitor-alpine-terminal) só existe na app Android
// (Capacitor); no navegador o Laboratório mantém o terminal simulado.
// A arquitectura é a do XCoder: binários lib*.so no nativeLibraryDir + proot.
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core'

export interface AlpineTerminalStatus {
  installed: boolean
  running: boolean
  version: string
  arch: string
  nativeDir: string
}

export interface AlpineTerminalProgress {
  stage: string
  pct: number
  label?: string
}

export interface AlpineTerminalPlugin {
  status(): Promise<AlpineTerminalStatus>
  install(): Promise<{ installed: boolean; already?: boolean; entries?: number }>
  uninstall(): Promise<{ installed: boolean }>
  start(): Promise<{ started: boolean }>
  write(options: { data: string }): Promise<void>
  stop(): Promise<void>
  addListener(eventName: 'output', listenerFunc: (d: { data: string }) => void): Promise<PluginListenerHandle>
  addListener(eventName: 'progress', listenerFunc: (d: AlpineTerminalProgress) => void): Promise<PluginListenerHandle>
  addListener(eventName: 'exit', listenerFunc: (d: { code: number }) => void): Promise<PluginListenerHandle>
  removeAllListeners(): Promise<void>
}

/** Proxy do plugin — os métodos rejeitam com «not implemented» fora da app. */
export const AlpineTerminal = registerPlugin<AlpineTerminalPlugin>('AlpineTerminal')

/** true só dentro da app Android com o plugin presente neste build. */
export function isRealTerminalAvailable(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('AlpineTerminal')
  } catch {
    return false
  }
}
