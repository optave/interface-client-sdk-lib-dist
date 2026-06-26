"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// runtime/core/index.ts
var index_exports = {};
__export(index_exports, {
  DEFAULT_CONFIG: () => DEFAULT_CONFIG2,
  OAUTH2_TOKEN_URL: () => OAUTH2_TOKEN_URL,
  SERVER_ENVIRONMENTS: () => SERVER_ENVIRONMENTS,
  buildAuthUrl: () => buildAuthUrl,
  buildWebSocketUrl: () => buildWebSocketUrl,
  createDefaultConfig: () => createDefaultConfig
});
module.exports = __toCommonJS(index_exports);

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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_CONFIG,
  OAUTH2_TOKEN_URL,
  SERVER_ENVIRONMENTS,
  buildAuthUrl,
  buildWebSocketUrl,
  createDefaultConfig
});
