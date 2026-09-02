/**
 * Server UMD Integration Example
 *
 * This example demonstrates how to use the Optave SDK Server UMD build (server.umd.js)
 * in Node.js environments with CommonJS (require()) or mixed module systems.
 *
 * Server UMD is designed for maximum compatibility across Node.js environments including:
 * - CommonJS-only Node.js applications
 * - Mixed ESM/CommonJS environments
 * - Legacy Node.js versions
 * - Applications requiring require() syntax
 */

// CommonJS require syntax
const process = require('process');
const OptaveJavaScriptSDK = require('../dist/server.umd.js');

/**
 * Server UMD Configuration
 * Uses CSP-safe validation (no AJV) for maximum compatibility
 */
const optaveClient = new OptaveJavaScriptSDK({
  websocketUrl: process.env.OPTAVE__WEBSOCKET_URL,

  // Server-side authentication with client credentials
  clientId: process.env.OPTAVE__CLIENT_ID,
  clientSecret: process.env.OPTAVE__CLIENT_SECRET,

  // Server can use either authentication method
  authTransport: 'subprotocol', // or 'query' based on your needs

  strictValidation: process.env.NODE_ENV === 'development',
});

// Test function
async function sendTestMessage() {
  try {
    const threadId = `server-umd-thread-${Date.now()}`;

    await optaveClient.interaction({
      request: {
        connections: {
          threadId,
        },
        context: {
          organizationId: process.env.OPTAVE__ORGANIZATION_ID,
        },
        scope: {
          conversations: [{
            conversationId: `conv-${Date.now()}`,
            participants: [{
              participantId: 'user_1',
              role: 'user',
              displayName: 'Server UMD User',
            }],
            messages: [{
              participantId: 'user_1',
              content: 'Test message from Server UMD build',
              timestamp: new Date().toISOString(),
            }],
            metadata: {},
          }],
        },
      },
    });

    console.log('✅ Server UMD: Test message sent successfully');
  } catch (error) {
    console.error('❌ Server UMD: Failed to send test message:', error);
  }
}

// Event handlers
optaveClient.on('open', () => {
  console.log('✅ Server UMD: WebSocket connection established');
  sendTestMessage();
});

optaveClient.on('message', (payload) => {
  try {
    const message = JSON.parse(payload);
    console.log('📨 Server UMD: Received message:', {
      action: message.headers && message.headers.action,
      correlationId: message.headers && message.headers.correlationId,
    });
  } catch (error) {
    console.error('Server UMD: Failed to parse message:', error);
  }
});

optaveClient.on('error', (error) => {
  console.error('❌ Server UMD: SDK error:', {
    category: error.category,
    code: error.code,
    message: error.message,
  });
});

optaveClient.on('close', (event) => {
  console.log('🔌 Server UMD: Connection closed:', {
    code: event.code,
    reason: event.reason,
  });
});

// Connect function
async function connect() {
  try {
    await optaveClient.openConnection();
  } catch (error) {
    console.error('❌ Server UMD: Failed to connect:', error);
  }
}

// Cleanup function
function cleanup() {
  optaveClient.closeConnection();
  console.log('Server UMD: Connection cleanup completed');
}

// Process event handlers for graceful shutdown
process.on('SIGINT', () => {
  console.log('\nReceived SIGINT, gracefully shutting down...');
  cleanup();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Received SIGTERM, gracefully shutting down...');
  cleanup();
  process.exit(0);
});

// Auto-connect for testing (uncomment if desired)
// connect();

// CommonJS exports
module.exports = {
  optaveClient,
  connect,
  cleanup,
};

/**
 * Server UMD Integration Notes:
 *
 * ✅ USE CASES:
 * - CommonJS-only Node.js applications (require() syntax)
 * - Mixed ESM/CommonJS environments
 * - Legacy Node.js applications without ES module support
 * - Node.js environments requiring maximum compatibility
 * - Applications using older Node.js versions (12+)
 *
 * ✅ FEATURES:
 * - CommonJS module format (works with require())
 * - CSP-safe validation (no AJV) for maximum compatibility
 * - Direct client credentials authentication
 * - Node.js-specific APIs (crypto, uuid, ws)
 * - Process event handling for graceful shutdown
 * - Compatible with both CommonJS and ES module loaders
 *
 * ✅ VALIDATION STRATEGY:
 * - Uses lightweight, CSP-safe validation (same as browser builds)
 * - Does NOT include AJV (unlike server ESM)
 * - Validates required fields and basic payload structure
 * - Optimized for compatibility over strict validation
 * - If you need full AJV validation, use server ESM build instead
 *
 * ✅ ENVIRONMENT VARIABLES:
 * - OPTAVE__WEBSOCKET_URL: WebSocket endpoint URL
 * - OPTAVE__CLIENT_ID: Your client ID
 * - OPTAVE__CLIENT_SECRET: Your client secret
 * - OPTAVE__ORGANIZATION_ID: Your organization ID
 * - NODE_ENV: Environment (development/production)
 *
 * ❌ NOT SUITABLE FOR:
 * - Browser environments (security risk with client secrets)
 * - Applications requiring full AJV schema validation (use server ESM instead)
 * - Modern Node.js apps preferring import/export syntax (use server ESM instead)
 *
 * 📋 COMPARISON: Server UMD vs Server ESM
 *
 * Server UMD (server.umd.js):
 * - Module: UMD (CommonJS compatible)
 * - Syntax: require() / module.exports
 * - Validation: CSP-safe, lightweight (no AJV)
 * - Size: ~49KB (uncompressed)
 * - Use when: Maximum compatibility needed, CommonJS required
 *
 * Server ESM (server.mjs):
 * - Module: ES Module
 * - Syntax: import / export
 * - Validation: Full AJV schema validation
 * - Size: ~164KB (includes AJV)
 * - Use when: Modern Node.js, strict validation needed
 */
