import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 16 的开发服务器默认只放行本机来源；用同一 Wi-Fi 的手机通过局域网
  // IP 打开时会被拦。这里把这个地址加进白名单（换网络后记得改）。
  allowedDevOrigins: ["127.0.0.1", "7.249.30.9"],
  // 开发指示器固定在左下角，会挡住手机端底部的输入框和主题开关。
  devIndicators: false,
  // Next 16.3 + Vercel 的适配器在开启 standalone 时会跳过 next-server.js.nft.json；
  // Vercel 本来也会忽略 standalone。保留它是为了 Docker / 自托管场景。
  ...(process.env.VERCEL ? {} : { output: "standalone" as const }),
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    turbopackMinify: false,
  },
};

export default nextConfig;
