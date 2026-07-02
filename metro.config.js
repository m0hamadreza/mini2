const { withModuleFederation } = require('@module-federation/metro');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const config = {};

// Mode toggle:
//   MF_REMOTE=1 -> this app is a REMOTE consumed by the host. `exposes` is set,
//                  so the plugin treats it as isRemote (skips InitializeCore, which
//                  is correct because it runs inside the host's environment).
//   (unset)     -> this app is STANDALONE. `exposes` is omitted, so the plugin
//                  treats it as isHost and runs React Native's InitializeCore,
//                  which is required to launch it as its own app.
const asRemote = !!process.env.MF_REMOTE;

const federationConfig = {
  // Module Federation configuration follows the same format as documented at:
  // https://module-federation.io/configure/index.html
  // Note: Some features might not be available in React Native environment
  name: 'mini2',
  remotes: {
    // Define remote applications (for host apps)
    // remoteName: 'remoteName@http://localhost:8082/mf-manifest.json',
  },
  dts: true,
  ...(asRemote && {
    exposes: {
      // Expose modules (for remote apps)
      './app': './App.tsx',
    },
  }),
  shared: {
    // Host applications should set eager: true for all the shared dependencies
    react: {
      singleton: true,
      eager: true,
      requiredVersion: '19.2.3',
      version: '19.2.3',
    },
    'react-native': {
      singleton: true,
      eager: true,
      requiredVersion: '0.86.0',
      version: '0.86.0',
    },
  },
};

const extraOptions = {
  // These experimental flags have to be enabled in order to patch older packages
  // Can be omitted if your project is using supported React Native and Metro versions
  flags: {
    // Enable patching HMR Client from React Native
    unstable_patchHMRClient: true,
    // Enable patching React Native CLI
    unstable_patchInitializeCore: false,
    // Enable patching runtime require from Metro
    unstable_patchRuntimeRequire: true,
  },
};

module.exports = withModuleFederation(
  mergeConfig(getDefaultConfig(__dirname), config),
  federationConfig,
  extraOptions,
);