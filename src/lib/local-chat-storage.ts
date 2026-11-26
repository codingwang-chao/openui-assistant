/**
 * 浏览器本地的对话存储（localStorage）。
 *
 * 没有 `THESYS_API_KEY` 时，`AgentInterface` 会退回 `@openuidev/react-headless`
 * 自带的内存存储，刷新页面线程和消息就全丢了。这里实现一个 `ChatStorage`，
 * 把线程索引和每个线程的消息写进 localStorage。
 *
 * 注意：`ChatStorage` 本身没有「保存消息」的方法——OpenUI Cloud 版把消息存在
 * 服务端的生成平面，客户端只负责读。所以这里额外暴露 `saveMessages()`，由
 * `<ThreadPersist />` 在消息变化时调用。
 *
 * 存储布局：
 * - `hos7-chat:threads:v1`           → Thread[]
 * - `hos7-chat:messages:v1:<id>`     → Message[]
 * - `hos7-chat:last-thread:v1`       → 上次打开的线程 id
 */
import type { ChatStorage, Message, Thread, UserMessage } from "@openuidev/react-headless";

const THREADS_KEY = "hos7-chat:threads:v1";
const LAST_THREAD_KEY = "hos7-chat:last-thread:v1";
const MESSAGES_PREFIX = "hos7-chat:messages:v1:";

/** 线程标题取首条用户消息的前 60 个字符，与 Cloud 版一致。 */
const TITLE_MAX = 60;

export interface LocalChatStorage extends ChatStorage {
  /** 覆盖某条线程的全部消息；`ThreadPersist` 在对话变化时调用。 */
  saveMessages(threadId: string, messages: Message[]): void;
  /** 线程索引里是否存在这条线程。 */
  getThread(threadId: string): Thread | null;
  /** 上次打开的线程 id；没有则为 null。 */
  getLastThreadId(): string | null;
}

const messagesKey = (threadId: string) => `${MESSAGES_PREFIX}${threadId}`;

let cachedStore: Storage | null | undefined;
let quotaWarned = false;

/** localStorage 在隐私模式或被禁用时会抛错，探测一次后缓存结果。 */
function store(): Storage | null {
  if (typeof window === "undefined") return null;
  if (cachedStore !== undefined) return cachedStore;
  try {
    const probe = "hos7-chat:probe";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    cachedStore = window.localStorage;
  } catch {
    cachedStore = null;
  }
  return cachedStore;
}

function readJson<T>(key: string, fallback: T): T {
  const target = store();
  if (!target) return fallback;
  try {
    const raw = target.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  const target = store();
  if (!target) return;
  try {
    target.setItem(key, JSON.stringify(value));
  } catch (error) {
    // 配额满了就放弃这一轮，不影响正在进行的对话。
    if (!quotaWarned) {
      quotaWarned = true;
      console.warn("[local-chat-storage] 写入 localStorage 失败，对话可能无法保存。", error);
    }
  }
}

function isThread(value: unknown): value is Thread {
  if (typeof value !== "object" || value === null) return false;
  const thread = value as Partial<Thread>;
  return typeof thread.id === "string" && typeof thread.title === "string";
}

function readThreads(): Thread[] {
  const threads = readJson<unknown>(THREADS_KEY, []);
  return Array.isArray(threads) ? threads.filter(isThread) : [];
}

/** `createdAt` 可以是字符串或毫秒数，统一成毫秒再排序。 */
function timeOf(thread: Thread): number {
  return typeof thread.createdAt === "number" ? thread.createdAt : Date.parse(thread.createdAt) || 0;
}

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function titleOf(firstMessage: UserMessage): string {
  const content = firstMessage.content;
  let text = "";
  if (typeof content === "string") {
    text = content;
  } else if (Array.isArray(content)) {
    for (const part of content) {
      const candidate = part as { type?: string; text?: string };
      if (candidate.type === "text" && typeof candidate.text === "string" && candidate.text.trim()) {
        text = candidate.text;
        break;
      }
    }
  }
  text = text.replace(/\s+/g, " ").trim();
  return (text || "新对话").slice(0, TITLE_MAX);
}

export function createLocalChatStorage(): LocalChatStorage {
  return {
    thread: {
      /** 一次返回全部线程（新的在前）；本地数据量小，不做分页。 */
      async listThreads(cursor) {
        if (cursor) return { threads: [] };
        const threads = readThreads().sort((a, b) => timeOf(b) - timeOf(a));
        return { threads };
      },

      async createThread(firstMessage) {
        const created: Thread = {
          id: newId(),
          title: titleOf(firstMessage),
          createdAt: new Date().toISOString(),
        };
        writeJson(THREADS_KEY, [created, ...readThreads()]);
        writeJson(messagesKey(created.id), [{ ...firstMessage, id: firstMessage.id || newId() }]);
        return created;
      },

      async getMessages(threadId) {
        const messages = readJson<unknown>(messagesKey(threadId), []);
        return Array.isArray(messages) ? (messages as Message[]) : [];
      },

      async updateThread(thread) {
        const threads = readThreads();
        const existing = threads.find((candidate) => candidate.id === thread.id);
        const merged: Thread = existing ? { ...existing, ...thread } : { ...thread };
        const next = existing
          ? threads.map((candidate) => (candidate.id === thread.id ? merged : candidate))
          : [merged, ...threads];
        writeJson(THREADS_KEY, next);
        return merged;
      },

      async deleteThread(id) {
        writeJson(
          THREADS_KEY,
          readThreads().filter((thread) => thread.id !== id),
        );
        store()?.removeItem(messagesKey(id));
        if (readJson<string | null>(LAST_THREAD_KEY, null) === id) {
          store()?.removeItem(LAST_THREAD_KEY);
        }
      },
    },

    saveMessages(threadId, messages) {
      if (!threadId || messages.length === 0) return;
      writeJson(messagesKey(threadId), messages);
      writeJson(LAST_THREAD_KEY, threadId);
    },

    getThread(threadId) {
      return readThreads().find((thread) => thread.id === threadId) ?? null;
    },

    getLastThreadId() {
      const id = readJson<unknown>(LAST_THREAD_KEY, null);
      return typeof id === "string" && id ? id : null;
    },
  };
}
