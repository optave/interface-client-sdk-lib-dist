import { createUMDBase } from './webpack.shared.umd.base.js';

// Environment variable controls minification vs full builds
const shouldMinify = process.env.FULL !== '1';
const filename = shouldMinify ? 'server.umd.js' : 'server.umd.full.js';

// Server UMD configuration for Node.js environments
// - Targets Node.js runtime with UMD module format
// - Use via require() in CommonJS environments
// - Externalizes Node.js built-in modules (crypto, events, etc.)
// - Access via require('path/to/server.umd.js') or as UMD global

export default createUMDBase({
  buildTarget: 'server',
  filename,
  minimize: shouldMinify,
  salesforceBuild: false, // Server UMD is for Node.js, not Salesforce
});
