import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Ensure the bundled invoice/ticket fonts (read at runtime via fs from
  // process.cwd()) ship inside the serverless functions that generate PDFs.
  // The SEB webhook runs on Vercel and emails the receipt (+ ticket) after a
  // successful payment, so it needs the fonts there too.
  outputFileTracingIncludes: {
    "/api/seb-webhook": [
      "./src/lib/invoice/fonts/**",
      "./public/logo.png",
      "./public/iespeju-sabiedriba-logo.png",
    ],
    "/api/admin/invoice": [
      "./src/lib/invoice/fonts/**",
      "./public/logo.png",
      "./public/iespeju-sabiedriba-logo.png",
    ],
    "/api/admin/ticket-pdf": ["./src/lib/invoice/fonts/**"],
    "/api/admin/send-email": [
      "./src/lib/invoice/fonts/**",
      "./public/logo.png",
      "./public/iespeju-sabiedriba-logo.png",
    ],
    "/api/admin/credit-note": [
      "./src/lib/invoice/fonts/**",
      "./public/logo.png",
      "./public/iespeju-sabiedriba-logo.png",
    ],
    "/api/admin/invoices-export": [
      "./src/lib/invoice/fonts/**",
      "./public/logo.png",
      "./public/iespeju-sabiedriba-logo.png",
    ],
    "/api/admin/event-list-pdf": [
      "./src/lib/invoice/fonts/**",
      "./public/logo.png",
      "./public/iespeju-sabiedriba-logo.png",
    ],
  },
};

export default nextConfig;
