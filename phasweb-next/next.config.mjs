export default {
  reactStrictMode: true,
  agentRules: false,
  experimental: { agentUpgrade: false },
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "query", key: "room" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  async redirects() {
    return ["/setup-shared", "/shared-evidence"].map((source) => ({
      source,
      destination: "/?room=",
      permanent: false,
    }));
  },
};
