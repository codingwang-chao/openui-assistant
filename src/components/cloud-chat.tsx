"use client";

import { usePersistedModel } from "@/hooks/use-persisted-model";
import { library } from "@/lib/library";
import { createLocalChatStorage } from "@/lib/local-chat-storage";
import { MODEL_OPTIONS } from "@/lib/models";
import { STARTERS } from "@/lib/starters";
import {
  AgentInterface,
  fetchLLM,
  langGraphAdapter,
  langGraphMessageFormat,
  ModelSwitcher,
  ThemeProvider,
  useOpenuiCloudStorage,
  useThemeModePreference,
} from "@openuidev/react-ui";
import { Smartphone } from "lucide-react";
import { useMemo } from "react";

import { NewChatButtonZh, ThreadListZh } from "./agent-sidebar";
import { WelcomeBody, WelcomeHeader } from "./agent-welcome";
import { AssistantMessage } from "./assistant-message";
import { ThreadPersist } from "./thread-persist";

export default function CloudChat({ cloudHistory }: { cloudHistory: boolean }) {
  // 在首次使用底部开关前跟随系统主题，之后记住用户的选择。
  const { setPreference, mode } = useThemeModePreference();
  const [selectedModel, setSelectedModel] = usePersistedModel();
  // /api/chat 路由在进程内运行 LangGraph agent，并流式返回其原生
  // `messages` 模式的 SSE。这里先把发出的消息转换成 LangChain 结构，
  // 这样路由可以直接把它们传给图。
  const llm = fetchLLM({
    url: "/api/chat",
    streamAdapter: langGraphAdapter(),
    messageFormat: langGraphMessageFormat,
    body: { model: selectedModel },
  });

  const storage = useOpenuiCloudStorage({
    token: "/api/frontend-token",
    apiBaseUrl: "https://api.thesys.dev",
    features: { artifact: false },
  });

  // 没有 THESYS_API_KEY 时用 localStorage：刷新、重开标签页都还在。
  const localStorageChat = useMemo(() => createLocalChatStorage(), []);
  const activeStorage = cloudHistory ? storage : localStorageChat;

  return (
    <ThemeProvider mode={mode}>
      <AgentInterface
        storage={activeStorage}
        llm={llm}
        componentLibrary={library}
        components={{ AssistantMessage }}
        theme={{ mode }}
        starters={STARTERS}
      >
        <AgentInterface.Sidebar>
          <div className="openui-agent-sidebar-actions">
            <AgentInterface.SidebarHeader
              agentName={
                <span
                  className="wayfarer-agent-name"
                  style={{ display: "inline-flex", alignItems: "center", gap: 9 }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 24,
                      height: 24,
                      borderRadius: 8,
                      background: mode === "dark" ? "#f4f4f5" : "#18181b",
                      color: mode === "dark" ? "#18181b" : "#fafafa",
                    }}
                  >
                    <Smartphone size={14} strokeWidth={2.2} aria-hidden />
                  </span>
                  <span
                    className="wayfarer-agent-name__label"
                    style={{ fontSize: 15, fontWeight: 620, letterSpacing: "-0.01em" }}
                  >
                    HOS7
                  </span>
                </span>
              }
            />
            <div className="openui-agent-sidebar-primary-actions">
              <NewChatButtonZh />
            </div>
          </div>
          <AgentInterface.SidebarContent>
            <ThreadListZh />
          </AgentInterface.SidebarContent>
          <AgentInterface.SidebarFooter>
            <AgentInterface.ThemeModeToggle mode={mode} onModeChange={setPreference} />
          </AgentInterface.SidebarFooter>
        </AgentInterface.Sidebar>
        <AgentInterface.MobileHeader
          agentName=""
          logo={
            <ModelSwitcher
              models={MODEL_OPTIONS}
              value={selectedModel}
              onValueChange={setSelectedModel}
            />
          }
        />
        <AgentInterface.ThreadHeader
          showChatTitle={false}
          start={
            <ModelSwitcher
              models={MODEL_OPTIONS}
              value={selectedModel}
              onValueChange={setSelectedModel}
            />
          }
        />
        <AgentInterface.Welcome
          className="openui-agent-welcome-screen--with-composer"
          glowAnimation
        >
          <WelcomeHeader />
          <WelcomeBody />
        </AgentInterface.Welcome>
        <AgentInterface.Composer placeholder="说点什么…" />
        <ThreadPersist storage={localStorageChat} enabled={!cloudHistory} />
      </AgentInterface>
    </ThemeProvider>
  );
}
