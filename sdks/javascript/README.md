[English](#english) | [Français](#français)

<a id="english"></a>

# Optave Client SDK Documentation

Welcome to the Optave Client SDK documentation. This guide provides an overview of the SDK, instructions on how to set it up, and examples to help you integrate it seamlessly into your JavaScript projects.

## Table of Contents

1. [Introduction](#introduction)
2. [Installation](#installation)
3. [Build System & Imports](#build-system--imports)
4. [Configuration](#configuration)
5. [Authentication](#authentication)
6. [Security Best Practices](#security-best-practices)
7. [Establishing a WebSocket Connection](#establishing-a-websocket-connection)
8. [Event Handling](#event-handling)
9. [Sending Messages](#sending-messages)
10. [Payload Structure](#payload-structure)
11. [Example Usage](#example-usage)
12. [API Reference](#api-reference)
13. [Error Handling](#error-handling)

## Introduction

The **Optave Client SDK** is a JavaScript library designed to facilitate seamless communication between your application and the Optave backend services via WebSockets and RESTful APIs. It provides a structured way to authenticate, manage sessions, handle user interactions, and send various types of messages with ease.

Key Features:

- **Event-Driven Architecture**: Leveraging Node.js's `EventEmitter` to handle asynchronous events.
- **Authentication Support**: Securely authenticate using client credentials.
- **WebSocket Management**: Easily establish and manage WebSocket connections.
- **Structured Payloads**: Automatically merges user-provided data with default payload structures.
- **Extensible Methods**: Predefined methods for common actions like adjusting settings, elevating issues, summarizing interactions, and more.

## Installation

To install the Optave Client SDK, use npm or yarn:

```bash
npm install @optave/client-sdk
```

or

```bash
yarn add @optave/client-sdk
```

### Optional Performance Dependencies

For enhanced WebSocket performance in Node.js server environments, you can install the following optional native dependencies:

```bash
npm install --save-optional bufferutil utf-8-validate
```

These optional dependencies provide significant performance improvements:

- **bufferutil**: Enables faster WebSocket frame masking and unmasking operations using native C++ implementations
- **utf-8-validate**: Provides efficient UTF-8 validation for WebSocket messages as required by the RFC specification

**Benefits:**
- Up to 2x faster WebSocket frame processing
- Reduced CPU usage for high-throughput applications
- Automatic fallback to JavaScript implementations if not available

**Note:** These dependencies are only beneficial in Node.js server environments and are not needed for browser applications. The SDK works perfectly without them - they simply provide performance optimizations when available.

## Build System & Imports

The Optave Client SDK provides multiple build targets optimized for different environments. The package automatically selects the appropriate build based on your environment and import method.

### Available Builds

The SDK provides four optimized builds, each tailored for specific deployment environments and security requirements:

| Build | Module Format | Allows clientSecret | AJV Validation | CSP Safe | Intended Environments | Size (Uncompressed) | Size (Gzipped) |
|-------|---------------|-------------------|----------------|----------|---------------------|-------------------|----------------|
| **Browser ESM** | ES Module | ❌ No | ❌ External Only | ✅ Yes | Modern browsers, Vite, Webpack 5+, bundled apps | ~47KB | ~14KB |
| **Browser UMD** | UMD | ❌ No | ❌ External Only | ✅ Yes | Salesforce Lightning, CDN, legacy browsers, CSP environments | ~50KB | ~14KB |
| **Server ESM** | ES Module | ✅ Yes | ✅ Full AJV | ❌ No | Node.js servers, microservices, backend APIs | ~164KB | ~25KB |
| **Server UMD** | UMD | ✅ Yes | ❌ CSP-Safe Only | ✅ Yes | Salesforce backend, mixed browser environments, internal tooling | ~55KB | ~16KB |

### Build Selection Guide

**🔒 Security & CSP Compliance**
- **Browser builds** are CSP-safe and exclude client secrets for security
- **Server builds** allow client secrets and include full validation for backend use
- All builds support token-based authentication via `tokenProvider`

**📦 Bundle Size Impact**
- **ESM builds** are optimized for modern bundlers with tree-shaking
- **Browser ESM** is smallest when bundled (external dependencies)
- **UMD builds** are self-contained but larger (bundled dependencies)

**🚀 Performance Characteristics**
- **Browser ESM**: Fastest loading, tree-shakeable, modern JavaScript
- **Browser UMD**: Compatible with all environments, no bundler required
- **Server ESM**: Optimized for Node.js with native WebSocket support
- **Server UMD**: Maximum compatibility across Node.js versions

**⚙️ Validation Strategy**
- **Browser builds**: Use lightweight, CSP-safe validation (no AJV)
- **Server ESM**: Includes full AJV schema validation for data integrity
- **Server UMD**: Uses CSP-safe validation (no AJV) for Salesforce compatibility
- All builds validate required fields and basic payload structure

### Automatic Build Selection

**Default Import (Recommended):**
```javascript
import OptaveJavaScriptSDK from '@optave/client-sdk';
// Automatically selects:
// - browser.mjs in browser environments
// - server.mjs in Node.js environments
```

### Explicit Build Selection

**Browser Environments:**
```javascript
// ES Module (recommended for modern bundlers)
import OptaveJavaScriptSDK from '@optave/client-sdk/browser';
// or
import OptaveJavaScriptSDK from '@optave/client-sdk/browser-esm';

// UMD (for legacy browsers or CDN usage)
import OptaveJavaScriptSDK from '@optave/client-sdk/browser-umd';

```

**Node.js Environments:**
```javascript
// ES Module (recommended for modern Node.js)
import OptaveJavaScriptSDK from '@optave/client-sdk/server';
// or
import OptaveJavaScriptSDK from '@optave/client-sdk/server-esm';

// UMD (works with CommonJS require() for mixed environments)
const OptaveJavaScriptSDK = require('@optave/client-sdk/server-umd');
```

### CDN Usage (Browser Only)

**ES Module CDN:**
```html
<script type="module">
  import OptaveJavaScriptSDK from 'https://unpkg.com/@optave/client-sdk/dist/browser.mjs';

  const sdk = new OptaveJavaScriptSDK({
    websocketUrl: 'wss://client-identifier.oco.optave.tech',
    // ... configuration
  });
</script>
```

**UMD CDN (Global Variable):**
```html
<script src="https://unpkg.com/@optave/client-sdk/dist/browser.umd.js"></script>
<script>
  // OptaveJavaScriptSDK is now available globally
  const sdk = new OptaveJavaScriptSDK({
    websocketUrl: 'wss://client-identifier.oco.optave.tech',
    // ... configuration
  });
</script>
```


### Framework-Specific Import Examples

**Vite (Vue/React/Vanilla):**
```javascript
// Automatic selection (recommended)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Explicit browser build
import OptaveJavaScriptSDK from '@optave/client-sdk/browser';
```

**Webpack (Create React App, Next.js):**
```javascript
// Automatic selection works with Webpack 5+
import OptaveJavaScriptSDK from '@optave/client-sdk';

// For older Webpack versions, use explicit imports
import OptaveJavaScriptSDK from '@optave/client-sdk/browser';
```

**Node.js (Express, Fastify, etc.):**
```javascript
// ES Modules (package.json has "type": "module")
import OptaveJavaScriptSDK from '@optave/client-sdk';

// UMD (works with CommonJS require())
const OptaveJavaScriptSDK = require('@optave/client-sdk/server-umd');
```

**TypeScript:**
```typescript
// Full TypeScript support included
import OptaveJavaScriptSDK from '@optave/client-sdk';

const sdk = new OptaveJavaScriptSDK({
  websocketUrl: process.env.OPTAVE__WEBSOCKET_URL!,
  // TypeScript will provide full intellisense and type checking
});
```

### Build Optimization Notes

- **Browser builds** exclude Node.js-specific dependencies (like `ws` package)
- **Server builds** include WebSocket implementation and Node.js optimizations
- **ESM builds** are smaller and faster to load
- **UMD builds** have broader compatibility but are larger
- All builds include full TypeScript definitions
- **CSP Compliance**: Browser builds are optimized for strict Content Security Policy environments, excluding AJV and using platform-specific implementations that don't require `unsafe-eval` permissions. This enables compatibility with environments like Salesforce Lightning, enterprise applications, and other CSP-restricted platforms.

### Build Governance & Quality Assurance

The SDK implements a comprehensive build governance system ensuring quality and compatibility across all environments:

#### Bundle Size Monitoring

```bash
# Check current bundle sizes against budget limits
npm run size

# Generate detailed size report with build comparison
npm run size:report

# Analyze bundle composition (interactive visualization)
npm run analyze

# Create baseline for size tracking and regression detection
npm run size:baseline
```

**Current Size Budgets:**
- Browser UMD: 250KB limit (current: ~50KB) ✅
- Server UMD: 180KB limit (current: ~55KB) ✅
- Browser ESM: 80KB limit (current: ~47KB) ✅
- Server ESM: 200KB limit (current: ~164KB) ✅

#### Multi-Build Testing Strategy

The SDK uses comprehensive multi-build testing to ensure reliability across all environments:

```bash
# Test all build variants with comprehensive validation
npm run test:all-builds

# Test specific build targets
npm run test:server          # Server ESM build (Node.js with full AJV)
npm run test:browser         # Browser ESM build (modern bundlers)
npm run test:umd-server      # Server UMD build (mixed environments)
npm run test:umd-browser     # Browser UMD build (legacy/CDN)
npm run test:umd-salesforce  # Salesforce Lightning compatibility

# Build quality validation
npm run test:build-matrix    # Matrix testing across all builds
npm run test:csp-compliance  # CSP compliance validation
npm run test:memory          # Memory usage and leak detection
```

#### Build System Features

**Unified Build Environment:**
- Standardized `FULL=1` environment variable for non-minified debugging builds
- External source maps for CSP compliance (`generate-source-maps.js`)
- Comprehensive build validation and artifact testing

**Quality Assurance:**
- Build matrix testing ensures consistency across all variants
- CSP compliance validation for enterprise environments
- Memory leak detection and performance monitoring
- Bundle size regression prevention with automated budgets

**Size Optimization Tips:**
- Use **Browser ESM** for modern bundlers to minimize final bundle size
- **Browser UMD** is self-contained but larger due to included polyfills
- **Server builds** include AJV validation which adds ~40KB but provides robust data validation
- All builds are optimized for their target environments and use cases

Choose the build that best matches your environment and bundler capabilities.

## Configuration

Before using the SDK, you need to configure it with the necessary parameters. The primary configuration options include:

- **websocketUrl**: The URL for the WebSocket connection.
- **authenticationUrl**: (Optional) The URL for authentication, if you intend to use the `authenticate` method.
- **clientId**: (Optional) Your client ID for authentication, if you intend to use the `authenticate` method.
- **clientSecret**: (Optional) Your client secret for authentication, if you intend to use the `authenticate` method.

  ⚠️ **SECURITY WARNING**: Never set clientSecret in browser/mobile/Electron renderers. Client secrets must only be used in secure server-side environments to prevent exposure to end users.

### Example Configuration

```javascript
// Automatic build selection (recommended)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Or explicit server build for Node.js
// import OptaveJavaScriptSDK from '@optave/client-sdk/server';

// Or UMD for mixed environments (works with CommonJS require())
// const OptaveJavaScriptSDK = require('@optave/client-sdk/server-umd');

const optaveClient = new OptaveJavaScriptSDK({
    websocketUrl: process.env.OPTAVE__WEBSOCKET_URL,
    authenticationUrl: process.env.OPTAVE__AUTHENTICATION_URL,
    clientId: process.env.OPTAVE__CLIENT_ID,
    clientSecret: process.env.OPTAVE__CLIENT_SECRET,
});
```

### Browser Environment Configuration

When using the SDK in browser applications, you'll need to configure it differently depending on your build tool. Here are examples for popular frontend frameworks:

#### Vite (Vue, React, Vanilla)

```javascript
// Automatic selection (recommended)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Or explicit browser build
// import OptaveJavaScriptSDK from '@optave/client-sdk/browser';

const sdk = new OptaveJavaScriptSDK({
    websocketUrl: import.meta.env.VITE_OPTAVE__WEBSOCKET_URL,
    authTransport: 'subprotocol', // Default - recommended for security
    tokenProvider: async () => {
        const response = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include' // Include cookies for authentication
        });
        if (!response.ok) throw new Error('Failed to obtain WebSocket token');
        const data = await response.json();
        return data.token;
    }
});
```

**Environment variables (.env):**
```bash
VITE_OPTAVE__WEBSOCKET_URL=wss://client-identifier.oco.optave.tech
```

#### Create React App

```javascript
// Automatic selection (recommended)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Or explicit browser build for older Webpack versions
// import OptaveJavaScriptSDK from '@optave/client-sdk/browser';

const sdk = new OptaveJavaScriptSDK({
    websocketUrl: process.env.REACT_APP_OPTAVE__WEBSOCKET_URL,
    tokenProvider: async () => {
        const response = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include'
        });
        if (!response.ok) throw new Error('Failed to obtain WebSocket token');
        const data = await response.json();
        return data.token;
    }
});
```

**Environment variables (.env):**
```bash
REACT_APP_OPTAVE__WEBSOCKET_URL=wss://client-identifier.oco.optave.tech
```

#### Next.js

```javascript
// Automatic selection (recommended)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Or explicit browser build
// import OptaveJavaScriptSDK from '@optave/client-sdk/browser';

const sdk = new OptaveJavaScriptSDK({
    websocketUrl: process.env.NEXT_PUBLIC_OPTAVE__WEBSOCKET_URL,
    tokenProvider: async () => {
        const response = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include'
        });
        if (!response.ok) throw new Error('Failed to obtain WebSocket token');
        const data = await response.json();
        return data.token;
    }
});
```

**Environment variables (.env.local):**
```bash
NEXT_PUBLIC_OPTAVE__WEBSOCKET_URL=wss://client-identifier.oco.optave.tech
```

#### Generic Browser (without build tools)

```javascript
// For modern browsers supporting ES modules
import OptaveJavaScriptSDK from '@optave/client-sdk/browser';

// Or for legacy browser support
// Use the UMD CDN example shown in "Build System & Imports" section

const sdk = new OptaveJavaScriptSDK({
    websocketUrl: 'wss://client-identifier.oco.optave.tech', // Direct configuration
    tokenProvider: async () => {
        const response = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include'
        });
        if (!response.ok) throw new Error('Failed to obtain WebSocket token');
        const data = await response.json();
        return data.token;
    }
});
```

⚠️ **Important**: Browser applications should never use `clientSecret`. Always use `tokenProvider` to obtain short-lived tokens from your secure backend.

## Build Tool Integration

The SDK works seamlessly with popular frontend build tools. Each has its own convention for exposing environment variables to client-side code:

| Build Tool | Environment Variable Prefix | Example |
|------------|----------------------------|---------|
| **Vite** | `VITE_` | `import.meta.env.VITE_OPTAVE__WEBSOCKET_URL` |
| **Create React App** | `REACT_APP_` | `process.env.REACT_APP_OPTAVE__WEBSOCKET_URL` |
| **Next.js** | `NEXT_PUBLIC_` | `process.env.NEXT_PUBLIC_OPTAVE__WEBSOCKET_URL` |
| **Nuxt** | `NUXT_PUBLIC_` | `process.env.NUXT_PUBLIC_OPTAVE__WEBSOCKET_URL` |

**Security Note**: Only variables with these prefixes are exposed to the browser. This prevents accidentally leaking server-side secrets to client-side code.

## Content Security Policy (CSP) Compliance

The Optave Client SDK is designed to work in strict Content Security Policy environments without requiring `unsafe-eval` permissions. This makes it compatible with enterprise applications, Salesforce Lightning, and other security-conscious platforms.

### CSP-Safe Implementation

**Salesforce-compatible builds (Browser ESM and both UMD builds) automatically:**
- Exclude AJV and other libraries that require `eval()` or `new Function()`
- Use platform-specific validation implementations that are CSP-compliant
- Generate external source maps instead of inline eval-based modules
- Avoid all runtime code generation

### Compatible CSP Headers

The SDK works with strict CSP policies like:

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'
```

### Salesforce Lightning Compatibility

Specifically tested and optimized for Salesforce Lightning environments:

```javascript
// Works in Lightning Web Components (LWC)
import OptaveJavaScriptSDK from '@optave/client-sdk/browser';

const sdk = new OptaveJavaScriptSDK({
    websocketUrl: 'wss://client-identifier.oco.optave.tech',
    tokenProvider: async () => {
        // Fetch from your Lightning backend
        const response = await fetch('/services/data/v58.0/optave/token', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${sessionId}` }
        });
        return (await response.json()).token;
    }
});
```

**Important Considerations:**

- **Race conditions**: If app code runs before the script loads, `globalThis.Optave` is undefined.

### Enterprise Environment Setup

For enterprise applications with strict security policies:

1. **Use explicit browser builds** to ensure CSP compatibility
2. **Configure external token providers** instead of client credentials
3. **Test CSP headers** during development to catch violations early

## Authentication

If your setup requires authentication, the SDK provides an `authenticate` method to obtain an access token using client credentials.

### Usage

```javascript
async function authenticateClient() {
    try {
        const token = await optaveClient.authenticate();
        console.log('Authentication successful. Token:', token);
    } catch (error) {
        console.error('Authentication failed:', error);
    }
}
```

**Note**: Ensure that `authenticationUrl`, `clientId`, and `clientSecret` are correctly set in the configuration when using `authenticate()`. If you already have an externally obtained token you can skip `authenticate()` and call `openConnection(token)` directly.

### Recent Authentication Enhancements

The SDK has been enhanced with several improvements for better reliability and security:

**Automatic /token Suffix Handling**: The SDK now automatically appends `/token` to authentication URLs for user-friendly configuration. You can provide either `https://api.optave.com/auth` or `https://api.optave.com/auth/token` - both work seamlessly.

**Enhanced WebSocket Authentication**:
- Improved query parameter authentication with better error handling
- Automatic detection of browser vs. server environments for secure credential handling
- Enhanced timeout handling for WebSocket connections to prevent cascade failures

**Robust Error Handling**: Enhanced error messages with detailed context and troubleshooting guidance, making debugging authentication issues significantly easier.

## Security Best Practices

The Optave SDK implements several security measures by default to protect your applications and users:

### Client Secret Protection

⚠️ **CRITICAL**: Never include client secrets in client-side code. The SDK will automatically throw an error if a `clientSecret` is detected in browser, mobile, or Electron renderer environments.

```javascript
// ❌ NEVER DO THIS - Will throw an error in client environments
const sdk = new OptaveJavaScriptSDK({
    clientSecret: 'secret_key_here', // This will cause an error!
    // ... other options
});

// ✅ SECURE APPROACH - Use tokenProvider instead
const sdk = new OptaveJavaScriptSDK({
    websocketUrl: import.meta.env.VITE_OPTAVE__WEBSOCKET_URL, // Vite example
    tokenProvider: async () => {
        // Fetch token from your secure backend endpoint
        const response = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include' // Include cookies for authentication
        });
        if (!response.ok) throw new Error('Failed to obtain WebSocket token');
        const data = await response.json();
        return data.token;
    }
});

// ✅ COMPLETE BROWSER SETUP EXAMPLE (Vite)
const sdk = new OptaveJavaScriptSDK({
    websocketUrl: import.meta.env.VITE_OPTAVE__WEBSOCKET_URL,
    authTransport: 'subprotocol', // Default - uses Sec-WebSocket-Protocol header
    tokenProvider: async () => {
        const response = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        if (!response.ok) throw new Error('Token request failed');
        const { token } = await response.json();
        return token; // Short-lived, one-time token
    }
});

// Event handlers
sdk.on('open', () => {
    console.log('WebSocket connection established');
    // Now you can send messages
});

sdk.on('error', (error) => {
    console.error('SDK error:', error);
});

// Open connection (automatically uses tokenProvider)
sdk.openConnection();
```

### Authentication Transport Security

The SDK defaults to secure authentication transport using WebSocket subprotocols:

```javascript
// ✅ DEFAULT (Recommended) - Token sent via Sec-WebSocket-Protocol header
const sdk = new OptaveJavaScriptSDK({
    authTransport: 'subprotocol', // This is the default
    // ... other options
});

// ⚠️ DISCOURAGED - Token sent in URL query parameters (will show warning)
const sdk = new OptaveJavaScriptSDK({
    authTransport: 'query', // Avoid this - tokens may leak in logs
    // ... other options
});
```

### Server-Side Token Management

**For backend implementations**, implement these security practices:

1. **Origin Validation**: Always validate the `Origin` header on your token endpoint:

```javascript
// Example Express.js token endpoint
app.post('/auth/oauth2/token', (req, res) => {
    const origin = req.headers.origin;
    const allowedOrigins = ['https://yourdomain.com', 'https://app.yourdomain.com'];

    if (!allowedOrigins.includes(origin)) {
        return res.status(403).json({ error: 'Invalid origin' });
    }

    // Generate short-lived, one-time token
    const token = generateShortLivedToken();
    res.json({ token });
});
```

2. **Short-lived Tokens**: Issue tokens with minimal lifetime (recommended: 5-15 minutes)

3. **One-time Use**: Consider implementing one-time tokens that are invalidated after first use

4. **Secure Headers**: Set appropriate security headers:

```javascript
// Security headers example
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
});
```

### Environment Detection

The SDK automatically detects and protects against unsafe environments:

- **Browser environments** (window object present)
- **Mobile environments** (React Native, Expo)
- **Electron renderer processes**

All these environments will reject client secrets and require tokenProvider implementation.

### Connection Security

```javascript
// ✅ SECURE - Let SDK handle token automatically
sdk.openConnection(); // Uses tokenProvider if no token provided

// ✅ SECURE - Pass token directly if you have one
sdk.openConnection('your-short-lived-token');

// The SDK will automatically:
// - Use secure WebSocket subprotocol authentication
// - Validate token presence when required
// - Handle authentication failures gracefully
```

## Establishing a WebSocket Connection

After obtaining (or otherwise retrieving) a token, open the WebSocket connection:

```javascript
async function connectWebSocket() {
    const token = await optaveClient.authenticate();
    optaveClient.openConnection(token);
}
```

### Recent WebSocket Improvements

The WebSocket implementation has been significantly enhanced for better reliability and performance:

**Enhanced Connection Management**:
- Improved WebSocket event listener handling with proper race condition prevention
- Better async behavior with proper promise rejection handling
- Enhanced timeout handling to prevent cascade test failures

**UMD Build Enhancements**:
- Server UMD builds now support `clientSecret` authentication with 100% test success rates
- Browser authentication detection has been simplified and made more reliable
- Improved WebSocket integration for mixed browser/Node.js environments

**Memory Management**:
- Comprehensive memory leak detection and prevention
- Proper resource cleanup on connection close
- Enhanced garbage collection patterns for long-running applications

**Salesforce Lightning Integration**:
- Dedicated UMD builds optimized for Salesforce Lightning environments
- GlobalThis access diagnostic tests for compatibility validation
- CSP-compliant WebSocket implementations for enterprise security requirements

## Event Handling

The SDK emits several events to handle various states and messages. You can listen to these events to manage your application's behavior accordingly.

### Available Events

- **open**: Emitted when the WebSocket connection is successfully opened.
- **message**: Emitted when a message is received from the server.
- **error**: Emitted when an error occurs.
- **close**: Emitted when the WebSocket connection is closed.

### Listening to Events

```javascript
optaveClient.on('open', () => {
    console.log('WebSocket connection opened.');
});

optaveClient.on('message', (payload) => {
    const message = JSON.parse(payload);
    console.log('Received message:', message);
});

optaveClient.on('error', (error) => {
    console.error('An error occurred:', error);
});

optaveClient.on('close', () => {
    console.log('WebSocket connection closed.');
});
```

## Sending Messages

The SDK provides several methods to send different types of messages through the WebSocket connection. Each method corresponds to a specific action type.

### Available Methods

- **adjust(params)**: Sends an adjust message.
- **elevate(params)**: Sends an elevate message.
- **interaction(params)**: Sends an interaction message (successor to `customerInteraction`).
- **reception(params)**: Sends a reception message.
- **customerInteraction(params)**: (Deprecated) Legacy alias kept for backward compatibility. Use `interaction` instead.
- **summarize(params)**: Sends a summarize message.
- **translate(params)**: Sends a translate message.
- **recommend(params)**: Sends a recommend message.
- **insights(params)**: Sends an insights message.

### Example: Sending a Interaction Message

```javascript
const interactionParams = {
    session: {
        sessionId: "a1b2c3e6-e5f6-7890-1234-56789abcdef0",
        channel: {
            browser: "Safari 17.0",
            deviceInfo: "iOS/18.2, iPhone15,3",
            deviceType: "mobile",
            language: "en-US",
            location: "40.7128,-74.0060", // GPS coordinates
            medium: "chat", // options: "chat", "voice", "email"
            section: "support_page",
        },
        interface: {
            appVersion: "2.1.0",
            category: "crm",
            language: "en-US",
            name: "my_support_app",
            type: "custom_components",
        }
    },
    headers: {
        // Optional client event time; if omitted no timestamp header is sent
        timestamp: "2024-01-15T10:30:00.000Z"
    },
    request: {
        requestId: "a1b2c3d4-e5f6-7890-1234-56789ab2345",
        attributes: {
            variant: "A"
        },
        connections: {
            threadId: "9e8d7c6b-5a49-3827-1605-948372615abc" // REQUIRED
        },
        context: { // generated by optave
            organizationId: "f7e8d9c0-b1a2-3456-7890-123456789abc", // REQUIRED
        },
        scope: {
            conversations: [ // REQUIRED
                {
                    conversationId: "conv-789",
                    participants: [
                        {
                            participantId: "2c4f8a9b-1d3e-5f70-8293-456789012def", //sent by the client - optional
                            role: "user",
                            displayName: "John Doe"
                        },
                        {
                            participantId: "5b8c9d0e-2f4a-6b1c-9d8e-123456789xyz",
                            role: "operator",
                            displayName: "Sarah Smith"
                        }
                    ],
                    messages: [
                        {
                            timestamp: "2024-01-15T10:30:00.000Z",
                            participantId: "2c4f8a9b-1d3e-5f70-8293-456789012def",
                            content: "Hi, can you help me?"
                        },
                        {
                            timestamp: "2024-01-15T10:30:15.000Z",
                            participantId: "5b8c9d0e-2f4a-6b1c-9d8e-123456789xyz",
                            content: "Hello! I'd be happy to assist you today. What can I help you with?"
                        }
                    ]
                }
            ]
        },
        settings: {
            disableBrowsing: false,
            disableSearch: false,
            disableSources: false,
            disableStream: false,
            disableTools: false,
            maxResponseLength: 2000,
            overrideOutputLanguage: "en-US"
        }
    }
};

optaveClient.interaction(interactionParams);
```

## Payload Structure

The SDK manages a default payload structure that encapsulates session information, user details, agent information, requests, and more. When sending a message, you provide a `params` object that is merged with the default payload to form the final payload sent over the WebSocket.

### Default Payload Overview

- **session**: Contains session tracking information including `sessionId`, channel details (browser, deviceInfo, deviceType, etc.), and interface information.
- **request**: Details about the request including `requestId`, context, connections, attributes, scope (with structured conversations and interactions), and settings.


### Merging Strategy

The SDK performs a **selective deep merge** where the user-provided `params` are merged "on top" of the default payload. Arrays in the payload are replaced entirely by the arrays provided in `params`.

### Envelope Headers

Each outbound message is wrapped in an envelope with a `headers` object. The SDK auto-populates the following headers (fields marked optional are only present when supplied):

- `schemaRef` – Format: `optave.message.v<major>` (derived from spec version major). Always present.
- `sdkVersion` – The SDK package version from `package.json`.
- `action` – The validated action string you invoked (e.g. `customerinteraction`).
- `correlationId` – Taken in priority order from: user override (`params.headers.correlationId`), `request.requestId`, or auto-generated (uuid v7).
- `traceId` – Auto-generated (uuid v7) unless overridden via `params.headers.traceId`.
- `idempotencyKey` – Auto-generated (uuid v7) unless overridden via `params.headers.idempotencyKey`.
- `issuedAt` – ISO timestamp when the envelope was built (always present).
- `timestamp` – Optional client event time you provide (not generated automatically). Supply under `params.headers.timestamp` if you want to record the original occurrence time of the underlying event.
- `identifier` – The request type (currently `message`).
- `networkLatencyMs` – Included only if explicitly supplied as a number via `params.headers.networkLatencyMs`.
- `tenantId` – Included only when `tenantId` option is set in the SDK constructor.

Header Override Rules:
1. Provide a top-level `headers` object in the `params` you pass to `send()` or the convenience method (e.g. `interaction({ headers: { timestamp: '...' }, ... })`).
2. Only the keys you supply are considered overrides; others are generated.
3. Supplying `timestamp` prevents accidental fabrication—if you omit it, it is simply absent (not auto-filled).

Correlation & Tracing:
- Use a custom `correlationId` if you need to link multiple outbound requests to an external system ID.
- `traceId` plus `correlationId` enable joining logs across services; normally you do not need to set them manually.
- `idempotencyKey` can be overridden to ensure safe retries on the server side if that semantic is supported.


## Example Usage

Below are examples demonstrating how to initialize the SDK, establish a connection, handle events, and send messages.

### Browser Usage Example

```javascript
// Automatic build selection (recommended)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Or explicit browser build
// import OptaveJavaScriptSDK from '@optave/client-sdk/browser';

const sdk = new OptaveJavaScriptSDK({
    websocketUrl: import.meta.env.VITE_OPTAVE__WEBSOCKET_URL,
    tokenProvider: async () => {
        const r = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include'
        });
        if (!r.ok) throw new Error('ticket failed');
        const { token } = await r.json();
        return token;
    }
});

// Wait for 'open' before sending
sdk.on('open', () => {
    sdk.interaction({ /* your params */ });
});
sdk.on('error', (e) => console.error('SDK error', e));

sdk.openConnection(); // uses tokenProvider automatically
```

### Node.js Server Example

```javascript
// Automatic build selection (recommended)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Or explicit server build
// import OptaveJavaScriptSDK from '@optave/client-sdk/server';

// Or UMD for mixed environments (works with CommonJS require())
// const OptaveJavaScriptSDK = require('@optave/client-sdk/server-umd');

const optaveClient = new OptaveJavaScriptSDK({
    websocketUrl: process.env.OPTAVE__WEBSOCKET_URL,

    // These parameters are only required when using the authenticate() function.
    // In some cases, the authentication token can be obtained manually or through
    // another process, which makes the authenticate() call unnecessary. In this
    // case, only the openConnection function has to be called, passing the existing token value
    authenticationUrl: process.env.OPTAVE__AUTHENTICATION_URL,
    clientId: process.env.OPTAVE__CLIENT_ID,
    clientSecret: process.env.OPTAVE__CLIENT_SECRET,
});

async function run() {
    // Listen for messages from the WebSocket
    optaveClient.on('message', payload => {
        const message = JSON.parse(payload);
        const { actionType, state, action } = message;

        console.log(`Action: ${action} / State: ${state} / Action Type: ${actionType}`);
    });

    // Handle errors
    optaveClient.on('error', error => {
        if (typeof error === 'string') {
            console.error(error);
        } else {
            console.error('Error:', error);
        }
    });

    // After the connection is opened, send an interaction message
    optaveClient.once('open', () => {
        optaveClient.interaction({
            session: {
                sessionId: "a1b2c3e6-e5f6-7890-1234-56789abcdef0",
                channel: {
                    browser: "Safari 17.0",
                    deviceInfo: "iOS/18.2, iPhone15,3",
                    deviceType: "mobile",
                    language: "en-US",
                    location: "40.7128,-74.0060", // GPS coordinates
                    medium: "chat", // options: "chat", "voice", "email"
                    section: "support_page",
                },
                interface: {
                    appVersion: "2.1.0",
                    category: "crm",
                    language: "en-US",
                    name: "my_support_app",
                    type: "custom_components",
                }
            },
            request: {
                requestId: "a1b2c3d4-e5f6-7890-1234-56789ab2345",
                attributes: {
                    variant: "A"
                },
                connections: {
                    threadId: "9e8d7c6b-5a49-3827-1605-948372615abc" // REQUIRED
                },
                context: { // generated by optave
                    organizationId: "f7e8d9c0-b1a2-3456-7890-123456789abc", // REQUIRED
                },
                scope: {
                    conversations: [ // REQUIRED
                        {
                            conversationId: "conv-789",
                            participants: [
                                {
                                    participantId: "2c4f8a9b-1d3e-5f70-8293-456789012def", //sent by the client - optional
                                    role: "user",
                                    displayName: "John Doe"
                                },
                                {
                                    participantId: "5b8c9d0e-2f4a-6b1c-9d8e-123456789xyz",
                                    role: "operator",
                                    displayName: "Sarah Smith"
                                }
                            ],
                            messages: [
                                {
                                    timestamp: "2024-01-15T10:30:00.000Z",
                                    participantId: "2c4f8a9b-1d3e-5f70-8293-456789012def",
                                    content: "Hi, can you help me?"
                                },
                                {
                                    timestamp: "2024-01-15T10:30:15.000Z",
                                    participantId: "5b8c9d0e-2f4a-6b1c-9d8e-123456789xyz",
                                    content: "Hello! I'd be happy to assist you today. What can I help you with?"
                                }
                            ]
                        }
                    ],
                    interactions: [
                        {
                            content: "Support ticket T12345 has been created for user John Doe",
                            id: "1",
                            name: "ticket_created",
                            role: "System",
                            timestamp: "2024-01-15T10:29:45.000Z",
                        }
                    ]
                },
                settings: {
                    disableBrowsing: false,
                    disableSearch: false,
                    disableSources: false,
                    disableStream: false,
                    disableTools: false,
                    maxResponseLength: 2000,
                    overrideOutputLanguage: "en-US"
                }
            }
        });
    });

    // Authenticate and open the WebSocket connection
    try {
        const token = await optaveClient.authenticate();
        optaveClient.openConnection(token);
    } catch (error) {
        console.error('Failed to authenticate and connect:', error);
    }
}

run();
```

## API Reference

### `OptaveJavaScriptSDK(options)`

Creates a new instance of the OptaveJavaScriptSDK.

- **Parameters**:
  - `options` *(Object)*: Configuration options.
    - `websocketUrl` *(string)*: The WebSocket URL.
    - `authenticationUrl` *(string, optional)*: The authentication URL.
    - `clientId` *(string, optional)*: The client ID for authentication.
    - `clientSecret` *(string, optional)*: The client secret for authentication.

      ⚠️ **SECURITY WARNING**: Never set clientSecret in browser/mobile/Electron renderers. Client secrets must only be used in secure server-side environments.

### `authenticate()`

Authenticates the client using the provided credentials and retrieves an access token.

- **Returns**: *(Promise<string>)* The access token.

### `openConnection(bearerToken)`

Establishes a WebSocket connection using the provided bearer token.

- **Parameters**:
  - `bearerToken` *(string)*: The authentication token.

### `closeConnection()`

Closes the active WebSocket connection.

### `send(requestType, action, params)`

Sends a message through the WebSocket connection.

- **Parameters**:
  - `requestType` *(string)*: The type of the request.
  - `action` *(string)*: The specific action to perform.
  - `params` *(Object)*: The parameters for the request.

### Predefined Methods

These methods are shortcuts for sending specific types of messages.

- **adjust(params)**: Sends an `adjust` message.
- **elevate(params)**: Sends an `elevate` message.
- **interaction(params)**: Sends an `interaction` message.
- **reception(params)**: Sends a `reception` message.
- **customerInteraction(params)**: (Deprecated) Legacy alias for `interaction`.
- **summarize(params)**: Sends a `summarize` message.
- **translate(params)**: Sends a `translate` message.
- **recommend(params)**: Sends a `recommend` message.
- **insights(params)**: Sends an `insights` message.

### EventEmitter Methods

Since `OptaveJavaScriptSDK` extends `EventEmitter`, you can use all standard `EventEmitter` methods such as `on`, `once`, `emit`, etc.

### Static Methods and Constants

The SDK provides several static methods and constants for accessing metadata and configuration:

```javascript
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Version information
const sdkVersion = OptaveJavaScriptSDK.getSdkVersion(); // e.g., "3.2.1"
const specVersion = OptaveJavaScriptSDK.getSpecVersion(); // e.g., "3.2.1"
const schemaRef = OptaveJavaScriptSDK.getSchemaRef(); // e.g., "optave.message.v3"

// Constants
const constants = OptaveJavaScriptSDK.CONSTANTS; // SDK configuration constants
const legacyEvents = OptaveJavaScriptSDK.LegacyEvents; // Legacy event names
const inboundEvents = OptaveJavaScriptSDK.InboundEvents; // New event names

// Usage example
sdk.on(OptaveJavaScriptSDK.LegacyEvents.MESSAGE, (data) => {
  console.log('Legacy message event:', data);
});

sdk.on(OptaveJavaScriptSDK.InboundEvents.SUPERPOWER_RESPONSE, (data) => {
  console.log('New superpower response:', data);
});
```

## Error Handling

The SDK includes robust error handling to ensure that issues are communicated effectively.

### Emitting Errors

Errors are emitted via the `error` event. You can listen to this event to handle errors gracefully.

```javascript
optaveClient.on('error', (error) => {
    console.error('An error occurred:', error);
});
```

### Common Error Scenarios

- **Missing Configuration**: Errors will be emitted if required configuration options like `websocketUrl` or `authenticationUrl` are missing.
- **Authentication Failure**: If authentication fails, an error with the corresponding message will be emitted.
- **WebSocket Issues**: Errors related to WebSocket connections, such as connection failures or unexpected closures, will be emitted.

### Error Object Structure

When an error is emitted, it follows the following structure:

```javascript
{
    category: 'WEBSOCKET', // Error category (available types: AUTHENTICATION, ORCHESTRATOR, VALIDATION, WEBSOCKET)
    code: 'INVALID_WEBSOCKET_URL', // Error code that identifies which error just happened
    message: 'Empty or invalid Websocket URL', // Error message explaining the problem
    details: null // Error details which may or not bring additional information
    suggestions: [] // List of suggestions on how to fix the error
}
```

---

<a id="français"></a>

# Documentation du SDK Client Optave

Bienvenue dans la documentation du SDK Client Optave. Ce guide fournit un apercu du SDK, des instructions pour sa mise en place, et des exemples pour vous aider a l'integrer facilement dans vos projets JavaScript.

## Table des matieres

1. [Introduction](#introduction-fr)
2. [Installation](#installation-fr)
3. [Systeme de build et imports](#build-system--imports-fr)
4. [Configuration](#configuration-fr)
5. [Authentification](#authentication-fr)
6. [Bonnes pratiques de securite](#security-best-practices-fr)
7. [Etablir une connexion WebSocket](#establishing-a-websocket-connection-fr)
8. [Gestion des evenements](#event-handling-fr)
9. [Envoi de messages](#sending-messages-fr)
10. [Structure du payload](#payload-structure-fr)
11. [Exemples d'utilisation](#example-usage-fr)
12. [Reference de l'API](#api-reference-fr)
13. [Gestion des erreurs](#error-handling-fr)

<a id="introduction-fr"></a>

## Introduction

Le **SDK Client Optave** est une bibliotheque JavaScript concue pour faciliter la communication fluide entre votre application et les services backend Optave via WebSockets et API RESTful. Il fournit une maniere structuree de s'authentifier, gerer les sessions, traiter les interactions utilisateur et envoyer differents types de messages avec facilite.

Fonctionnalites cles :

- **Architecture evenementielle** : Utilisation de l'`EventEmitter` de Node.js pour gerer les evenements asynchrones.
- **Support d'authentification** : Authentification securisee a l'aide des identifiants client.
- **Gestion des WebSockets** : Etablissement et gestion faciles des connexions WebSocket.
- **Payloads structures** : Fusion automatique des donnees fournies par l'utilisateur avec les structures de payload par defaut.
- **Methodes extensibles** : Methodes predefinies pour les actions courantes comme l'ajustement des parametres, l'escalade de problemes, le resume des interactions, et plus encore.

<a id="installation-fr"></a>

## Installation

Pour installer le SDK Client Optave, utilisez npm ou yarn :

```bash
npm install @optave/client-sdk
```

ou

```bash
yarn add @optave/client-sdk
```

### Dependances de performance optionnelles

Pour ameliorer les performances WebSocket dans les environnements serveur Node.js, vous pouvez installer les dependances natives optionnelles suivantes :

```bash
npm install --save-optional bufferutil utf-8-validate
```

Ces dependances optionnelles offrent des ameliorations de performance significatives :

- **bufferutil** : Permet un masquage et demasquage plus rapide des trames WebSocket grace a des implementations natives en C++
- **utf-8-validate** : Fournit une validation UTF-8 efficace des messages WebSocket comme l'exige la specification RFC

**Avantages :**
- Traitement des trames WebSocket jusqu'a 2 fois plus rapide
- Utilisation CPU reduite pour les applications a haut debit
- Repli automatique vers les implementations JavaScript si non disponible

**Remarque :** Ces dependances ne sont utiles que dans les environnements serveur Node.js et ne sont pas necessaires pour les applications navigateur. Le SDK fonctionne parfaitement sans elles - elles fournissent simplement des optimisations de performance lorsqu'elles sont disponibles.

<a id="build-system--imports-fr"></a>

## Systeme de build et imports

Le SDK Client Optave fournit plusieurs cibles de build optimisees pour differents environnements. Le package selectionne automatiquement le build approprie en fonction de votre environnement et de votre methode d'import.

### Builds disponibles

Le SDK propose quatre builds optimises, chacun adapte a des environnements de deploiement et des exigences de securite specifiques :

| Build | Format de module | Autorise clientSecret | Validation AJV | Compatible CSP | Environnements cibles | Taille (non compresse) | Taille (Gzip) |
|-------|-----------------|----------------------|----------------|----------------|----------------------|----------------------|----------------|
| **Browser ESM** | ES Module | ❌ Non | ❌ Externe uniquement | ✅ Oui | Navigateurs modernes, Vite, Webpack 5+, applications empaquetees | ~47 Ko | ~14 Ko |
| **Browser UMD** | UMD | ❌ Non | ❌ Externe uniquement | ✅ Oui | Salesforce Lightning, CDN, navigateurs anciens, environnements CSP | ~50 Ko | ~14 Ko |
| **Server ESM** | ES Module | ✅ Oui | ✅ AJV complet | ❌ Non | Serveurs Node.js, microservices, API backend | ~164 Ko | ~25 Ko |
| **Server UMD** | UMD | ✅ Oui | ❌ Compatible CSP uniquement | ✅ Oui | Backend Salesforce, environnements navigateur mixtes, outillage interne | ~55 Ko | ~16 Ko |

### Guide de selection du build

**🔒 Securite et conformite CSP**
- Les **builds navigateur** sont compatibles CSP et excluent les secrets client pour la securite
- Les **builds serveur** autorisent les secrets client et incluent la validation complete pour une utilisation backend
- Tous les builds supportent l'authentification par token via `tokenProvider`

**📦 Impact sur la taille du bundle**
- Les **builds ESM** sont optimises pour les bundlers modernes avec tree-shaking
- Le **Browser ESM** est le plus petit une fois empaquete (dependances externes)
- Les **builds UMD** sont autonomes mais plus volumineux (dependances incluses)

**🚀 Caracteristiques de performance**
- **Browser ESM** : Chargement le plus rapide, tree-shakeable, JavaScript moderne
- **Browser UMD** : Compatible avec tous les environnements, aucun bundler requis
- **Server ESM** : Optimise pour Node.js avec support WebSocket natif
- **Server UMD** : Compatibilite maximale entre les versions de Node.js

**⚙️ Strategie de validation**
- **Builds navigateur** : Utilisent une validation legere compatible CSP (sans AJV)
- **Server ESM** : Inclut la validation complete de schema AJV pour l'integrite des donnees
- **Server UMD** : Utilise une validation compatible CSP (sans AJV) pour la compatibilite Salesforce
- Tous les builds valident les champs requis et la structure de base du payload

### Selection automatique du build

**Import par defaut (recommande) :**
```javascript
import OptaveJavaScriptSDK from '@optave/client-sdk';
// Selectionne automatiquement :
// - browser.mjs dans les environnements navigateur
// - server.mjs dans les environnements Node.js
```

### Selection explicite du build

**Environnements navigateur :**
```javascript
// ES Module (recommande pour les bundlers modernes)
import OptaveJavaScriptSDK from '@optave/client-sdk/browser';
// ou
import OptaveJavaScriptSDK from '@optave/client-sdk/browser-esm';

// UMD (pour les navigateurs anciens ou l'utilisation via CDN)
import OptaveJavaScriptSDK from '@optave/client-sdk/browser-umd';

```

**Environnements Node.js :**
```javascript
// ES Module (recommande pour Node.js moderne)
import OptaveJavaScriptSDK from '@optave/client-sdk/server';
// ou
import OptaveJavaScriptSDK from '@optave/client-sdk/server-esm';

// UMD (fonctionne avec require() CommonJS pour les environnements mixtes)
const OptaveJavaScriptSDK = require('@optave/client-sdk/server-umd');
```

### Utilisation via CDN (navigateur uniquement)

**CDN ES Module :**
```html
<script type="module">
  import OptaveJavaScriptSDK from 'https://unpkg.com/@optave/client-sdk/dist/browser.mjs';

  const sdk = new OptaveJavaScriptSDK({
    websocketUrl: 'wss://client-identifier.oco.optave.tech',
    // ... configuration
  });
</script>
```

**CDN UMD (variable globale) :**
```html
<script src="https://unpkg.com/@optave/client-sdk/dist/browser.umd.js"></script>
<script>
  // OptaveJavaScriptSDK est maintenant disponible globalement
  const sdk = new OptaveJavaScriptSDK({
    websocketUrl: 'wss://client-identifier.oco.optave.tech',
    // ... configuration
  });
</script>
```


### Exemples d'import specifiques aux frameworks

**Vite (Vue/React/Vanilla) :**
```javascript
// Selection automatique (recommande)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Build navigateur explicite
import OptaveJavaScriptSDK from '@optave/client-sdk/browser';
```

**Webpack (Create React App, Next.js) :**
```javascript
// La selection automatique fonctionne avec Webpack 5+
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Pour les anciennes versions de Webpack, utilisez les imports explicites
import OptaveJavaScriptSDK from '@optave/client-sdk/browser';
```

**Node.js (Express, Fastify, etc.) :**
```javascript
// ES Modules (package.json a "type": "module")
import OptaveJavaScriptSDK from '@optave/client-sdk';

// UMD (fonctionne avec require() CommonJS)
const OptaveJavaScriptSDK = require('@optave/client-sdk/server-umd');
```

**TypeScript :**
```typescript
// Support complet de TypeScript inclus
import OptaveJavaScriptSDK from '@optave/client-sdk';

const sdk = new OptaveJavaScriptSDK({
  websocketUrl: process.env.OPTAVE__WEBSOCKET_URL!,
  // TypeScript fournira l'intellisense complet et la verification de types
});
```

### Notes d'optimisation du build

- Les **builds navigateur** excluent les dependances specifiques a Node.js (comme le package `ws`)
- Les **builds serveur** incluent l'implementation WebSocket et les optimisations Node.js
- Les **builds ESM** sont plus petits et plus rapides a charger
- Les **builds UMD** offrent une compatibilite plus large mais sont plus volumineux
- Tous les builds incluent les definitions TypeScript completes
- **Conformite CSP** : Les builds navigateur sont optimises pour les environnements avec une politique de securite de contenu stricte, excluant AJV et utilisant des implementations specifiques a la plateforme qui ne necessitent pas les permissions `unsafe-eval`. Cela permet la compatibilite avec des environnements comme Salesforce Lightning, les applications d'entreprise et d'autres plateformes restreintes par CSP.

### Gouvernance du build et assurance qualite

Le SDK implemente un systeme complet de gouvernance du build garantissant la qualite et la compatibilite dans tous les environnements :

#### Surveillance de la taille des bundles

```bash
# Verifier les tailles actuelles des bundles par rapport aux limites budgetaires
npm run size

# Generer un rapport detaille des tailles avec comparaison des builds
npm run size:report

# Analyser la composition du bundle (visualisation interactive)
npm run analyze

# Creer une base de reference pour le suivi des tailles et la detection de regression
npm run size:baseline
```

**Budgets de taille actuels :**
- Browser UMD : limite de 250 Ko (actuel : ~50 Ko) ✅
- Server UMD : limite de 180 Ko (actuel : ~55 Ko) ✅
- Browser ESM : limite de 80 Ko (actuel : ~47 Ko) ✅
- Server ESM : limite de 200 Ko (actuel : ~164 Ko) ✅

#### Strategie de test multi-builds

Le SDK utilise des tests multi-builds complets pour garantir la fiabilite dans tous les environnements :

```bash
# Tester toutes les variantes de build avec une validation complete
npm run test:all-builds

# Tester des cibles de build specifiques
npm run test:server          # Build Server ESM (Node.js avec AJV complet)
npm run test:browser         # Build Browser ESM (bundlers modernes)
npm run test:umd-server      # Build Server UMD (environnements mixtes)
npm run test:umd-browser     # Build Browser UMD (ancien/CDN)
npm run test:umd-salesforce  # Compatibilite Salesforce Lightning

# Validation de la qualite du build
npm run test:build-matrix    # Tests matriciels sur tous les builds
npm run test:csp-compliance  # Validation de la conformite CSP
npm run test:memory          # Utilisation memoire et detection de fuites
```

#### Fonctionnalites du systeme de build

**Environnement de build unifie :**
- Variable d'environnement standardisee `FULL=1` pour les builds de debogage non minifies
- Source maps externes pour la conformite CSP (`generate-source-maps.js`)
- Validation complete du build et tests des artefacts

**Assurance qualite :**
- Les tests matriciels du build assurent la coherence entre toutes les variantes
- Validation de la conformite CSP pour les environnements d'entreprise
- Detection des fuites memoire et surveillance des performances
- Prevention de la regression de la taille des bundles avec des budgets automatises

**Conseils d'optimisation de la taille :**
- Utilisez **Browser ESM** pour les bundlers modernes afin de minimiser la taille finale du bundle
- **Browser UMD** est autonome mais plus volumineux en raison des polyfills inclus
- Les **builds serveur** incluent la validation AJV qui ajoute environ 40 Ko mais fournit une validation robuste des donnees
- Tous les builds sont optimises pour leurs environnements cibles et leurs cas d'utilisation

Choisissez le build qui correspond le mieux a votre environnement et aux capacites de votre bundler.

<a id="configuration-fr"></a>

## Configuration

Avant d'utiliser le SDK, vous devez le configurer avec les parametres necessaires. Les principales options de configuration incluent :

- **websocketUrl** : L'URL pour la connexion WebSocket.
- **authenticationUrl** : (Optionnel) L'URL pour l'authentification, si vous avez l'intention d'utiliser la methode `authenticate`.
- **clientId** : (Optionnel) Votre identifiant client pour l'authentification, si vous avez l'intention d'utiliser la methode `authenticate`.
- **clientSecret** : (Optionnel) Votre secret client pour l'authentification, si vous avez l'intention d'utiliser la methode `authenticate`.

  ⚠️ **AVERTISSEMENT DE SECURITE** : Ne definissez jamais clientSecret dans les navigateurs, applications mobiles ou renderers Electron. Les secrets client ne doivent etre utilises que dans des environnements serveur securises pour eviter toute exposition aux utilisateurs finaux.

### Exemple de configuration

```javascript
// Selection automatique du build (recommande)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Ou build serveur explicite pour Node.js
// import OptaveJavaScriptSDK from '@optave/client-sdk/server';

// Ou UMD pour les environnements mixtes (fonctionne avec require() CommonJS)
// const OptaveJavaScriptSDK = require('@optave/client-sdk/server-umd');

const optaveClient = new OptaveJavaScriptSDK({
    websocketUrl: process.env.OPTAVE__WEBSOCKET_URL,
    authenticationUrl: process.env.OPTAVE__AUTHENTICATION_URL,
    clientId: process.env.OPTAVE__CLIENT_ID,
    clientSecret: process.env.OPTAVE__CLIENT_SECRET,
});
```

### Configuration pour l'environnement navigateur

Lorsque vous utilisez le SDK dans des applications navigateur, vous devrez le configurer differemment selon votre outil de build. Voici des exemples pour les frameworks frontend populaires :

#### Vite (Vue, React, Vanilla)

```javascript
// Selection automatique (recommande)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Ou build navigateur explicite
// import OptaveJavaScriptSDK from '@optave/client-sdk/browser';

const sdk = new OptaveJavaScriptSDK({
    websocketUrl: import.meta.env.VITE_OPTAVE__WEBSOCKET_URL,
    authTransport: 'subprotocol', // Par defaut - recommande pour la securite
    tokenProvider: async () => {
        const response = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include' // Inclure les cookies pour l'authentification
        });
        if (!response.ok) throw new Error('Failed to obtain WebSocket token');
        const data = await response.json();
        return data.token;
    }
});
```

**Variables d'environnement (.env) :**
```bash
VITE_OPTAVE__WEBSOCKET_URL=wss://client-identifier.oco.optave.tech
```

#### Create React App

```javascript
// Selection automatique (recommande)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Ou build navigateur explicite pour les anciennes versions de Webpack
// import OptaveJavaScriptSDK from '@optave/client-sdk/browser';

const sdk = new OptaveJavaScriptSDK({
    websocketUrl: process.env.REACT_APP_OPTAVE__WEBSOCKET_URL,
    tokenProvider: async () => {
        const response = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include'
        });
        if (!response.ok) throw new Error('Failed to obtain WebSocket token');
        const data = await response.json();
        return data.token;
    }
});
```

**Variables d'environnement (.env) :**
```bash
REACT_APP_OPTAVE__WEBSOCKET_URL=wss://client-identifier.oco.optave.tech
```

#### Next.js

```javascript
// Selection automatique (recommande)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Ou build navigateur explicite
// import OptaveJavaScriptSDK from '@optave/client-sdk/browser';

const sdk = new OptaveJavaScriptSDK({
    websocketUrl: process.env.NEXT_PUBLIC_OPTAVE__WEBSOCKET_URL,
    tokenProvider: async () => {
        const response = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include'
        });
        if (!response.ok) throw new Error('Failed to obtain WebSocket token');
        const data = await response.json();
        return data.token;
    }
});
```

**Variables d'environnement (.env.local) :**
```bash
NEXT_PUBLIC_OPTAVE__WEBSOCKET_URL=wss://client-identifier.oco.optave.tech
```

#### Navigateur generique (sans outils de build)

```javascript
// Pour les navigateurs modernes supportant les modules ES
import OptaveJavaScriptSDK from '@optave/client-sdk/browser';

// Ou pour le support des navigateurs anciens
// Utilisez l'exemple CDN UMD montre dans la section "Systeme de build et imports"

const sdk = new OptaveJavaScriptSDK({
    websocketUrl: 'wss://client-identifier.oco.optave.tech', // Configuration directe
    tokenProvider: async () => {
        const response = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include'
        });
        if (!response.ok) throw new Error('Failed to obtain WebSocket token');
        const data = await response.json();
        return data.token;
    }
});
```

⚠️ **Important** : Les applications navigateur ne doivent jamais utiliser `clientSecret`. Utilisez toujours `tokenProvider` pour obtenir des tokens a duree de vie courte depuis votre backend securise.

## Integration avec les outils de build

Le SDK fonctionne de maniere transparente avec les outils de build frontend populaires. Chacun a sa propre convention pour exposer les variables d'environnement au code cote client :

| Outil de build | Prefixe de variable d'environnement | Exemple |
|----------------|-------------------------------------|---------|
| **Vite** | `VITE_` | `import.meta.env.VITE_OPTAVE__WEBSOCKET_URL` |
| **Create React App** | `REACT_APP_` | `process.env.REACT_APP_OPTAVE__WEBSOCKET_URL` |
| **Next.js** | `NEXT_PUBLIC_` | `process.env.NEXT_PUBLIC_OPTAVE__WEBSOCKET_URL` |
| **Nuxt** | `NUXT_PUBLIC_` | `process.env.NUXT_PUBLIC_OPTAVE__WEBSOCKET_URL` |

**Note de securite** : Seules les variables avec ces prefixes sont exposees au navigateur. Cela empeche la fuite accidentelle de secrets cote serveur vers le code cote client.

## Conformite a la politique de securite du contenu (CSP)

Le SDK Client Optave est concu pour fonctionner dans des environnements avec une politique de securite du contenu stricte sans necessiter les permissions `unsafe-eval`. Cela le rend compatible avec les applications d'entreprise, Salesforce Lightning et d'autres plateformes soucieuses de la securite.

### Implementation compatible CSP

**Les builds compatibles Salesforce (Browser ESM et les deux builds UMD) automatiquement :**
- Excluent AJV et les autres bibliotheques necessitant `eval()` ou `new Function()`
- Utilisent des implementations de validation specifiques a la plateforme compatibles CSP
- Generent des source maps externes au lieu de modules bases sur eval en ligne
- Evitent toute generation de code a l'execution

### En-tetes CSP compatibles

Le SDK fonctionne avec des politiques CSP strictes telles que :

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'
```

### Compatibilite Salesforce Lightning

Specifiquement teste et optimise pour les environnements Salesforce Lightning :

```javascript
// Fonctionne dans les Lightning Web Components (LWC)
import OptaveJavaScriptSDK from '@optave/client-sdk/browser';

const sdk = new OptaveJavaScriptSDK({
    websocketUrl: 'wss://client-identifier.oco.optave.tech',
    tokenProvider: async () => {
        // Recuperer depuis votre backend Lightning
        const response = await fetch('/services/data/v58.0/optave/token', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${sessionId}` }
        });
        return (await response.json()).token;
    }
});
```

**Considerations importantes :**

- **Conditions de course** : Si le code de l'application s'execute avant le chargement du script, `globalThis.Optave` est undefined.

### Configuration pour les environnements d'entreprise

Pour les applications d'entreprise avec des politiques de securite strictes :

1. **Utilisez les builds navigateur explicites** pour garantir la compatibilite CSP
2. **Configurez des fournisseurs de tokens externes** au lieu des identifiants client
3. **Testez les en-tetes CSP** pendant le developpement pour detecter les violations tot

<a id="authentication-fr"></a>

## Authentification

Si votre configuration necessite une authentification, le SDK fournit une methode `authenticate` pour obtenir un token d'acces a l'aide des identifiants client.

### Utilisation

```javascript
async function authenticateClient() {
    try {
        const token = await optaveClient.authenticate();
        console.log('Authentication successful. Token:', token);
    } catch (error) {
        console.error('Authentication failed:', error);
    }
}
```

**Remarque** : Assurez-vous que `authenticationUrl`, `clientId` et `clientSecret` sont correctement definis dans la configuration lors de l'utilisation de `authenticate()`. Si vous disposez deja d'un token obtenu de maniere externe, vous pouvez ignorer `authenticate()` et appeler `openConnection(token)` directement.

### Ameliorations recentes de l'authentification

Le SDK a ete ameliore avec plusieurs perfectionnements pour une meilleure fiabilite et securite :

**Gestion automatique du suffixe /token** : Le SDK ajoute desormais automatiquement `/token` aux URL d'authentification pour une configuration conviviale. Vous pouvez fournir soit `https://api.optave.com/auth` soit `https://api.optave.com/auth/token` - les deux fonctionnent de maniere transparente.

**Authentification WebSocket amelioree** :
- Amelioration de l'authentification par parametre de requete avec une meilleure gestion des erreurs
- Detection automatique des environnements navigateur vs serveur pour une gestion securisee des identifiants
- Amelioration de la gestion des delais d'attente pour les connexions WebSocket afin de prevenir les defaillances en cascade

**Gestion robuste des erreurs** : Messages d'erreur ameliores avec un contexte detaille et des conseils de depannage, rendant le debogage des problemes d'authentification considerablement plus facile.

<a id="security-best-practices-fr"></a>

## Bonnes pratiques de securite

Le SDK Optave implemente plusieurs mesures de securite par defaut pour proteger vos applications et vos utilisateurs :

### Protection du secret client

⚠️ **CRITIQUE** : N'incluez jamais de secrets client dans le code cote client. Le SDK lancera automatiquement une erreur si un `clientSecret` est detecte dans des environnements navigateur, mobile ou renderer Electron.

```javascript
// ❌ NE FAITES JAMAIS CELA - Lancera une erreur dans les environnements client
const sdk = new OptaveJavaScriptSDK({
    clientSecret: 'secret_key_here', // Cela provoquera une erreur !
    // ... autres options
});

// ✅ APPROCHE SECURISEE - Utilisez tokenProvider a la place
const sdk = new OptaveJavaScriptSDK({
    websocketUrl: import.meta.env.VITE_OPTAVE__WEBSOCKET_URL, // Exemple Vite
    tokenProvider: async () => {
        // Recuperer le token depuis votre endpoint backend securise
        const response = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include' // Inclure les cookies pour l'authentification
        });
        if (!response.ok) throw new Error('Failed to obtain WebSocket token');
        const data = await response.json();
        return data.token;
    }
});

// ✅ EXEMPLE COMPLET DE CONFIGURATION NAVIGATEUR (Vite)
const sdk = new OptaveJavaScriptSDK({
    websocketUrl: import.meta.env.VITE_OPTAVE__WEBSOCKET_URL,
    authTransport: 'subprotocol', // Par defaut - utilise l'en-tete Sec-WebSocket-Protocol
    tokenProvider: async () => {
        const response = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        if (!response.ok) throw new Error('Token request failed');
        const { token } = await response.json();
        return token; // Token a duree de vie courte, usage unique
    }
});

// Gestionnaires d'evenements
sdk.on('open', () => {
    console.log('WebSocket connection established');
    // Vous pouvez maintenant envoyer des messages
});

sdk.on('error', (error) => {
    console.error('SDK error:', error);
});

// Ouvrir la connexion (utilise automatiquement tokenProvider)
sdk.openConnection();
```

### Securite du transport d'authentification

Le SDK utilise par defaut un transport d'authentification securise via les sous-protocoles WebSocket :

```javascript
// ✅ PAR DEFAUT (Recommande) - Token envoye via l'en-tete Sec-WebSocket-Protocol
const sdk = new OptaveJavaScriptSDK({
    authTransport: 'subprotocol', // C'est la valeur par defaut
    // ... autres options
});

// ⚠️ DECONSEILLE - Token envoye dans les parametres de requete URL (affichera un avertissement)
const sdk = new OptaveJavaScriptSDK({
    authTransport: 'query', // Evitez ceci - les tokens peuvent fuiter dans les logs
    // ... autres options
});
```

### Gestion des tokens cote serveur

**Pour les implementations backend**, implementez ces pratiques de securite :

1. **Validation de l'origine** : Validez toujours l'en-tete `Origin` sur votre endpoint de token :

```javascript
// Exemple d'endpoint de token Express.js
app.post('/auth/oauth2/token', (req, res) => {
    const origin = req.headers.origin;
    const allowedOrigins = ['https://yourdomain.com', 'https://app.yourdomain.com'];

    if (!allowedOrigins.includes(origin)) {
        return res.status(403).json({ error: 'Invalid origin' });
    }

    // Generer un token a duree de vie courte, usage unique
    const token = generateShortLivedToken();
    res.json({ token });
});
```

2. **Tokens a duree de vie courte** : Emettez des tokens avec une duree de vie minimale (recommande : 5-15 minutes)

3. **Usage unique** : Envisagez d'implementer des tokens a usage unique qui sont invalides apres la premiere utilisation

4. **En-tetes securises** : Definissez les en-tetes de securite appropries :

```javascript
// Exemple d'en-tetes de securite
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
});
```

### Detection de l'environnement

Le SDK detecte et protege automatiquement contre les environnements non securises :

- **Environnements navigateur** (objet window present)
- **Environnements mobiles** (React Native, Expo)
- **Processus renderer Electron**

Tous ces environnements rejetteront les secrets client et necessiteront l'implementation de tokenProvider.

### Securite de la connexion

```javascript
// ✅ SECURISE - Laissez le SDK gerer le token automatiquement
sdk.openConnection(); // Utilise tokenProvider si aucun token n'est fourni

// ✅ SECURISE - Passez le token directement si vous en avez un
sdk.openConnection('your-short-lived-token');

// Le SDK va automatiquement :
// - Utiliser l'authentification securisee par sous-protocole WebSocket
// - Valider la presence du token lorsque requis
// - Gerer les echecs d'authentification de maniere elegante
```

<a id="establishing-a-websocket-connection-fr"></a>

## Etablir une connexion WebSocket

Apres avoir obtenu (ou recupere autrement) un token, ouvrez la connexion WebSocket :

```javascript
async function connectWebSocket() {
    const token = await optaveClient.authenticate();
    optaveClient.openConnection(token);
}
```

### Ameliorations recentes des WebSockets

L'implementation WebSocket a ete considerablement amelioree pour une meilleure fiabilite et performance :

**Gestion amelioree des connexions** :
- Amelioration de la gestion des ecouteurs d'evenements WebSocket avec prevention des conditions de course
- Meilleur comportement asynchrone avec gestion appropriee du rejet des promesses
- Amelioration de la gestion des delais d'attente pour prevenir les defaillances de test en cascade

**Ameliorations du build UMD** :
- Les builds Server UMD supportent desormais l'authentification par `clientSecret` avec un taux de reussite des tests de 100%
- La detection de l'authentification navigateur a ete simplifiee et rendue plus fiable
- Amelioration de l'integration WebSocket pour les environnements mixtes navigateur/Node.js

**Gestion de la memoire** :
- Detection et prevention completes des fuites memoire
- Nettoyage correct des ressources a la fermeture de la connexion
- Amelioration des modeles de collecte des dechets pour les applications de longue duree

**Integration Salesforce Lightning** :
- Builds UMD dedies optimises pour les environnements Salesforce Lightning
- Tests de diagnostic d'acces GlobalThis pour la validation de la compatibilite
- Implementations WebSocket conformes CSP pour les exigences de securite d'entreprise

<a id="event-handling-fr"></a>

## Gestion des evenements

Le SDK emet plusieurs evenements pour gerer differents etats et messages. Vous pouvez ecouter ces evenements pour gerer le comportement de votre application en consequence.

### Evenements disponibles

- **open** : Emis lorsque la connexion WebSocket est ouverte avec succes.
- **message** : Emis lorsqu'un message est recu du serveur.
- **error** : Emis lorsqu'une erreur se produit.
- **close** : Emis lorsque la connexion WebSocket est fermee.

### Ecouter les evenements

```javascript
optaveClient.on('open', () => {
    console.log('WebSocket connection opened.');
});

optaveClient.on('message', (payload) => {
    const message = JSON.parse(payload);
    console.log('Received message:', message);
});

optaveClient.on('error', (error) => {
    console.error('An error occurred:', error);
});

optaveClient.on('close', () => {
    console.log('WebSocket connection closed.');
});
```

<a id="sending-messages-fr"></a>

## Envoi de messages

Le SDK fournit plusieurs methodes pour envoyer differents types de messages via la connexion WebSocket. Chaque methode correspond a un type d'action specifique.

### Methodes disponibles

- **adjust(params)** : Envoie un message adjust.
- **elevate(params)** : Envoie un message elevate.
- **interaction(params)** : Envoie un message interaction (successeur de `customerInteraction`).
- **reception(params)** : Envoie un message reception.
- **customerInteraction(params)** : (Obsolete) Alias historique conserve pour la retrocompatibilite. Utilisez `interaction` a la place.
- **summarize(params)** : Envoie un message summarize.
- **translate(params)** : Envoie un message translate.
- **recommend(params)** : Envoie un message recommend.
- **insights(params)** : Envoie un message insights.

### Exemple : Envoi d'un message Interaction

```javascript
const interactionParams = {
    session: {
        sessionId: "a1b2c3e6-e5f6-7890-1234-56789abcdef0",
        channel: {
            browser: "Safari 17.0",
            deviceInfo: "iOS/18.2, iPhone15,3",
            deviceType: "mobile",
            language: "en-US",
            location: "40.7128,-74.0060", // GPS coordinates
            medium: "chat", // options: "chat", "voice", "email"
            section: "support_page",
        },
        interface: {
            appVersion: "2.1.0",
            category: "crm",
            language: "en-US",
            name: "my_support_app",
            type: "custom_components",
        }
    },
    headers: {
        // Optional client event time; if omitted no timestamp header is sent
        timestamp: "2024-01-15T10:30:00.000Z"
    },
    request: {
        requestId: "a1b2c3d4-e5f6-7890-1234-56789ab2345",
        attributes: {
            variant: "A"
        },
        connections: {
            threadId: "9e8d7c6b-5a49-3827-1605-948372615abc" // REQUIRED
        },
        context: { // generated by optave
            organizationId: "f7e8d9c0-b1a2-3456-7890-123456789abc", // REQUIRED
        },
        scope: {
            conversations: [ // REQUIRED
                {
                    conversationId: "conv-789",
                    participants: [
                        {
                            participantId: "2c4f8a9b-1d3e-5f70-8293-456789012def", //sent by the client - optional
                            role: "user",
                            displayName: "John Doe"
                        },
                        {
                            participantId: "5b8c9d0e-2f4a-6b1c-9d8e-123456789xyz",
                            role: "operator",
                            displayName: "Sarah Smith"
                        }
                    ],
                    messages: [
                        {
                            timestamp: "2024-01-15T10:30:00.000Z",
                            participantId: "2c4f8a9b-1d3e-5f70-8293-456789012def",
                            content: "Hi, can you help me?"
                        },
                        {
                            timestamp: "2024-01-15T10:30:15.000Z",
                            participantId: "5b8c9d0e-2f4a-6b1c-9d8e-123456789xyz",
                            content: "Hello! I'd be happy to assist you today. What can I help you with?"
                        }
                    ]
                }
            ]
        },
        settings: {
            disableBrowsing: false,
            disableSearch: false,
            disableSources: false,
            disableStream: false,
            disableTools: false,
            maxResponseLength: 2000,
            overrideOutputLanguage: "en-US"
        }
    }
};

optaveClient.interaction(interactionParams);
```

<a id="payload-structure-fr"></a>

## Structure du payload

Le SDK gere une structure de payload par defaut qui encapsule les informations de session, les details de l'utilisateur, les informations de l'agent, les requetes, et plus encore. Lors de l'envoi d'un message, vous fournissez un objet `params` qui est fusionne avec le payload par defaut pour former le payload final envoye via le WebSocket.

### Apercu du payload par defaut

- **session** : Contient les informations de suivi de session incluant `sessionId`, les details du canal (browser, deviceInfo, deviceType, etc.) et les informations de l'interface.
- **request** : Details de la requete incluant `requestId`, le contexte, les connexions, les attributs, la portee (avec les conversations et interactions structurees) et les parametres.


### Strategie de fusion

Le SDK effectue une **fusion profonde selective** ou les `params` fournis par l'utilisateur sont fusionnes "par-dessus" le payload par defaut. Les tableaux dans le payload sont remplaces entierement par les tableaux fournis dans `params`.

### En-tetes de l'enveloppe

Chaque message sortant est enveloppe dans une enveloppe avec un objet `headers`. Le SDK remplit automatiquement les en-tetes suivants (les champs marques comme optionnels ne sont presents que lorsqu'ils sont fournis) :

- `schemaRef` -- Format : `optave.message.v<major>` (derive de la version majeure de la spec). Toujours present.
- `sdkVersion` -- La version du package SDK depuis `package.json`.
- `action` -- La chaine d'action validee que vous avez invoquee (ex. `customerinteraction`).
- `correlationId` -- Pris par ordre de priorite depuis : le remplacement utilisateur (`params.headers.correlationId`), `request.requestId`, ou genere automatiquement (uuid v7).
- `traceId` -- Genere automatiquement (uuid v7) sauf si remplace via `params.headers.traceId`.
- `idempotencyKey` -- Genere automatiquement (uuid v7) sauf si remplace via `params.headers.idempotencyKey`.
- `issuedAt` -- Horodatage ISO au moment de la construction de l'enveloppe (toujours present).
- `timestamp` -- Horodatage optionnel de l'evenement client que vous fournissez (non genere automatiquement). Fournissez-le sous `params.headers.timestamp` si vous souhaitez enregistrer l'heure d'occurrence originale de l'evenement sous-jacent.
- `identifier` -- Le type de requete (actuellement `message`).
- `networkLatencyMs` -- Inclus uniquement s'il est explicitement fourni en tant que nombre via `params.headers.networkLatencyMs`.
- `tenantId` -- Inclus uniquement lorsque l'option `tenantId` est definie dans le constructeur du SDK.

Regles de remplacement des en-tetes :
1. Fournissez un objet `headers` de premier niveau dans les `params` que vous passez a `send()` ou a la methode de commodite (ex. `interaction({ headers: { timestamp: '...' }, ... })`).
2. Seules les cles que vous fournissez sont considerees comme des remplacements ; les autres sont generees.
3. Fournir `timestamp` empeche la fabrication accidentelle -- si vous l'omettez, il est simplement absent (pas rempli automatiquement).

Correlation et tracage :
- Utilisez un `correlationId` personnalise si vous devez lier plusieurs requetes sortantes a un identifiant de systeme externe.
- `traceId` plus `correlationId` permettent de joindre les logs entre les services ; normalement, vous n'avez pas besoin de les definir manuellement.
- `idempotencyKey` peut etre remplace pour garantir des tentatives sures cote serveur si cette semantique est supportee.


<a id="example-usage-fr"></a>

## Exemples d'utilisation

Voici des exemples montrant comment initialiser le SDK, etablir une connexion, gerer les evenements et envoyer des messages.

### Exemple d'utilisation navigateur

```javascript
// Selection automatique du build (recommande)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Ou build navigateur explicite
// import OptaveJavaScriptSDK from '@optave/client-sdk/browser';

const sdk = new OptaveJavaScriptSDK({
    websocketUrl: import.meta.env.VITE_OPTAVE__WEBSOCKET_URL,
    tokenProvider: async () => {
        const r = await fetch('/api/optave/ws-ticket', {
            method: 'POST',
            credentials: 'include'
        });
        if (!r.ok) throw new Error('ticket failed');
        const { token } = await r.json();
        return token;
    }
});

// Attendre 'open' avant d'envoyer
sdk.on('open', () => {
    sdk.interaction({ /* vos params */ });
});
sdk.on('error', (e) => console.error('SDK error', e));

sdk.openConnection(); // utilise tokenProvider automatiquement
```

### Exemple serveur Node.js

```javascript
// Selection automatique du build (recommande)
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Ou build serveur explicite
// import OptaveJavaScriptSDK from '@optave/client-sdk/server';

// Ou UMD pour les environnements mixtes (fonctionne avec require() CommonJS)
// const OptaveJavaScriptSDK = require('@optave/client-sdk/server-umd');

const optaveClient = new OptaveJavaScriptSDK({
    websocketUrl: process.env.OPTAVE__WEBSOCKET_URL,

    // Ces parametres ne sont requis que lors de l'utilisation de la fonction authenticate().
    // Dans certains cas, le token d'authentification peut etre obtenu manuellement ou par
    // un autre processus, ce qui rend l'appel a authenticate() inutile. Dans ce
    // cas, seule la fonction openConnection doit etre appelee, en passant la valeur du token existant
    authenticationUrl: process.env.OPTAVE__AUTHENTICATION_URL,
    clientId: process.env.OPTAVE__CLIENT_ID,
    clientSecret: process.env.OPTAVE__CLIENT_SECRET,
});

async function run() {
    // Ecouter les messages du WebSocket
    optaveClient.on('message', payload => {
        const message = JSON.parse(payload);
        const { actionType, state, action } = message;

        console.log(`Action: ${action} / State: ${state} / Action Type: ${actionType}`);
    });

    // Gerer les erreurs
    optaveClient.on('error', error => {
        if (typeof error === 'string') {
            console.error(error);
        } else {
            console.error('Error:', error);
        }
    });

    // Apres l'ouverture de la connexion, envoyer un message interaction
    optaveClient.once('open', () => {
        optaveClient.interaction({
            session: {
                sessionId: "a1b2c3e6-e5f6-7890-1234-56789abcdef0",
                channel: {
                    browser: "Safari 17.0",
                    deviceInfo: "iOS/18.2, iPhone15,3",
                    deviceType: "mobile",
                    language: "en-US",
                    location: "40.7128,-74.0060", // GPS coordinates
                    medium: "chat", // options: "chat", "voice", "email"
                    section: "support_page",
                },
                interface: {
                    appVersion: "2.1.0",
                    category: "crm",
                    language: "en-US",
                    name: "my_support_app",
                    type: "custom_components",
                }
            },
            request: {
                requestId: "a1b2c3d4-e5f6-7890-1234-56789ab2345",
                attributes: {
                    variant: "A"
                },
                connections: {
                    threadId: "9e8d7c6b-5a49-3827-1605-948372615abc" // REQUIRED
                },
                context: { // generated by optave
                    organizationId: "f7e8d9c0-b1a2-3456-7890-123456789abc", // REQUIRED
                },
                scope: {
                    conversations: [ // REQUIRED
                        {
                            conversationId: "conv-789",
                            participants: [
                                {
                                    participantId: "2c4f8a9b-1d3e-5f70-8293-456789012def", //sent by the client - optional
                                    role: "user",
                                    displayName: "John Doe"
                                },
                                {
                                    participantId: "5b8c9d0e-2f4a-6b1c-9d8e-123456789xyz",
                                    role: "operator",
                                    displayName: "Sarah Smith"
                                }
                            ],
                            messages: [
                                {
                                    timestamp: "2024-01-15T10:30:00.000Z",
                                    participantId: "2c4f8a9b-1d3e-5f70-8293-456789012def",
                                    content: "Hi, can you help me?"
                                },
                                {
                                    timestamp: "2024-01-15T10:30:15.000Z",
                                    participantId: "5b8c9d0e-2f4a-6b1c-9d8e-123456789xyz",
                                    content: "Hello! I'd be happy to assist you today. What can I help you with?"
                                }
                            ]
                        }
                    ],
                    interactions: [
                        {
                            content: "Support ticket T12345 has been created for user John Doe",
                            id: "1",
                            name: "ticket_created",
                            role: "System",
                            timestamp: "2024-01-15T10:29:45.000Z",
                        }
                    ]
                },
                settings: {
                    disableBrowsing: false,
                    disableSearch: false,
                    disableSources: false,
                    disableStream: false,
                    disableTools: false,
                    maxResponseLength: 2000,
                    overrideOutputLanguage: "en-US"
                }
            }
        });
    });

    // Authentifier et ouvrir la connexion WebSocket
    try {
        const token = await optaveClient.authenticate();
        optaveClient.openConnection(token);
    } catch (error) {
        console.error('Failed to authenticate and connect:', error);
    }
}

run();
```

<a id="api-reference-fr"></a>

## Reference de l'API

### `OptaveJavaScriptSDK(options)`

Cree une nouvelle instance de OptaveJavaScriptSDK.

- **Parametres** :
  - `options` *(Object)* : Options de configuration.
    - `websocketUrl` *(string)* : L'URL WebSocket.
    - `authenticationUrl` *(string, optionnel)* : L'URL d'authentification.
    - `clientId` *(string, optionnel)* : L'identifiant client pour l'authentification.
    - `clientSecret` *(string, optionnel)* : Le secret client pour l'authentification.

      ⚠️ **AVERTISSEMENT DE SECURITE** : Ne definissez jamais clientSecret dans les navigateurs, applications mobiles ou renderers Electron. Les secrets client ne doivent etre utilises que dans des environnements serveur securises.

### `authenticate()`

Authentifie le client a l'aide des identifiants fournis et recupere un token d'acces.

- **Retourne** : *(Promise<string>)* Le token d'acces.

### `openConnection(bearerToken)`

Etablit une connexion WebSocket en utilisant le token bearer fourni.

- **Parametres** :
  - `bearerToken` *(string)* : Le token d'authentification.

### `closeConnection()`

Ferme la connexion WebSocket active.

### `send(requestType, action, params)`

Envoie un message via la connexion WebSocket.

- **Parametres** :
  - `requestType` *(string)* : Le type de la requete.
  - `action` *(string)* : L'action specifique a effectuer.
  - `params` *(Object)* : Les parametres de la requete.

### Methodes predefinies

Ces methodes sont des raccourcis pour envoyer des types de messages specifiques.

- **adjust(params)** : Envoie un message `adjust`.
- **elevate(params)** : Envoie un message `elevate`.
- **interaction(params)** : Envoie un message `interaction`.
- **reception(params)** : Envoie un message `reception`.
- **customerInteraction(params)** : (Obsolete) Alias historique pour `interaction`.
- **summarize(params)** : Envoie un message `summarize`.
- **translate(params)** : Envoie un message `translate`.
- **recommend(params)** : Envoie un message `recommend`.
- **insights(params)** : Envoie un message `insights`.

### Methodes EventEmitter

Puisque `OptaveJavaScriptSDK` etend `EventEmitter`, vous pouvez utiliser toutes les methodes standard d'`EventEmitter` telles que `on`, `once`, `emit`, etc.

### Methodes statiques et constantes

Le SDK fournit plusieurs methodes statiques et constantes pour acceder aux metadonnees et a la configuration :

```javascript
import OptaveJavaScriptSDK from '@optave/client-sdk';

// Informations de version
const sdkVersion = OptaveJavaScriptSDK.getSdkVersion(); // ex. "3.2.1"
const specVersion = OptaveJavaScriptSDK.getSpecVersion(); // ex. "3.2.1"
const schemaRef = OptaveJavaScriptSDK.getSchemaRef(); // ex. "optave.message.v3"

// Constantes
const constants = OptaveJavaScriptSDK.CONSTANTS; // Constantes de configuration du SDK
const legacyEvents = OptaveJavaScriptSDK.LegacyEvents; // Noms d'evenements historiques
const inboundEvents = OptaveJavaScriptSDK.InboundEvents; // Nouveaux noms d'evenements

// Exemple d'utilisation
sdk.on(OptaveJavaScriptSDK.LegacyEvents.MESSAGE, (data) => {
  console.log('Legacy message event:', data);
});

sdk.on(OptaveJavaScriptSDK.InboundEvents.SUPERPOWER_RESPONSE, (data) => {
  console.log('New superpower response:', data);
});
```

<a id="error-handling-fr"></a>

## Gestion des erreurs

Le SDK inclut une gestion robuste des erreurs pour s'assurer que les problemes sont communiques efficacement.

### Emission des erreurs

Les erreurs sont emises via l'evenement `error`. Vous pouvez ecouter cet evenement pour gerer les erreurs de maniere elegante.

```javascript
optaveClient.on('error', (error) => {
    console.error('An error occurred:', error);
});
```

### Scenarios d'erreur courants

- **Configuration manquante** : Des erreurs seront emises si les options de configuration requises comme `websocketUrl` ou `authenticationUrl` sont manquantes.
- **Echec d'authentification** : Si l'authentification echoue, une erreur avec le message correspondant sera emise.
- **Problemes WebSocket** : Les erreurs liees aux connexions WebSocket, telles que les echecs de connexion ou les fermetures inattendues, seront emises.

### Structure de l'objet erreur

Lorsqu'une erreur est emise, elle suit la structure suivante :

```javascript
{
    category: 'WEBSOCKET', // Categorie d'erreur (types disponibles : AUTHENTICATION, ORCHESTRATOR, VALIDATION, WEBSOCKET)
    code: 'INVALID_WEBSOCKET_URL', // Code d'erreur identifiant l'erreur survenue
    message: 'Empty or invalid Websocket URL', // Message d'erreur expliquant le probleme
    details: null // Details de l'erreur pouvant ou non apporter des informations supplementaires
    suggestions: [] // Liste de suggestions pour corriger l'erreur
}
```
