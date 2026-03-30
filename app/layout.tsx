import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "人間関係データベース",
  description: "知り合いの人物情報と人間関係を管理するローカルWebアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">{children}</body>
    </html>
  );
}
