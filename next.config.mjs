/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        // Kurzer Bestell-Link für das Google-Unternehmensprofil ("Online bestellen").
        // Ziel muss zu whatsappUrl in lib/site.ts passen.
        source: "/lieferhabo",
        destination: "https://wa.me/c/4915141508371",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
