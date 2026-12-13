import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // This project keeps its own AI-agent rules file (CLAUDE.md) out of git;
  // skip Next's auto-generated AGENTS.md to match.
  agentRules: false,
  turbopack: {
    root: __dirname,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.simpleicons.org',
      },
    ],
  },
  // The blog is removed for now; keep old links and search results from 404ing.
  async redirects() {
    return [
      { source: '/blog', destination: '/', permanent: false },
      { source: '/blog/:slug*', destination: '/', permanent: false },
    ]
  },
}

export default nextConfig
