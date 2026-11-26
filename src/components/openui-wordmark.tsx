type OpenUIWordmarkProps = { mode: "light" | "dark" };

// 单独显示 "OpenUI" 字标，不带吉祥物。用于展开状态的侧边栏。
export function OpenUIWordmark({ mode }: OpenUIWordmarkProps) {
  return (
    <div className="openui-agent-sidebar-header__agent-name">
      <img
        src={mode === "dark" ? "/openui-wordmark-dark.svg" : "/openui-wordmark.svg"}
        alt="OpenUI"
      />
    </div>
  );
}
