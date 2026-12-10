import "./globals.css";
import { Anton, Playfair_Display, Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  variable: "--font-playfair",
  display: "swap",
});

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-anton",
  display: "swap",
});

export const metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  title: "Sundarban Tour & Travels",
  description:
    "Explore the beauty of Sundarban with our guided tours and travel packages.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${playfair.variable} ${anton.variable} h-full antialiased`}
    >
      <body className="min-h-full h-500 bg-green-600 flex flex-col">{children}</body>
    </html>
  );
}
