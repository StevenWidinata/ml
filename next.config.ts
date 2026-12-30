import type { NextConfig } from "next";

// Every page is behind the login and carries a per-request CSP nonce, so pages
// are rendered per request rather than prerendered into a static shell.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Read from disk at request time, so the build has to be told to ship them.
  outputFileTracingIncludes: { "/api/practice/**": ["./data/cases/**/*"], "/practice/**": ["./data/cases/*/*.py"], "/api/notebooks/**": ["./data/notebooks/*.py"], "/playbook/notebooks": ["./data/notebooks/*.py"] },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
