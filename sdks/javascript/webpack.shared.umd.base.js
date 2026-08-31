import path from 'path';
import webpack from 'webpack';
import TerserPlugin from 'terser-webpack-plugin';
import { readFileSync } from 'fs';
import { BUILD_TARGETS } from './runtime/core/build-targets.js';
import {
  browserUmdAliases,
  serverUmdAliases,
  fallbackBrowserUMD,
  fallbackServerUMD,
} from './scripts/prod/webpack/aliases.js';
import LWSStrictModeRemovalPlugin from './scripts/prod/webpack/lws-strict-mode-plugin.js';

// Read package.json to get version
const packageJson = JSON.parse(readFileSync(path.resolve('package.json'), 'utf8'));

// Shared UMD base (browser + server)
export const createUMDBase = (options = {}) => {
  const {
    buildTarget = 'browser', // 'browser' or 'server' (legacy)
    filename = 'build.umd.js',
    // Note: Uses 'minimize' as parameter name (not 'shouldMinify' like standalone configs)
    // This follows webpack's standard terminology for reusable factory functions
    // Standalone configs compute their own minification logic and pass it here
    minimize = false,
    salesforceBuild = false,
  } = options;

  // Convert legacy build target to specific UMD build target
  const umdBuildTarget = buildTarget === 'browser' ? BUILD_TARGETS.BROWSER_UMD : BUILD_TARGETS.SERVER_UMD;

  return {
    entry: './runtime/core/umd-entry.js',
    // Browser UMD targets web (browser/Salesforce), Server UMD targets Node.js
    target: buildTarget === 'browser' ? 'web' : 'node',

    output: {
      filename,
      path: path.resolve('dist'),
      // Traditional UMD wrapper for Salesforce Lightning compatibility
      library: 'OptaveJavaScriptSDK',
      libraryTarget: 'umd', // Use traditional libraryTarget for (function(root, factory) wrapper
      libraryExport: 'default',
      umdNamedDefine: true, // Named AMD define for Salesforce compatibility
      environment: {
        module: false,
      },
      // Browser UMD is the Salesforce Lightning target: the LWC reads
      // `window.OptaveJavaScriptSDK`, and under Lightning Locker the component's
      // global is `window` (SecureWindow), not necessarily `globalThis`. So the
      // browser branch resolves the UMD root as window -> self -> globalThis.
      // Server UMD is Node.js: globalThis -> this.
      globalObject:
        buildTarget === 'browser'
          ? "(function() { return typeof window !== 'undefined' ? window : (typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this)); })()"
          : "(typeof globalThis !== 'undefined' ? globalThis : this)",
      publicPath: '',
    },

    mode: 'production',
    // External source maps for CSP compliance and debugging
    // source-map generates external .map files (required for Salesforce Lightning CSP)
    devtool: 'source-map',

    // Browser UMD: Self-contained (no externals) for Salesforce/CDN deployment
    // Server UMD: Externalize Node.js built-in modules (they're provided by Node.js runtime)
    externals: buildTarget === 'server' ? {
      crypto: 'crypto',
      events: 'events',
      stream: 'stream',
      util: 'util',
      buffer: 'buffer',
      ws: 'ws', // WebSocket module for Node.js
    } : {}, // Browser UMD: Empty = self-contained (bundles everything)

    resolve: {
      // Ensure webpack can resolve all modules
      modules: ['node_modules'],
      extensions: ['.js', '.mjs', '.json'],
      // Use centralized alias configuration based on build target
      alias: buildTarget === 'browser' ? browserUmdAliases : serverUmdAliases,
      fallback: buildTarget === 'browser' ? fallbackBrowserUMD : fallbackServerUMD,
    },

    module: {
      rules: [
        // No transpilation needed - target browsers and Node.js support ES6+ natively
      ],
    },

    plugins: [
      new webpack.DefinePlugin({
        __WEBPACK_BUILD_TARGET__: JSON.stringify(umdBuildTarget), // Accurate UMD build target (browser-umd or server-umd)
        __INCLUDE_WS_REQUIRE__: false, // Disable WebSocket require for browser environment
        __SDK_VERSION__: JSON.stringify(packageJson.version),
        // Security-exemption flag (consumed in config-validator as `isServerUmd`):
        // when true, the build may accept a raw clientSecret in a client env.
        // Kept false for both UMD builds — Salesforce auths with a token, not a
        // secret, and Server UMD is Node.js. NOT a "this is the Salesforce build" flag.
        __SALESFORCE_BUILD__: salesforceBuild,
        // Browser builds should not have process.versions.node references
        // Provide minimal process object for third-party library compatibility
        ...(buildTarget === 'browser' && {
          'process.versions.node': 'undefined',
          'process.version': 'undefined',
          'process.env': '{}',
          'process.versions': '{}',
        }),
      }),

      // Provide browser APIs for UMD builds
      new webpack.ProvidePlugin({
        URLSearchParams: [
          path.resolve('./runtime/platform/browser/urlsearchparams-polyfill.js'),
          'URLSearchParams',
        ],
      }),

      // Browser builds: Replace AJV with CSP-safe validators
      ...(buildTarget === 'browser'
        ? [
          new webpack.NormalModuleReplacementPlugin(
            /ajv/,
            path.resolve('./runtime/platform/browser/ajv-stub.js'),
          ),
        ]
        : []),

      // LIGHTNING WEB SECURITY COMPLIANCE: Remove explicit "use strict" declarations
      // This plugin is now SOURCE-MAP-AWARE and preserves source map accuracy
      new LWSStrictModeRemovalPlugin({
        verbose: process.env.NODE_ENV === 'development' || process.env.VERBOSE_BUILD === '1',
      }),
    ],

    optimization: {
      minimize, // Enable/disable minification based on build type
      splitChunks: false, // Single file UMD bundle
      minimizer: [
        new TerserPlugin({
          terserOptions: {
            compress: {
              // Disable aggressive optimizations that might break code
              drop_console: false,
              drop_debugger: false,
              pure_funcs: [],
              // Keep essential build information
              keep_fnames:
                /^__(WEBPACK_BUILD_TARGET|SALESFORCE_BUILD|SDK_VERSION|INCLUDE_WS_REQUIRE)__|webpackUniversalModuleDefinition$/,
            },
            mangle: {
              reserved: [
                'globalThis',
                'OptaveJavaScriptSDK',
                'window',
                'self',
                'root',
                'factory',
                'webpackUniversalModuleDefinition',
                '__WEBPACK_BUILD_TARGET__',
                '__SALESFORCE_BUILD__',
                '__SDK_VERSION__',
                '__INCLUDE_WS_REQUIRE__',
              ],
              keep_classnames: true, // Preserve all class names
            },
            format: {
              // Keep critical comments and preserve UMD format
              comments: /SECURITY|CRITICAL|Salesforce.*Lightning|webpackUniversalModuleDefinition/i,
            },
          },
          extractComments: true, // Extract comments to separate file
        }),
      ],
    },
  };
};

export default createUMDBase;
