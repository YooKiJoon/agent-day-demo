const nextConfig = {
  agentRules: false,
  experimental: {
    agentFeedback: false,
    agentUpgrade: false,
  },
  reactStrictMode: true,
  transpilePackages: ['@repo/ui'],
  serverExternalPackages: ['@microsoft/copilot-sdk'],
};

export default nextConfig;
