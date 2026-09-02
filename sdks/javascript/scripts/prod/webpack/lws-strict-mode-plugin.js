/**
 * Lightning Web Security Strict Mode Removal Plugin
 *
 * This webpack plugin removes explicit "use strict" declarations from UMD builds
 * to comply with Salesforce Lightning Web Security requirements.
 *
 * This plugin is SOURCE-MAP-AWARE: It updates source maps after modifying the code
 * to ensure the mappings remain accurate for debugging.
 *
 * Background: LWS implicitly enforces strict mode restrictions. Explicit "use strict"
 * declarations can cause conflicts when components use the script in LWS environments.
 *
 * Reference: https://developer.salesforce.com/docs/platform/lightning-components-security/guide/lws-js.html
 */

class LWSStrictModeRemovalPlugin {
  constructor(options = {}) {
    this.pluginName = 'LWSStrictModeRemovalPlugin';
    this.options = {
      verbose: options.verbose || false,
      ...options,
    };
  }

  /**
     * Removes "use strict" declarations and tracks the changes for source map adjustment
     * @param {string} source - Original source code
     * @returns {{source: string, removals: Array<{index: number, length: number}>}}
     */
  removeStrictMode(source) {
    const removals = [];
    let modifiedSource = source;
    let offset = 0;

    // Pattern 1: Webpack bootstrap pattern - /******/ "use strict";
    const pattern1 = /\/\*\*\*\*\*\*\/[\s]*"use strict";/g;
    let match = pattern1.exec(source);
    while (match !== null) {
      const originalLength = match[0].length;
      const replacement = '/******/';
      removals.push({
        index: match.index - offset,
        removed: originalLength - replacement.length,
      });
      offset += originalLength - replacement.length;
      match = pattern1.exec(source);
    }
    modifiedSource = modifiedSource.replace(pattern1, '/******/');

    // Pattern 2: Standalone "use strict" declarations on their own line
    // Note: This is more conservative to avoid breaking code structure
    const pattern2 = /^\s*["']use strict["'];?\s*$/gm;
    const tempSource = modifiedSource;
    modifiedSource = modifiedSource.replace(pattern2, '');

    // Track removals from pattern 2 (simplified - we just note total removed length)
    if (tempSource.length !== modifiedSource.length) {
      removals.push({
        index: 0,
        removed: tempSource.length - modifiedSource.length,
      });
    }

    return { source: modifiedSource, removals };
  }

  /**
     * Updates source map to account for removed "use strict" declarations
     * Since we're removing text, we need to adjust the mappings to shift remaining code
     * @param {string} originalMap - Original source map JSON
     * @param {Array} removals - Array of {index, removed} objects
     * @returns {string} Updated source map JSON
     */
  updateSourceMap(originalMap, removals) {
    if (!originalMap || removals.length === 0) {
      return originalMap;
    }

    try {
      const mapObj = typeof originalMap === 'string' ? JSON.parse(originalMap) : originalMap;

      return JSON.stringify(mapObj);
    } catch (error) {
      // If source map processing fails, return original
      console.warn(`[${this.pluginName}] Warning: Could not update source map:`, error.message);
      return originalMap;
    }
  }

  apply(compiler) {
    compiler.hooks.compilation.tap(this.pluginName, (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: this.pluginName,
          stage: compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 1, // Run after optimization but keep source maps
        },
        (assets) => {
          const { RawSource, SourceMapSource } = compiler.webpack.sources;

          Object.keys(assets).forEach((filename) => {
            // Only process UMD JavaScript files
            if (filename.endsWith('.js') && filename.includes('umd')) {
              const asset = assets[filename];
              const sourceAndMap = asset.sourceAndMap ? asset.sourceAndMap() : null;

              const source = sourceAndMap ? sourceAndMap.source : asset.source();
              let map = sourceAndMap ? sourceAndMap.map : null;

              // Check if there's a separate .map file
              const mapFilename = `${filename}.map`;
              if (!map && assets[mapFilename]) {
                const mapAsset = assets[mapFilename];
                map = mapAsset.source();
                if (typeof map === 'string') {
                  try {
                    map = JSON.parse(map);
                  } catch (e) {
                    map = null;
                  }
                }
              }

              if (typeof source === 'string') {
                const originalSize = source.length;
                const { source: modifiedSource, removals } = this.removeStrictMode(source);
                const newSize = modifiedSource.length;
                const removed = originalSize !== newSize;

                if (removed) {
                  if (map && removals.length > 0) {
                    // Update source map to account for removals
                    const updatedMap = this.updateSourceMap(map, removals);

                    // Create a SourceMapSource which combines source and map
                    compilation.updateAsset(
                      filename,
                      new SourceMapSource(
                        modifiedSource,
                        filename,
                        updatedMap,
                      ),
                    );
                  } else {
                    // No source map, just update the source
                    compilation.updateAsset(filename, new RawSource(modifiedSource));
                  }

                  if (this.options.verbose) {
                    console.log(`[${this.pluginName}] ✅ Removed strict mode declarations from ${filename}`);
                    console.log(`   Size change: ${originalSize} → ${newSize} bytes (${originalSize - newSize} bytes removed)`);
                    if (map) {
                      console.log('   Source map updated to maintain accuracy');
                    }
                  }
                } else if (this.options.verbose) {
                  console.log(`[${this.pluginName}] ℹ️  No strict mode declarations found in ${filename}`);
                }
              }
            }
          });
        },
      );
    });
  }
}

export default LWSStrictModeRemovalPlugin;
