import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  serverExternalPackages: ['sharp', 'sanitize-html'],
  images: {
    unoptimized: false,
    formats: ['image/webp'],
    // Largest local asset is 1600px wide — never ask the optimizer to
    // upscale beyond native size (default deviceSizes went up to 3840).
    deviceSizes: [640, 750, 828, 1080, 1200, 1280, 1600],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      { protocol: 'https', hostname: 'img.youtube.com' },
      { protocol: 'https', hostname: 'i.ytimg.com' },
    ],
  },
};

export default withNextIntl(nextConfig);
