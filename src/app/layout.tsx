import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { DevtoolsZh } from "@/components/devtools-zh";
import { ThemeSync } from "@/components/theme-sync";
import "./hos7-tokens.css";
import "./globals.css";
import "./hos7.css";
// design-system Block 的 token 是作用域版（只作用于 .ds-scope），
// 不会覆盖上面 HOS7 的 --background / --foreground。
import "@/registry/design-system/styles/harmony-heiti-fallback.css";
import "@/registry/design-system/styles/tokens-scoped.css";
import "@/registry/design-system/styles/scope.css";

// 使用可变字重的 Inter（不指定固定字重），这样主题中介于两者之间的
// Medium（560）也能按设定渲染。
const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HOS7 — 鸿蒙界面助手",
  description: "用 OpenUI 生成鸿蒙移动端规范页面",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeSync />
        {children}
        <DevtoolsZh />
      </body>
    </html>
  );
}
