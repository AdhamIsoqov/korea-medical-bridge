import zlib from 'zlib';

// Precomputed CRC32 lookup table for deterministic valid PNG chunk generation
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

/**
 * Generates a valid RGBA PNG buffer in memory with exact width and height.
 */
export function createValidPngBuffer(width: number, height: number, fillByte = 128): Buffer {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB color type
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const rowSize = 1 + width * 3;
  const raw = Buffer.alloc(rowSize * height, fillByte);
  for (let y = 0; y < height; y++) {
    raw[y * rowSize] = 0; // filter type 0
  }

  const compressed = zlib.deflateSync(raw, { level: 1 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

/**
 * Generates a valid PNG buffer exceeding targetBytes (e.g. > 2.1MB) using pseudo-random pixel bytes.
 */
export function createOversizedPngBuffer(minBytes = 2_200_000): Buffer {
  const width = 1000;
  const height = 800;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;

  const rowSize = 1 + width * 3;
  const raw = Buffer.alloc(rowSize * height);
  let seed = 1337;
  for (let y = 0; y < height; y++) {
    raw[y * rowSize] = 0;
    for (let x = 1; x < rowSize; x++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      raw[y * rowSize + x] = seed & 0xff;
    }
  }
  const compressed = zlib.deflateSync(raw, { level: 0 });
  const png = Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
  if (png.length < minBytes) {
    // Pad trailing valid-looking comment chunk before IEND if needed
    const pad = Buffer.alloc(minBytes - png.length + 1024, 0x41);
    return Buffer.concat([
      signature,
      pngChunk('IHDR', ihdr),
      pngChunk('IDAT', compressed),
      pngChunk('tEXt', Buffer.concat([Buffer.from('Comment\0'), pad])),
      pngChunk('IEND', Buffer.alloc(0)),
    ]);
  }
  return png;
}

export function createValidPdfBuffer(label = 'KMB E2E Certificate'): Buffer {
  const content = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >> endobj
% ${label}
trailer << /Root 1 0 R >>
%%EOF`;
  return Buffer.from(content, 'utf8');
}

export function createOversizedPdfBuffer(bytes = 5_300_000): Buffer {
  const header = Buffer.from('%PDF-1.4\n% ', 'utf8');
  const padding = Buffer.alloc(bytes - header.length - 10, 0x41);
  const footer = Buffer.from('\n%%EOF\n', 'utf8');
  return Buffer.concat([header, padding, footer]);
}

export function createDisallowedHtmlBuffer(): Buffer {
  return Buffer.from('<!doctype html><html><body><script>alert(1)</script></body></html>', 'utf8');
}

export function createDisallowedExeBuffer(): Buffer {
  return Buffer.concat([Buffer.from('MZ\x90\x00'), Buffer.alloc(64, 0)]);
}
