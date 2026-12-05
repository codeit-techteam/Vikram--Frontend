/**
 * Expo app config (replaces app.json).
 *
 * Native Maps keys come from EAS Environment Variables (preview/production).
 * Owner + projectId match @sumit.codeit1/bajriwala (CLI account that can build).
 */
const EAS_PROJECT_ID =
  process.env.EAS_PROJECT_ID?.trim() || 'd5fbb9da-1048-4133-86b3-258efb665369';
const OWNER = 'sumit.codeit1';

const googleMapsApiKey =
  process.env.GOOGLE_MAPS_API_KEY?.trim() ||
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ||
  '';

const expoPublicApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim() || '';
const expoPublicAppEnv = process.env.EXPO_PUBLIC_APP_ENV?.trim() || '';

/** Fail EAS builds loudly instead of shipping a broken APK. */
function assertRequiredEnv() {
  if (process.env.EAS_BUILD !== 'true') return;

  const missing = [];
  if (!googleMapsApiKey) {
    missing.push('GOOGLE_MAPS_API_KEY (or EXPO_PUBLIC_GOOGLE_MAPS_API_KEY)');
  }
  if (!expoPublicApiUrl) missing.push('EXPO_PUBLIC_API_URL');
  if (!expoPublicAppEnv) missing.push('EXPO_PUBLIC_APP_ENV');

  if (missing.length) {
    throw new Error(
      `[app.config] Missing required EAS env for this build: ${missing.join(', ')}. ` +
        `Set them with: eas env:create --environment production --name NAME --value "..." --visibility plaintext|sensitive`,
    );
  }

  const profile = process.env.EAS_BUILD_PROFILE || '';
  const isProductionProfile = profile === 'production' || profile === 'production-apk';
  if (!isProductionProfile) return;

  const problems = [];
  if (expoPublicAppEnv !== 'production') {
    problems.push(`EXPO_PUBLIC_APP_ENV must be "production" (received "${expoPublicAppEnv}")`);
  }
  if (!/^https:\/\//i.test(expoPublicApiUrl)) {
    problems.push('EXPO_PUBLIC_API_URL must be an https URL');
  }
  if (/localhost|127\.0\.0\.1|10\.0\.2\.2/i.test(expoPublicApiUrl)) {
    problems.push('EXPO_PUBLIC_API_URL must not point at a local development server');
  }
  if (problems.length) {
    throw new Error(`[app.config] Production build refused: ${problems.join('; ')}.`);
  }
}

assertRequiredEnv();

/** @type {import('expo/config').ExpoConfig} */
const expoConfig = {
  name: 'Bajriwala',
  slug: 'bajriwala',
  owner: OWNER,
  version: '1.0.5',
  orientation: 'portrait',
  icon: './assets/icon-ivory.png',
  scheme: 'bajriwala',
  userInterfaceStyle: 'light',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.bajriwala.app',
    config: {
      // Always set (assertRequiredEnv guarantees non-empty on EAS).
      googleMapsApiKey,
    },
    infoPlist: {
      NSSpeechRecognitionUsageDescription:
        'Allow Bajriwala to use speech recognition for voice search.',
      NSMicrophoneUsageDescription:
        'Allow Bajriwala to use your microphone for voice search.',
      UIBackgroundModes: ['remote-notification'],
    },
  },
  android: {
    package: 'com.bajriwala.app',
    // versionCode is managed remotely (eas.json appVersionSource: remote).
    googleServicesFile: './google-services.json',
    softwareKeyboardLayoutMode: 'resize',
    config: {
      googleMaps: {
        apiKey: googleMapsApiKey,
      },
    },
    adaptiveIcon: {
      backgroundColor: '#FCF7E4',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background-ivory.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    permissions: [
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.RECORD_AUDIO',
      'android.permission.POST_NOTIFICATIONS',
    ],
  },
  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
  },
  plugins: [
    // Shows last native crash on next launch (no USB / adb required).
    './plugins/withCrashCatcher',
    // OEM splash exit-handoff mitigation (clear listener only).
    './plugins/withAndroidSplashCrashFix',
    'expo-router',
    'expo-font',
    'expo-secure-store',
    [
      'expo-notifications',
      {
        icon: './assets/android-icon-monochrome.png',
        color: '#FEB623',
        defaultChannel: 'bajriwala-default',
      },
    ],
    [
      'expo-location',
      {
        locationAlwaysAndWhenInUsePermission:
          'Allow Bajriwala to access your location for delivery site setup.',
        locationWhenInUsePermission:
          'Allow Bajriwala to use your location while using the app to set delivery sites.',
      },
    ],
    [
      'expo-build-properties',
      {
        android:
          // SDK 58 can enable R8 minify in release; keep constructors that
          // WorkManager / Room need so cold-start ContentProviders don't die.
          {
            enableMinifyInReleaseBuilds: false,
            enableShrinkResourcesInReleaseBuilds: false,
            extraProguardRules: [
              '-keep class * extends androidx.room.RoomDatabase { <init>(); }',
              '-keep class * extends androidx.work.InputMerger { <init>(); }',
              '-keep class com.google.firebase.** { *; }',
              '-dontwarn com.google.firebase.**',
            ].join('\n'),
          },
      },
    ],
    'expo-video',
    'expo-asset',
    [
      'expo-speech-recognition',
      {
        microphonePermission:
          'Allow Bajriwala to use your microphone for voice search.',
        speechRecognitionPermission:
          'Allow Bajriwala to use speech recognition for voice search.',
      },
    ],
    'expo-image',
    'expo-sharing',
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        imageWidth: 260,
        resizeMode: 'contain',
        backgroundColor: '#FCF7E4',
        dark: {
          image: './assets/images/splash-icon.png',
          backgroundColor: '#FCF7E4',
        },
      },
    ],
    'expo-status-bar',
    [
      'expo-navigation-bar',
      {
        // Keep button icons dark on the white tab bar. Contrast enforcement
        // paints a grey scrim over the tab labels on edge-to-edge Android.
        enforceContrast: false,
        hidden: false,
        style: 'light',
      },
    ],
    [
      'expo-audio',
      {
        microphonePermission:
          'Allow Bajriwala to use your microphone for voice search.',
        recordAudioAndroid: true,
        enableBackgroundRecording: false,
        enableBackgroundPlayback: false,
      },
    ],
    // MUST be last: google-services / expo-notifications re-inject
    // FirebaseInitProvider; strip it after every other manifest merge.
    './plugins/withDisableFirebaseInitProvider',
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    router: {},
    eas: {
      ...(EAS_PROJECT_ID ? { projectId: EAS_PROJECT_ID } : {}),
    },
  },
};

module.exports = () => ({ expo: expoConfig });
