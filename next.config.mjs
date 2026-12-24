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
      {
        // Alle anderen Seiten von habodöner.de führen zur Bestellseite im Siephi-Bestellsystem.
        // Vorübergehend (307), damit Browser die Weiterleitung nicht dauerhaft speichern.
        source: "/:path*",
        destination: "https://food.siephi.de/lieferhabo",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
