/** @type {import('next').NextConfig} */
const nextConfig = {
  // pdfkit reads its font files from its own folder at runtime, so it must not be bundled
  serverExternalPackages: ['pdfkit'],
  outputFileTracingIncludes: {
    '/api/**/*': ['./node_modules/pdfkit/js/data/**'],
  },
  async rewrites() {
    return [
      {
        source: '/.well-known/apple-developer-merchantid-domain-association',
        destination: '/.well-known/apple-developer-merchantid-domain-association',
      },
    ];
  },
  async redirects() {
    return [
      // The old order list (Cloud Luxe) was replaced by My account → Orders
      { source: '/orders', destination: '/account/orders', permanent: true },
      { source: '/orders/:orderId', destination: '/account/orders/:orderId', permanent: true },
      { source: '/account/dashboard', destination: '/account', permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api.nayalc.com',
        port: '',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5000',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: '217.165.41.108',
        port: '5000',
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: 'gernetic.com',
        port: '',
        pathname: '/cdn/shop/files/**',
      },
      {
        protocol: 'https',
        hostname: 'zorah.ca',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'img.freepik.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
        port: '',
        pathname: '/**',
      },
      // Google account avatars (social sign-in)
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  // Requests to /api/admin/* pass through middleware.js (role check) before
  // reaching the route handler. Next's default cap on the body middleware is
  // allowed to forward is 10mb, which silently truncates larger image
  // uploads (breaking FormData parsing) on every /api/admin/* upload route
  // (journal, homepage-images, brand/product images). Raised to fit a
  // typical phone-camera photo.
  experimental: {
    middlewareClientMaxBodySize: '20mb',
  },
  /* config options here */
};

export default nextConfig;