"use client";

import { useEffect } from "react";

/**
 * 把聊天库（@openuidev/react-ui）的主题属性同步到 HOS7 官方 token 层。
 *
 * react-ui 在 <html> 上写 `data-openui-theme="light" | "dark"`，选择「跟随
 * 系统」时则移除该属性；HOS7 的 harmony/preset CSS 读的是
 * `<html data-theme="dark">`。这里只做属性映射，不改任何颜色值。
 */
export function ThemeSync() {
  useEffect(() => {
    const root = document.documentElement;

    const apply = () => {
      const pinned = root.getAttribute("data-openui-theme");
      const dark =
        pinned === "dark" ||
        (pinned !== "light" &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);

      if (dark) {
        root.setAttribute("data-theme", "dark");
      } else {
        root.setAttribute("data-theme", "light");
      }
      // 官方 token 属性的拼写：data-harmony-token-set 决定系统 / 手表色板。
      if (!root.hasAttribute("data-harmony-token-set")) {
        root.setAttribute("data-harmony-token-set", "system");
      }
    };

    apply();

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const observer = new MutationObserver(apply);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-openui-theme"],
    });
    media.addEventListener("change", apply);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", apply);
    };
  }, []);

  return null;
}
