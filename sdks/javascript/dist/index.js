// generated/connection-config.ts
var DEFAULT_CONFIG = {
  websocketUrl: "wss://{wsEnv}.{baseDomain}/",
  authUrl: "https://{authEnv}.{baseDomain}/auth/oauth2",
  supportedAuthTransports: ["subprotocol", "query"]
};
var SERVER_ENVIRONMENTS = {
  websocket: {
    wsEnv: {
      default: "ws-incubator",
      examples: ["ws-incubator", "ws-sandbox", "ws-prod"]
    },
    baseDomain: {
      default: "oco.optave.tech",
      examples: ["oco.optave.tech"]
    }
  },
  auth: {
    authEnv: {
      default: "incubator",
      examples: ["incubator", "sandbox", "prod"]
    },
    baseDomain: {
      default: "oco.optave.tech",
      examples: ["oco.optave.tech"]
    }
  }
};
function buildWebSocketUrl(wsEnv = SERVER_ENVIRONMENTS.websocket.wsEnv?.default, baseDomain = SERVER_ENVIRONMENTS.websocket.baseDomain?.default) {
  let url = DEFAULT_CONFIG.websocketUrl;
  url = url.replace("{wsEnv}", wsEnv);
  url = url.replace("{baseDomain}", baseDomain);
  return url;
}
function buildAuthUrl(authEnv = SERVER_ENVIRONMENTS.auth.authEnv?.default, baseDomain = SERVER_ENVIRONMENTS.auth.baseDomain?.default) {
  let url = DEFAULT_CONFIG.authUrl;
  url = url.replace("{authEnv}", authEnv);
  url = url.replace("{baseDomain}", baseDomain);
  return url;
}
var OAUTH2_TOKEN_URL = buildAuthUrl();

// runtime/core/index.ts
var createDefaultConfig = () => ({
  websocketUrl: buildWebSocketUrl(),
  authUrl: buildAuthUrl(),
  supportedAuthTransports: ["subprotocol", "query"],
  OptaveTraceChatSessionId: void 0
});
var DEFAULT_CONFIG2 = createDefaultConfig();
export {
  DEFAULT_CONFIG2 as DEFAULT_CONFIG,
  OAUTH2_TOKEN_URL,
  SERVER_ENVIRONMENTS,
  buildAuthUrl,
  buildWebSocketUrl,
  createDefaultConfig
};
