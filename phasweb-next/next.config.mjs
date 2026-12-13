export default {
  reactStrictMode: true,
  agentRules: false,
  experimental: { agentUpgrade: false },
  devIndicators: false,
  async redirects() {
    return ["/setup-shared", "/shared-evidence"].map((source) => ({
      source,
      destination: "/?room=",
      permanent: false,
    }));
  },
};
