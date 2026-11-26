import "@openuidev/react-ui/styles/index.css";

import CloudChat from "@/components/cloud-chat";

export const dynamic = "force-dynamic";

export default function Page() {
  // 有 Thesys key 时会话存在 OpenUI Cloud；没有时退回浏览器本地存储，
  // 刷新后历史仍在。
  return <CloudChat cloudHistory={Boolean(process.env.THESYS_API_KEY)} />;
}
