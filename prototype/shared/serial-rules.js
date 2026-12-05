// =========================================================
// Serial number format rules (shared by every page)
//
// classifySerial(text) -> { label, format, normalized }
//   label:  "Bosch" | "RLC" | "Legacy" | "Unknown"
//   format: short description of the pattern that matched
//
// These rules mirror src/serial_rules.py. Keep them in sync.
// Order matters: Legacy is checked first because two of the
// six known Legacy serials use the same dashed shape as modern
// Bosch serials and would otherwise be reported as Bosch.
// =========================================================

(function (root) {
  'use strict';

  // The six Legacy serials from "Bosch Data Sample Formatted.xlsx",
  // sheet "Legacy Serial Numbers". Exact match only.
  const LEGACY_SERIALS = new Set([
    'FB026155D',
    '01L3030DL',
    '35400207V00003',
    'DE103194D',
    '3540-001-000001-T111M00695',
    '399A-275-8A41580-8733948009',
  ]);

  // RLC: 10 characters, letter digit letter then seven digits. e.g. C2A5163345
  const RLC_PATTERN = /^[A-Z]\d[A-Z]\d{7}$/;

  // Bosch: four dash-separated groups of 4-3-6-10 (rarely 4-3-6-7).
  // X is allowed because the Bosch model list stores formats with X
  // standing in for unknown characters, e.g. 399X-XXX-XXXXXX-8733955693.
  const BOSCH_PATTERN = /^[A-Z0-9]{4}-[A-Z0-9]{3}-[A-Z0-9]{6}-[A-Z0-9]{7}(?:[A-Z0-9]{3})?$/;

  function normalizeSerial(text) {
    return String(text == null ? '' : text).trim().toUpperCase().replace(/\s+/g, '');
  }

  function classifySerial(text) {
    const normalized = normalizeSerial(text);

    if (!normalized) {
      return { label: 'Unknown', format: 'empty input', normalized };
    }
    if (LEGACY_SERIALS.has(normalized)) {
      return { label: 'Legacy', format: 'known legacy serial', normalized };
    }
    if (RLC_PATTERN.test(normalized)) {
      return { label: 'RLC', format: '10 characters, letter-digit-letter + 7 digits', normalized };
    }
    if (BOSCH_PATTERN.test(normalized)) {
      const groups = normalized.split('-').map((g) => g.length).join('-');
      return { label: 'Bosch', format: 'dashed groups ' + groups, normalized };
    }
    return { label: 'Unknown', format: 'matches no known manufacturer format', normalized };
  }

  const api = { classifySerial, normalizeSerial, LEGACY_SERIALS };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;          // Node (tests)
  } else {
    root.SerialRules = api;        // Browser: window.SerialRules
  }
})(typeof window !== 'undefined' ? window : globalThis);
