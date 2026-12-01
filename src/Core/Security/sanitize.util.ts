/* eslint-disable prettier/prettier */
import * as sanitizeHtml from 'sanitize-html';



/** keys that can hijack prototypes or turn a value into a MongoDB operator / nested path */
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const isDangerousKey = (key: string): boolean => FORBIDDEN_KEYS.has(key) || key.startsWith('$') || key.includes('.');

/** values of these keys are compared/hashed as-is, never rewritten */
const RAW_STRING_KEY = /pass(word)?|secret|token|signature|hmac/i;

/** "<b", "</", "<!--", "<?" start a tag (same rule browsers use); "a < b" is plain text and left untouched */
const LOOKS_LIKE_HTML = /<[a-zA-Z!/?]/;

const stripHtml = (value: string): string => sanitizeHtml(value, {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: 'discard',
}).trim();

/**
 * Recursively cleans user input:
 *  - drops `$...`, dotted and prototype keys  -> blocks NoSQL operator injection ({ "email": { "$ne": null } })
 *  - strips HTML tags from strings           -> blocks stored HTML / script injection
 */
export const sanitizeInput = <T = unknown>(value: T, key = ''): T => {
    if (typeof value === 'string') {
        if (RAW_STRING_KEY.test(key) || !LOOKS_LIKE_HTML.test(value)) return value;
        return stripHtml(value) as T;
    };
    if (Array.isArray(value)) return value.map((item) => sanitizeInput(item, key)) as T;
    if (value && typeof value === 'object' && !(value instanceof Date) && !Buffer.isBuffer(value)) {
        const clean: Record<string, unknown> = {};
        for (const [childKey, childValue] of Object.entries(value)) {
            if (isDangerousKey(childKey)) continue;
            clean[childKey] = sanitizeInput(childValue, childKey);
        };
        return clean as T;
    };
    return value;
};
