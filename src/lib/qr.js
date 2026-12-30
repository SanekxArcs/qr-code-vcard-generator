// Byte capacity of the largest QR code (version 40), most error-resistant level first.
const LEVELS = [
  { level: "H", maxBytes: 1273 },
  { level: "Q", maxBytes: 1663 },
  { level: "M", maxBytes: 2331 },
  { level: "L", maxBytes: 2953 },
];

export const MAX_BYTES = LEVELS[LEVELS.length - 1].maxBytes;

// Above this the code is at or near the largest size, so its modules get tiny.
export const DENSE_BYTES = LEVELS[0].maxBytes;

export const byteLength = (value) => new TextEncoder().encode(value).length;

/** Most error-resistant level that still fits, or undefined when nothing does. */
export const pickLevel = (bytes) =>
  LEVELS.find(({ maxBytes }) => bytes <= maxBytes)?.level;

const escapeVcard = (value) =>
  value.trim().replace(/[\\,;]/g, "\\$&").replace(/\r?\n/g, "\\n");

export const toVcard = ({ name, phone, email }) =>
  [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVcard(name)};;;;`,
    `FN:${escapeVcard(name || email || phone)}`,
    phone.trim() && `TEL:${escapeVcard(phone)}`,
    email.trim() && `EMAIL:${escapeVcard(email)}`,
    "END:VCARD",
  ]
    .filter(Boolean)
    .join("\n");

export const toFileName = (label) =>
  label
    .trim()
    .replace(/[^\p{L}\p{N}_-]+/gu, "-")
    .replace(/^-+|-+$/g, "") || "qrcode";
