const fs = require("fs");
// Minimal valid 256x256 PNG with a purple/dark castle feel
// Use Jimp-free approach: write a simple SVG and let electron-builder handle it
// For now, create a 512x512 CSS-gradient-style PNG via raw Buffer manipulation

// Actually, just write a simple script that creates icon using pure Node built-ins
// We create a valid PNG from scratch with a solid purple color
function writePNG(filename, width, height, r, g, b) {
  const zlib = require("zlib");
  const crc32 = (buf) => {
    let crc = -1;
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      table[i] = c;
    }
    for (const byte of buf) crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    return (crc ^ -1) >>> 0;
  };
  const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
  const chunk = (type, data) => {
    const t = Buffer.from(type);
    const c = u32(crc32(Buffer.concat([t, data])));
    return Buffer.concat([u32(data.length), t, data, c]);
  };
  const sig = Buffer.from([137,80,78,71,13,10,26,10]);
  const ihdr = chunk("IHDR", Buffer.concat([u32(width), u32(height), Buffer.from([8,2,0,0,0])]));
  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 3);
    row[0] = 0;
    for (let x = 0; x < width; x++) {
      // Simple gradient: dark purple center with lighter edges
      const cx = x - width/2, cy = y - height/2;
      const d = Math.sqrt(cx*cx + cy*cy) / (width/2);
      const fr = Math.min(255, Math.round(r * (1 - d*0.4)));
      const fg = Math.min(255, Math.round(g * (1 - d*0.4)));
      const fb = Math.min(255, Math.round(b * (1 - d*0.3)));
      row[1 + x*3] = fr; row[2 + x*3] = fg; row[3 + x*3] = fb;
    }
    rows.push(row);
  }
  const raw = zlib.deflateSync(Buffer.concat(rows));
  const idat = chunk("IDAT", raw);
  const iend = chunk("IEND", Buffer.alloc(0));
  fs.writeFileSync(filename, Buffer.concat([sig, ihdr, idat, iend]));
}
writePNG("public/icon.png", 512, 512, 120, 60, 200);
console.log("icon.png written");
