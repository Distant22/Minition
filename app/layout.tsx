import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import StoreProvider from "./StoreProvider"; // 引入剛寫的 Provider

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Minition",
  description: "用 Next.js 打造的筆記軟體",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-TW">
      <body className={inter.className}>
        {/* 用 StoreProvider 把所有人都包起來 */}
        <StoreProvider>
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}