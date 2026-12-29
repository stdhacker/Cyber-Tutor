import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nitesh.stdhacker',
  appName: 'StdHacker',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
    backgroundColor: '#0d1117',
  },
  plugins: {
    CapacitorHttp: {
      // Routes fetch() through Android native HttpURLConnection to eliminate WebView CORS errors
      enabled: true,
    },
    SystemBars: {
      style: 'DARK',
      initialViewportFitValueHint: 'cover',
    },
  },
};

export default config;
