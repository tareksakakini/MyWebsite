/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static sites in public/, copied there by scripts/update-course-sites.sh
  async redirects() {
    return ['textbook', 'ds-gym', 'ds-arena'].map((name) => ({
      source: `/${name}`,
      destination: `/${name}/index.html`,
      permanent: false,
    }));
  },
};

module.exports = nextConfig;
