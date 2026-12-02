#!/usr/bin/env node
/*
 * Decode the masjid IDs that picker.js reports to the visit counter (event names "e-<code>").
 * Usage: node scripts/decode-entry.js e-gbmeoqsdcbvk e-... (or the codes without "e-")
 * Mirrors encode() in picker.js: lowercase base32, then XOR with the same public KEY.
 * Prints each code with its Masjidal ID; check new IDs with scripts/check-masjids.js once added.
 */
'use strict';
var KEY = 'sacmus-masjid-list', B32 = 'abcdefghijklmnopqrstuvwxyz234567';

function decode(code) {
  code = String(code).trim().toLowerCase().replace(/^e-/, '');
  if (!/^[a-z2-7]+$/.test(code)) return null;
  var bytes = [], bits = 0, val = 0;
  for (var i = 0; i < code.length; i++) {
    val = (val << 5) | B32.indexOf(code.charAt(i)); bits += 5;
    if (bits >= 8) { bytes.push((val >>> (bits - 8)) & 255); bits -= 8; }
  }
  var id = bytes.map(function (b, k) { return String.fromCharCode(b ^ KEY.charCodeAt(k % KEY.length)); }).join('');
  return /^[A-Za-z0-9_-]{3,32}$/.test(id) ? id : null;
}

if (require.main === module) {
  var args = process.argv.slice(2);
  if (!args.length) { console.error('usage: node scripts/decode-entry.js <code> [...]'); process.exit(1); }
  args.forEach(function (c) { var id = decode(c); console.log(c + '\t' + (id || '(not a valid code)')); });
}
module.exports = { decode: decode };
