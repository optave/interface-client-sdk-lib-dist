/**
 * Quick Start Example
 *
 * This example demonstrates the simplest way to get started with the Optave SDK:
 * - Initialize the SDK
 * - Authenticate with client credentials
 * - Establish a WebSocket connection
 * - Send an interaction message
 * - Handle events
 *
 * For production-ready integration patterns, see the other files in this directory:
 * - server-esm-integration.mjs - Modern Node.js with ES modules
 * - server-umd-integration.js - Legacy Node.js with CommonJS
 * - browser-esm-integration.mjs - Modern browsers with ES modules
 * - browser-umd-integration.js - Legacy browsers and Salesforce Lightning
 */

// Import the SDK (use the appropriate import based on your environment)
// For ES Modules:
import OptaveJavaScriptSDK from '@optave/client-sdk';

// For CommonJS (Node.js without type: "module"):
// const OptaveJavaScriptSDK = require('@optave/client-sdk/server-umd');

// Initialize the SDK with configuration
const optaveClient = new OptaveJavaScriptSDK({
  websocketUrl: process.env.OPTAVE__WEBSOCKET_URL,
  authenticationUrl: process.env.OPTAVE__AUTHENTICATION_URL,
  clientId: process.env.OPTAVE__CLIENT_ID,
  clientSecret: process.env.OPTAVE__CLIENT_SECRET,
});

// Listen for connection open event
optaveClient.on('open', () => {
  console.log('✅ WebSocket connection established');

  // Send an interaction message once connected
  optaveClient.interaction({
    session: {
      sessionId: 'example-session-123',
      channel: {
        browser: 'Chrome 120.0',
        deviceType: 'desktop',
        language: 'en-US',
        medium: 'chat',
        section: 'support',
      },
      interface: {
        appVersion: '1.0.0',
        category: 'support',
        language: 'en-US',
        name: 'example_app',
        type: 'web_app',
      },
    },
    request: {
      requestId: 'req-example-123',
      connections: {
        threadId: 'thread-example-123',
      },
      context: {
        organizationId: 'org-example-123',
      },
      scope: {
        conversations: [
          {
            conversationId: 'conv-example-123',
            participants: [
              {
                participantId: 'user-123',
                role: 'user',
                displayName: 'Example User',
              },
            ],
            messages: [
              {
                timestamp: new Date().toISOString(),
                participantId: 'user-123',
                content: 'Hello, I need help with my account',
              },
            ],
          },
        ],
      },
    },
  });
});

// Listen for incoming messages
optaveClient.on('message', (payload) => {
  try {
    const message = JSON.parse(payload);
    console.log('📨 Received message:', {
      action: message.action,
      state: message.state,
      actionType: message.actionType,
    });
  } catch (error) {
    console.error('❌ Error parsing message:', error);
  }
});

// Listen for errors
optaveClient.on('error', (error) => {
  console.error('❌ SDK Error:', error);
});

// Listen for connection close event
optaveClient.on('close', () => {
  console.log('🔌 WebSocket connection closed');
});

// Authenticate and establish connection
async function connect() {
  try {
    console.log('🔐 Authenticating...');
    const token = await optaveClient.authenticate();
    console.log('✅ Authentication successful');

    console.log('🔌 Opening WebSocket connection...');
    optaveClient.openConnection(token);
  } catch (error) {
    console.error('❌ Failed to connect:', error);
    process.exit(1);
  }
}

// Start the connection
connect();

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down...');
  optaveClient.closeConnection();
  process.exit(0);
});
