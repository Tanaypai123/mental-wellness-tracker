/**
 * Security utilities for input validation and sanitization.
 * Implemented to prevent XSS (Cross-Site Scripting), injection attacks,
 * and validate boundary constraints of local student inputs.
 */

/**
 * Sanitizes input text by stripping HTML tags and escaping special characters.
 * Useful for journal text and contact name inputs.
 * 
 * @param {string} text - Raw input string from the user.
 * @returns {string} Sanitized string free of active HTML/Script markup.
 */
export function sanitizeHTML(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/<[^>]*>/g, '') // Strip HTML tag syntax
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Validates whether a value is within a strict numeric range.
 * 
 * @param {number|string} value - Value to check.
 * @param {number} min - Lower bound.
 * @param {number} max - Upper bound.
 * @param {number} fallback - Default if invalid.
 * @returns {number} Validated number.
 */
export function validateRange(value, min, max, fallback) {
  const num = Number(value);
  if (isNaN(num) || num < min || num > max) {
    return fallback;
  }
  return num;
}

/**
 * Validates a string and truncates/safeguards it to a max length.
 * 
 * @param {string} str - String to check.
 * @param {number} maxLength - Maximum allowable length.
 * @returns {string} Length-restricted string.
 */
export function validateStringLength(str, maxLength) {
  if (typeof str !== 'string') return '';
  const trimmed = str.trim();
  return trimmed.substring(0, maxLength);
}
