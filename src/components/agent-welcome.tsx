"use client";

import { useThread } from "@openuidev/react-headless";
import { AgentInterface, WelcomeMascot } from "@openuidev/react-ui";
import { DesktopWelcomeComposer } from "@openuidev/react-ui/AgentInterface/components";
import { Lightbulb } from "lucide-react";

import { STARTERS } from "@/lib/starters";

/**
 * 空对话时的欢迎页。库里 `WelcomeScreen` 的 props 模式把中间输入框的
 * placeholder 写死成 "Ask anything..."，也没有覆盖入口，所以这里用它的
 * children 模式 + 同一套类名重建，布局和样式仍来自 react-ui 的 CSS。
 * 外层必须仍然是 <AgentInterface.Welcome>，槽位是按组件类型识别的。
 */

export function WelcomeHeader() {
  return (
    <div className="openui-agent-welcome-screen__header">
      <div className="openui-agent-welcome-screen__image-container">
        <WelcomeMascot />
      </div>
      <div className="openui-agent-welcome-screen__content">
        <h2 className="openui-agent-welcome-screen__title">想做一个什么页面？</h2>
      </div>
    </div>
  );
}

export function WelcomeBody() {
  return (
    <div className="openui-agent-welcome-screen__composer-starters-container">
      <div className="openui-agent-welcome-screen__desktop-composer">
        <AgentInterface.WelcomeGlow>
          <DesktopWelcomeComposer placeholder="说点什么…" />
        </AgentInterface.WelcomeGlow>
      </div>
      <div className="openui-agent-welcome-screen__desktop-starters">
        <WelcomeStarters />
      </div>
    </div>
  );
}

function WelcomeStarters() {
  const processMessage = useThread((s) => s.processMessage);
  const isRunning = useThread((s) => s.isRunning);

  return (
    <div className="openui-agent-conversation-starter openui-agent-conversation-starter--card">
      {STARTERS.map((starter) => (
        <button
          key={starter.displayText}
          type="button"
          className="openui-agent-conversation-starter-item-card"
          onClick={() => {
            if (isRunning) return;
            processMessage({ role: "user", content: starter.prompt });
          }}
        >
          <span className="openui-agent-conversation-starter-item-card__icon">
            <Lightbulb size={16} />
          </span>
          <span className="openui-agent-conversation-starter-item-card__text">
            {starter.displayText}
          </span>
        </button>
      ))}
    </div>
  );
}
