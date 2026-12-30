import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.ddd.banban',
  appName: '뜰각',
  webDir: 'dist/client',
  plugins: { FirebaseMessaging: { presentationOptions: [] } },
  experimental: {
    ios: { spm: { packageOptions: { '@capacitor-firebase/messaging': { symlink: true } } } },
  },
}

export default config
