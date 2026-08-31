/**
 * Vocabulary-level PI guard for free-form payload fields.
 *
 * `session.channel.metadata` and `request.reference.*` must not carry direct
 * identifiers (names, emails, message content). `session.channel.location`
 * must be province grain at most — never precise coordinates.
 *
 * The analytics pipeline's raw store is append-only under Object Lock; a
 * leaked identifier cannot be simply deleted. This guard runs after schema
 * validation on every build (AJV and CSP-safe).
 */

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const GPS_RE = /^\s*-?\d{1,3}(?:\.\d+)?\s*,\s*-?\d{1,3}(?:\.\d+)?\s*$/;
const IDENTIFIER_KEYS = new Set([
  'email',
  'e-mail',
  'fullname',
  'firstname',
  'lastname',
  'displayname',
  'phone',
  'phonenumber',
  'ssn',
  'dateofbirth',
  'dob',
  'nationalid',
]);

function createError(instancePath, message, params = {}) {
  return {
    instancePath,
    message,
    keyword: 'piGuard',
    params,
  };
}

function looksLikeMessageContent(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.includes('\n') && trimmed.length > 40) return true;
  if (trimmed.length > 160 && /\s/.test(trimmed) && /[.!?]/.test(trimmed)) return true;
  return false;
}

function scanString(value, path, errors) {
  if (typeof value !== 'string' || value.length === 0) return;
  if (EMAIL_RE.test(value)) {
    errors.push(createError(path, 'must not contain an email address', { kind: 'email' }));
  }
  if (GPS_RE.test(value)) {
    errors.push(createError(path, 'must not contain precise coordinates', { kind: 'coordinates' }));
  }
  if (looksLikeMessageContent(value)) {
    errors.push(createError(path, 'must not contain message content or other direct identifiers', { kind: 'messageContent' }));
  }
}

function scanUnknown(value, path, errors) {
  if (value == null) return;
  if (typeof value === 'string') {
    scanString(value, path, errors);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, i) => scanUnknown(item, `${path}/${i}`, errors));
    return;
  }
  if (typeof value === 'object') {
    Object.entries(value).forEach(([key, nested]) => {
      if (IDENTIFIER_KEYS.has(key.toLowerCase())) {
        errors.push(createError(`${path}/${key}`, `must not carry direct identifier key '${key}'`, { kind: 'identifierKey', key }));
      }
      scanUnknown(nested, `${path}/${key}`, errors);
    });
  }
}

/**
 * Validate free-form payload fields against the PI vocabulary contract.
 * Schema-shape failures are the schema validator's job; this returns valid
 * when `data` is not an object so the schema validator can report that.
 *
 * @param {unknown} data
 * @returns {{ valid: boolean, errors: null | object[] }}
 */
export function validatePayloadPrivacy(data) {
  if (!data || typeof data !== 'object') {
    return { valid: true, errors: null };
  }

  const errors = [];
  const location = data.session?.channel?.location;
  if (typeof location === 'string' && location && GPS_RE.test(location)) {
    errors.push(createError(
      '/session/channel/location',
      'must be province grain at most, never precise coordinates',
      { kind: 'coordinates' },
    ));
  }

  if (data.session?.channel?.metadata !== undefined) {
    scanUnknown(data.session.channel.metadata, '/session/channel/metadata', errors);
  }

  if (data.request?.reference !== undefined) {
    scanUnknown(data.request.reference, '/request/reference', errors);
  }

  return errors.length > 0 ? { valid: false, errors } : { valid: true, errors: null };
}

/**
 * Run schema validation first, then the PI vocabulary guard.
 *
 * @param {(data: unknown) => { valid: boolean, errors: null | object[] }} schemaValidate
 * @returns {(data: unknown) => { valid: boolean, errors: null | object[] }}
 */
export function withPrivacyGuard(schemaValidate) {
  return (data) => {
    const schemaResult = schemaValidate(data);
    if (!schemaResult.valid) return schemaResult;
    return validatePayloadPrivacy(data);
  };
}
