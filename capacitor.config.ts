import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Carsai LMS — configuração Capacitor (Android APK)
 * App ID: com.carsaimz.lms
 * Estratégia: shell APK leve que carrega a app web (carsailms.vercel.app),
 * mantendo o APK pequeno e sempre actualizado, com fallback offline.
 */
const config: CapacitorConfig = {
  appId: 'com.carsaimz.lms',
  appName: 'Carsai LMS',
  webDir: 'public',
  version: '2.14.0',
  android: {
    allowMixedContent: false,
    backgroundColor: '#1c1917',
  },
  server: {
    // Em produção, o APK carrega a plataforma web (sempre actualizada)
    url: process.env.CAP_SERVER_URL || 'https://carsailms.vercel.app',
    cleartext: false,
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#1c1917',
      androidSplashResourceName: 'splash',
      showSpinner: false,
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
}

export default config
