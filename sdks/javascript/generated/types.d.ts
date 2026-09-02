// AUTO-GENERATED FILE. DO NOT EDIT.
// Source: specs/asyncapi.yaml (protocol version: 1.0.0)

export type OptaveAction = 'adjust' | 'elevate' | 'customerinteraction' | 'interaction' | 'assistant' | 'reception' | 'summarize' | 'translate' | 'recommend' | 'insights';

/** Session tracking block. Feeds analytics session length/bands and peak concurrency via sessionId. */
export interface Session {
  /** Session identity lasting for the duration of a chat session or call. Feeds analytics session length/bands and peak concurrency. */
  sessionId?: string;
  /** Capture-time channel context. Typed fields feed analytics dimensions; metadata is free-form and must not carry direct identifiers. */
  channel?: Channel;
  interface?: Interface;
}

/** Capture-time channel context. Typed fields feed analytics dimensions; metadata is free-form and must not carry direct identifiers. */
export interface Channel {
  /** Browser information. Feeds analytics device/mobile-share slices together with deviceType and deviceInfo. */
  browser?: string;
  /** Device information (e.g., "iOS/18.2, iPhone15,3"). Feeds analytics device slices together with deviceType and browser. */
  deviceInfo?: string;
  /** Device class. Analytics dimension values (no mapping layer): mobile, desktop, tablet. Additive-only within a major version; omit when unknown. Empty/omitted is treated as unknown and is not an analytics value. */
  deviceType?: string;
  /** Conversation/interface language. Feeds analytics fr-share, fr-parity, and lang-switch. */
  language?: string;
  /** Geography at province grain at most (ISO 3166-2, e.g. "US-NY", "CA-ON"), never precise coordinates. Country-only values (e.g. "US") are valid. Consent-gated. Feeds analytics province-concentration and intl-share. */
  location?: string;
  /** Communication medium. Analytics dimension values (no mapping layer): chat, voice, email. Default is chat if omitted. Additive-only within a major version. */
  medium?: 'chat' | 'voice' | 'email';
  /** Custom metadata array. Free-form; MUST NOT carry direct identifiers (names, emails, message content). The analytics raw store is append-only under Object Lock — a leaked identifier cannot be simply deleted. */
  metadata?: any[];
  /** In-product context (e.g., "cart", "product_page"). Feeds analytics engagement analysis. */
  section?: string;
}

export interface Interface {
  /** Emitter/application version. Used as analytics provenance corroboration, not a dashboard slice of its own. */
  appVersion?: string;
  /** Interface category / surface class (e.g., "crm", "app", "auto", "widget"). Feeds analytics per-surface slices together with name. */
  category?: string;
  /** Language from the CRM agent */
  language?: string;
  /** Interface/surface name (e.g., "salesforce", "zendesk", "widget", "app"). Feeds analytics per-surface slices together with category. */
  name?: string;
  /** Interface type (e.g., "custom_components", "marketplace", "channel") */
  type?: string;
}

export interface RequestAttributes {
  /** Content to be processed */
  content?: string;
  /** Specific instruction for the action */
  instruction?: string;
  /** A/B variant identifier (e.g., "A", "B"). Feeds analytics experiment slices. */
  variant?: string;
  /** Reply attribution classified in the UI at compose time. Closed enum for analytics dimension reply_target. Who the user is replying to: an AI/operator message, their own earlier message, or not a reply. Never a message id, never message content. Absent means not reported; "none" means this message is not a reply. Canonical field; connections.replyTarget remains a deprecated 3.5.0 compatibility alias with the same enum. */
  replyTo?: 'ai' | 'self' | 'none';
}

export interface Connections {
  /** Cross-conversation journey identity. Feeds analytics returning-user analysis. */
  journeyId?: string;
  /** Parent request ID (previously trace_parent_ID in v2). Request lineage for adjust/elevate refine-chain — not a frozen reply-edge. */
  parentId?: string;
  /** Deprecated 3.5.0 compatibility alias for attributes.replyTo. Same closed enum (ai / self / none). New producers must send attributes.replyTo. Kept so 3.5.0 typed payloads continue to type-check inside this major version. */
  replyTarget?: 'ai' | 'self' | 'none';
  /** Opaque identifier of the message being replied to. Same treatment as parentId / threadId — a string id, never message content. Producers MUST hash if the source is a raw message id. Absent or empty means not reported (this message may still be a reply whose target id is unknown). */
  replyId?: string;
  /** Conversation identity — unique across all requests related to the same ticket/case/conversation. Feeds analytics conversations, turns, messages, and outcome joins. */
  threadId?: string;
}

export interface Context {
  /** Case/ticket linkage (advanced mode). Feeds analytics resolution/escalation joins. */
  caseId?: string;
  /** Department identifier (advanced mode). Feeds analytics ops slices together with operatorId. */
  departmentId?: string;
  /** Operator identifier (advanced mode). Feeds analytics ops slices together with departmentId. */
  operatorId?: string;
  /** Organization grouping. Feeds analytics org dimension. */
  organizationId?: string;
  /** Pseudonymous user grain (advanced mode). Analytics consumers MUST hash this value; never a raw IdP subject. Feeds MAU, returning, retention, and queries-per-user. */
  userId?: string;
}

/** Client-custom identifier pair. Never a typed analytics fact (thread, user, geography, variant). MUST NOT carry direct identifiers (names, emails, message content). */
export interface ReferenceId {
  /** Client-custom identifier name (e.g., "ticket_id"). Not a typed analytics dimension. */
  name?: string;
  /** Client-custom identifier value. MUST NOT be a name, email, or message content. */
  value?: string;
}

export interface CodesItem {
  /** Optional for tracking/mapping */
  id?: string;
  /** Optional, helps for display/templating (e.g., "Order Number") */
  label?: string;
  /** Code type (e.g., "order_number", "booking_reference", "ticket_code") */
  type?: string;
  /** Code value (e.g., "ORD-56789") */
  value?: string;
}

export interface LinkItem {
  /** Optional expiration timestamp */
  expires_at?: string;
  /** Optional HTML flag */
  html?: boolean;
  /** Optional link identifier */
  id?: string;
  /** Optional label (e.g., "Click here to pay") */
  label?: string;
  /** Link type (e.g., "payment_link") */
  type?: string;
  /** URL (e.g., "https://checkout.stripe.com/pay/cs_test...") */
  url?: string;
}

export interface Conversation {
  conversationId?: string;
  participants?: Participant[];
  messages?: Message[];
  metadata?: {

};
}

export interface Participant {
  participantId?: string;
  displayName?: string;
  role?: 'operator' | 'user' | 'bot' | 'assistant' | 'agent';
}

export interface Message {
  content?: string;
  participantId?: string;
  timestamp?: string;
}

export interface Interaction {
  content?: string;
  id?: string;
  name?: string;
  role?: string;
  timestamp?: string;
}

export interface Product {
  id?: string;
}

/** Advanced mode agent-to-agent configuration. Feeds analytics human-vs-bot attribution. */
export interface A2AConfiguration {
  id?: string;
  name?: string;
  /** Actor type (e.g., "chatbot", "operator"). Feeds analytics operator/bot dimension. */
  type?: string;
}

export interface Cursor {
  /** Start timestamp (e.g., "2024-01-15T10:30:00.000Z") */
  since?: string;
  /** End timestamp (e.g., "2024-01-15T11:00:00.000Z") */
  until?: string;
}

export interface SuperpowerResult {
  response?: SuperpowerResponseItem[];
}

/** Response content varies by superpower type. Recommend results additionally expose recommendationId for click correlation. */
export interface SuperpowerResponseItem {
  /** Result content for this item */
  content?: string;
  /** Result item type (e.g., adjusted_content, recommendation) */
  type?: string;
  /** Stable recommendation correlation id. Present on recommend results; omitted on other superpowers. The consuming UI must echo this value on recommendation.clicked so the program-ctr metric can join with the orchestrator's recommendation.issued. */
  recommendationId?: string;
}

export interface ErrorResult {
  response?: ErrorResponseItem[];
}

export interface ErrorResponseItem {
  content: string;
  error_code?: string;
}

export interface Payload {
  /** Session tracking block. Feeds analytics session length/bands and peak concurrency via sessionId. */
  session: Session;
  request: {
  /** Unique request identifier */
  requestId: string;
  attributes?: RequestAttributes;
  connections?: Connections;
  context?: Context;
  /** Client-custom labels ONLY (ids/labels/tags). Never the carrier of typed analytics facts (conversation identity, user grain, geography, A/B variant). MUST NOT carry direct identifiers — names, emails, message content. The analytics raw store is append-only under Object Lock. */
  reference?: {
  /** Client-custom identifier pairs. Not typed analytics dimensions. */
  ids?: ReferenceId[];
  /** Client-custom labels. MUST NOT carry names, emails, or message content. */
  labels?: any[];
  /** Client-custom tags. MUST NOT carry names, emails, or message content. */
  tags?: any[];
};
  resources?: {
  codes?: CodesItem[];
  links?: LinkItem[];
  /** Offering details (previously offering_details in v2) */
  offers?: any[];
};
  scope?: {
  accounts?: any[];
  appointments?: any[];
  assets?: any[];
  bookings?: any[];
  cases?: any[];
  conversations?: Conversation[];
  documents?: any[];
  events?: any[];
  interactions?: Interaction[];
  items?: any[];
  locations?: any[];
  offers?: any[];
  operators?: any[];
  orders?: any[];
  organizations?: any[];
  persons?: any[];
  policies?: any[];
  products?: Product[];
  properties?: any[];
  services?: any[];
  subscriptions?: any[];
  tickets?: any[];
  transactions?: any[];
  users?: any[];
};
  /** Feature-usage flags. Feeds analytics reasoning-engagement. */
  settings?: {
  disableBrowsing?: boolean;
  disableSearch?: boolean;
  disableSources?: boolean;
  disableStream?: boolean;
  disableTools?: boolean;
  maxResponseLength?: number;
  /** Override interface language */
  overrideInterfaceLanguage?: string;
  /** Override output language (replaces channel language) */
  overrideOutputLanguage?: string;
};
  /** Agent-to-agent configuration (advanced mode). Feeds analytics human-vs-bot / operator-bot attribution. */
  a2a?: A2AConfiguration[];
  cursor?: Cursor;
};
}

export interface MessageEnvelope {
  /** Action type for the envelope */
  action: 'message';
  headers: {
  /** UUID for correlating request-response pairs (always generated client-side unless overridden) */
  correlationId: string;
  /** Tenant identifier provided by Optave */
  tenantId?: string;
  /** Optional cross-system tracing ID (forwarded if provided) */
  traceId?: string;
  /** Optional idempotency key; forwarded unchanged if provided */
  idempotencyKey?: string;
  /** Message identifier */
  identifier?: 'message';
  /** Specific action being performed */
  action: 'adjust' | 'elevate' | 'customerinteraction' | 'interaction' | 'assistant' | 'reception' | 'summarize' | 'translate' | 'recommend' | 'insights';
  /** Schema reference for the envelope (major version only; minor/patch changes are non-breaking). Format is derived from protocol version. */
  schemaRef: string;
  /** SDK package version (independent of schemaRef major) */
  sdkVersion?: string;
  /** Optional client-measured round-trip latency (not sent unless explicitly supplied) */
  networkLatencyMs?: number;
  /** ISO 8601 client timestamp when the message was built */
  timestamp?: string;
  /** Message issued timestamp */
  issuedAt?: string;
};
  payload: Payload;
}

export interface ResponseEnvelope {
  /** Action type for the response envelope */
  action: 'message';
  headers: {
  /** UUID correlating this response to its originating request (echo of request correlationId) */
  correlationId: string;
  /** Tenant identifier provided by Optave */
  tenantId?: string;
  /** Optional cross-system tracing ID (forwarded if provided) */
  traceId?: string;
  /** Optional idempotency key (echoed if provided in request) */
  idempotencyKey?: string;
  /** Message identifier */
  identifier?: 'message';
  /** Specific action being performed */
  action: 'adjust' | 'elevate' | 'customerinteraction' | 'interaction' | 'assistant' | 'reception' | 'summarize' | 'translate' | 'recommend' | 'insights';
  /** Schema reference for the response message (response or error). Format is derived from protocol version. */
  schemaRef: string;
  /** SDK package version of emitting client (mirrors request header) */
  sdkVersion?: string;
  /** Optional client-measured round-trip latency (not sent unless explicitly supplied) */
  networkLatencyMs?: number;
  /** ISO 8601 server/processing timestamp when this response was generated */
  timestamp?: string;
  /** Response issued timestamp */
  issuedAt?: string;
};
  payload: SuperpowerResponse | ErrorResponse;
}

export interface SuperpowerResponse {
  action: 'superpower';
  /** Type of superpower (e.g., adjust_suggestion, sentiment_analysis, risk_assessment) */
  actionType: string;
  state: 'started' | 'completed' | 'error';
  message: {
  results: SuperpowerResult[];
};
}

export interface ErrorResponse {
  action: 'superpower';
  /** Type of operation that failed */
  actionType: string;
  state: 'error';
  message: {
  results: ErrorResult[];
};
}

// Currently identical to RequestAttributes; customize if adjust needs specialized fields later
export type AdjustAttributes = RequestAttributes;

// Currently identical to RequestAttributes; customize if elevate needs specialized fields later
export type ElevateAttributes = RequestAttributes;

// Currently identical to RequestAttributes; customize if customerinteraction needs specialized fields later
export type CustomerinteractionAttributes = RequestAttributes;

// Currently identical to RequestAttributes; customize if interaction needs specialized fields later
export type InteractionAttributes = RequestAttributes;

// Currently identical to RequestAttributes; customize if assistant needs specialized fields later
export type AssistantAttributes = RequestAttributes;

// Currently identical to RequestAttributes; customize if reception needs specialized fields later
export type ReceptionAttributes = RequestAttributes;

// Currently identical to RequestAttributes; customize if summarize needs specialized fields later
export type SummarizeAttributes = RequestAttributes;

// Currently identical to RequestAttributes; customize if translate needs specialized fields later
export type TranslateAttributes = RequestAttributes;

// Currently identical to RequestAttributes; customize if recommend needs specialized fields later
export type RecommendAttributes = RequestAttributes;

// Currently identical to RequestAttributes; customize if insights needs specialized fields later
export type InsightsAttributes = RequestAttributes;

export interface ActionAttributesMap {
  'adjust': AdjustAttributes;
  'elevate': ElevateAttributes;
  'customerinteraction': CustomerinteractionAttributes;
  'interaction': InteractionAttributes;
  'assistant': AssistantAttributes;
  'reception': ReceptionAttributes;
  'summarize': SummarizeAttributes;
  'translate': TranslateAttributes;
  'recommend': RecommendAttributes;
  'insights': InsightsAttributes;
}

export type AttributesFor<A extends OptaveAction> = A extends keyof ActionAttributesMap ? ActionAttributesMap[A] : RequestAttributes;
