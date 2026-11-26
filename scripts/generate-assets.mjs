import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../public');

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildIcoFromPngs(frames) {
  // ICO header: 6 bytes (reserved=0, type=1, count=frames.length)
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);

  const dirEntries = [];
  let offset = 6 + frames.length * 16;
  for (const frame of frames) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(frame.size >= 256 ? 0 : frame.size, 0);
    entry.writeUInt8(frame.size >= 256 ? 0 : frame.size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(frame.buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    dirEntries.push(entry);
    offset += frame.buffer.length;
  }

  return Buffer.concat([header, ...dirEntries, ...frames.map((f) => f.buffer)]);
}

function makeLogoSvg(variant) {
  const isDarkText = variant === 'dark';
  const mainText = isDarkText ? '#1E293B' : '#FFFFFF';
  const subText = isDarkText ? '#1D4ED8' : '#BFDBFE';
  const badgeBg = isDarkText ? '#1D4ED8' : '#FFFFFF';
  const badgeCross = isDarkText ? '#FFFFFF' : '#1D4ED8';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40" viewBox="0 0 160 40" fill="none">
  <rect x="2" y="4" width="32" height="32" rx="8" fill="${badgeBg}"/>
  <path d="M16 11h4v7h7v4h-7v7h-4v-7H9v-4h7v-7z" fill="${badgeCross}"/>
  <text x="42" y="19" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="${mainText}">K-Travel</text>
  <text x="42" y="32" font-family="Inter, Arial, sans-serif" font-size="10" font-weight="600" fill="${subText}">Korea Medical Bridge</text>
</svg>`;
}

function makeClinicLogoSvg(title, subtitle, accent) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="120" viewBox="0 0 360 120" fill="none">
  <rect width="360" height="120" rx="16" fill="#F0F9FF"/>
  <rect x="1" y="1" width="358" height="118" rx="15" stroke="#BAE6FD" stroke-width="2"/>
  <rect x="24" y="34" width="52" height="52" rx="12" fill="${accent}"/>
  <path d="M47 45h6v12h12v6H53v12h-6V63H35v-6h12V45z" fill="#FFFFFF"/>
  <text x="92" y="56" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" fill="#1E293B">${escapeXml(title)}</text>
  <text x="92" y="79" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="500" fill="#64748B">${escapeXml(subtitle)}</text>
</svg>`;
}

function makeIllustrationSvg(width, height, title, subtitle, bg1, bg2, accent = '#059669') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#g)"/>
  <circle cx="${Math.round(width * 0.85)}" cy="${Math.round(height * 0.22)}" r="${Math.round(height * 0.25)}" fill="rgba(255,255,255,0.10)"/>
  <circle cx="${Math.round(width * 0.15)}" cy="${Math.round(height * 0.85)}" r="${Math.round(height * 0.22)}" fill="rgba(255,255,255,0.08)"/>
  <rect x="${Math.round(width * 0.08)}" y="${Math.round(height * 0.62)}" width="96" height="8" rx="4" fill="${accent}"/>
  <text x="${Math.round(width * 0.08)}" y="${Math.round(height * 0.48)}" font-family="Inter, Arial, sans-serif" font-size="${Math.max(24, Math.round(width * 0.036))}" font-weight="700" fill="#FFFFFF">${escapeXml(title)}</text>
  <text x="${Math.round(width * 0.08)}" y="${Math.round(height * 0.56)}" font-family="Inter, Arial, sans-serif" font-size="${Math.max(16, Math.round(width * 0.02))}" font-weight="500" fill="#E0F2FE">${escapeXml(subtitle)}</text>
</svg>`;
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function writeWebp(relPath, width, height, title, subtitle, bg1, bg2, accent) {
  const fullPath = path.join(publicDir, relPath);
  await ensureDir(path.dirname(fullPath));
  const svg = makeIllustrationSvg(width, height, title, subtitle, bg1, bg2, accent);
  await sharp(Buffer.from(svg)).webp({ quality: 86 }).toFile(fullPath);
}

async function main() {
  await ensureDir(path.join(publicDir, 'images/directions'));
  await ensureDir(path.join(publicDir, 'images/clinics'));
  await ensureDir(path.join(publicDir, 'images/library'));
  await ensureDir(path.join(publicDir, 'images/certificates'));
  await ensureDir(path.join(publicDir, 'images/team'));
  await ensureDir(path.join(publicDir, 'images/reviews'));
  await ensureDir(path.join(publicDir, 'uploads'));

  // .gitkeep in uploads
  await fs.writeFile(path.join(publicDir, 'uploads/.gitkeep'), '');

  // SVG logos
  await fs.writeFile(path.join(publicDir, 'images/logo-dark.svg'), makeLogoSvg('dark'), 'utf8');
  await fs.writeFile(path.join(publicDir, 'images/logo-light.svg'), makeLogoSvg('light'), 'utf8');

  // Favicon + Apple Touch Icon
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
    <rect width="180" height="180" rx="36" fill="#1D4ED8"/>
    <path d="M78 38h24v40h40v24h-40v40H78v-40H38V78h40V38z" fill="#FFFFFF"/>
    <circle cx="142" cy="142" r="14" fill="#059669"/>
  </svg>`;
  const appleBuffer = await sharp(Buffer.from(iconSvg)).resize(180, 180).png().toBuffer();
  await fs.writeFile(path.join(publicDir, 'apple-touch-icon.png'), appleBuffer);

  const ico16 = await sharp(Buffer.from(iconSvg)).resize(16, 16).png().toBuffer();
  const ico32 = await sharp(Buffer.from(iconSvg)).resize(32, 32).png().toBuffer();
  await fs.writeFile(path.join(publicDir, 'favicon.ico'), buildIcoFromPngs([
    { size: 16, buffer: ico16 },
    { size: 32, buffer: ico32 },
  ]));

  // OG Image 1200x630
  const ogSvg = makeIllustrationSvg(
    1200,
    630,
    'K-Travel Agency | Korea Medical Bridge',
    'Official Medical Tourism Facilitator in South Korea',
    '#1D4ED8',
    '#0284C7',
    '#059669'
  );
  await sharp(Buffer.from(ogSvg)).png().toFile(path.join(publicDir, 'images/og-default.png'));

  // Hero & About
  await writeWebp('images/hero-bg.webp', 1600, 900, 'Korea Medical Bridge', 'Trusted Healthcare Access in South Korea', '#1E3A8A', '#0284C7', '#059669');
  await writeWebp('images/about-office.webp', 1200, 800, 'KMB Korea Office', 'Yeoju-si, Gyeonggi-do, Republic of Korea', '#1D4ED8', '#0F766E', '#10B981');

  // 6 Directions
  const directions = [
    ['check-up', 'Comprehensive Check-up', 'Preventive Diagnostics in Korea', '#1D4ED8', '#0284C7'],
    ['oncology', 'Oncology Care', 'Multidisciplinary Cancer Centers', '#1E40AF', '#0369A1'],
    ['orthopedics', 'Orthopedics & Spine', 'Joint & Rehabilitation Programs', '#0F766E', '#0284C7'],
    ['plastic-surgery', 'Plastic & Reconstructive', 'Certified Specialist Clinics', '#1D4ED8', '#2563EB'],
    ['general-treatment', 'General Treatment', 'Cardiology, Neurology & Surgery', '#1E3A8A', '#059669'],
    ['travel-escort', 'Medical Travel & Escort', 'Visa, Transfer & Interpretation', '#047857', '#0284C7'],
  ];
  for (const [slug, title, sub, c1, c2] of directions) {
    await writeWebp(`images/directions/${slug}.webp`, 1200, 675, title, sub, c1, c2, '#059669');
  }

  // 4 Clinic SVG logos
  const clinics = [
    ['samsung-medical', 'Samsung Medical Center', 'Seoul · Comprehensive & Oncology', '#1D4ED8'],
    ['asan-medical', 'Asan Medical Center', 'Seoul · Surgery & Transplants', '#0284C7'],
    ['severance-hospital', 'Severance Hospital', 'Seoul · Yonsei University Health', '#059669'],
    ['snuh', 'Seoul National Univ. Hospital', 'Seoul · National Referral Center', '#1E3A8A'],
  ];
  for (const [slug, title, sub, accent] of clinics) {
    await fs.writeFile(
      path.join(publicDir, `images/clinics/${slug}.svg`),
      makeClinicLogoSvg(title, sub, accent),
      'utf8'
    );
  }

  // 4 Library covers
  const articles = [
    ['checkup-guide', 'Korean Health Check-up Guide', 'Step-by-step preparation & screening', '#1D4ED8', '#0284C7'],
    ['oncology-korea', 'Modern Oncology in Korea', 'Diagnostics, protocols & second opinions', '#1E3A8A', '#0369A1'],
    ['seoul-travel-tips', 'Medical Travel Checklist', 'Documents, airport transfer & stay', '#047857', '#0284C7'],
    ['medical-video-thumb', 'KMB Video Overview', 'How medical coordination works', '#1D4ED8', '#059669'],
  ];
  for (const [slug, title, sub, c1, c2] of articles) {
    await writeWebp(`images/library/${slug}.webp`, 1200, 675, title, sub, c1, c2, '#059669');
  }

  // 2 Certificates
  await writeWebp('images/certificates/mohw-certificate-1.webp', 800, 1100, 'MOHW Registration', 'Medical Korea Registered Facilitator', '#1E3A8A', '#1D4ED8', '#059669');
  await writeWebp('images/certificates/business-license-2.webp', 800, 1100, 'Business License', 'Republic of Korea Official Registry', '#0F172A', '#1E3A8A', '#0284C7');

  // 3 Team avatars
  await writeWebp('images/team/team-1.webp', 400, 400, 'Coordinator 1', 'Medical Director', '#1D4ED8', '#0284C7', '#059669');
  await writeWebp('images/team/team-2.webp', 400, 400, 'Coordinator 2', 'Patient Coordinator', '#0284C7', '#059669', '#1D4ED8');
  await writeWebp('images/team/team-3.webp', 400, 400, 'Interpreter 3', 'UZ/RU/KO Interpreter', '#047857', '#0284C7', '#FFFFFF');

  // 2 Review result images
  await writeWebp('images/reviews/review-result-1.webp', 800, 600, 'Diagnostics Summary', 'Check-up Care Coordination', '#1D4ED8', '#0284C7', '#059669');
  await writeWebp('images/reviews/review-result-2.webp', 800, 600, 'Recovery Progress', 'Orthopedic Rehabilitation', '#047857', '#0284C7', '#FFFFFF');

  console.log('Generated all placeholder visual assets under public/');
}

main().catch((err) => {
  console.error('Asset generation failed:', err);
  process.exit(1);
});
