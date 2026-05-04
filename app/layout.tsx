import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KHV Courts",
  description: "Городская карта баскетбольных площадок Хабаровска.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
