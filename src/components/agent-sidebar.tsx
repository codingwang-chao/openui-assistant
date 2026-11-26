"use client";

import { useThreadList } from "@openuidev/react-headless";
import { Button, IconButton, Input, useNav } from "@openuidev/react-ui";
import { EllipsisIcon, MessageCircle, PencilIcon, SquarePen, Trash2Icon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * 侧边栏是库里唯一写死英文的区域（New Chat / Threads / Rename / Delete），
 * 而 `AgentInterface` 没有提供文案覆盖接口。所以这里沿用库自带的类名重建
 * 同一套 DOM，样式和布局仍然由 @openuidev/react-ui 的 CSS 决定。
 */

export function NewChatButtonZh() {
  const switchToNewThread = useThreadList((s) => s.switchToNewThread);
  const isNewChatActive = useThreadList((s) => !s.selectedThreadId);
  const { navigate } = useNav();

  return (
    <button
      type="button"
      aria-label="新对话"
      title="新对话"
      className={`wayfarer-new-chat openui-agent-new-chat-button${
        isNewChatActive ? " openui-agent-new-chat-button--selected" : ""
      }`}
      onClick={() => {
        switchToNewThread();
        navigate(undefined);
      }}
    >
      <div className="openui-agent-new-chat-button__icon" aria-hidden="true">
        <SquarePen size="1em" />
      </div>
      <div className="openui-agent-new-chat-button__label">新对话</div>
    </button>
  );
}

export function ThreadListZh() {
  const threads = useThreadList((s) => s.threads);
  const isLoadingThreads = useThreadList((s) => s.isLoadingThreads);
  const selectedThreadId = useThreadList((s) => s.selectedThreadId);
  const loadThreads = useThreadList((s) => s.loadThreads);

  // 默认的 ThreadList 在挂载时拉一次列表；换成自定义列表后要自己触发。
  useEffect(() => {
    loadThreads();
  }, [loadThreads]);

  // 首次加载时留白，避免先闪一行“对话”再出现内容。
  if (isLoadingThreads && threads.length === 0) return null;

  return (
    <div className="openui-agent-thread-list">
      <div className="openui-agent-thread-list-content">
        {threads.length > 0 && <div className="openui-agent-thread-list-group">对话</div>}
        {threads.map((thread) => (
          <ThreadRow
            key={thread.id}
            id={thread.id}
            title={thread.title}
            selected={selectedThreadId === thread.id}
          />
        ))}
      </div>
    </div>
  );
}

function ThreadRow({ id, title, selected }: { id: string; title: string; selected: boolean }) {
  const selectThread = useThreadList((s) => s.selectThread);
  const deleteThread = useThreadList((s) => s.deleteThread);
  const { navigate } = useNav();
  const [menuOpen, setMenuOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);

  // 点击菜单外的地方收起菜单。
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rowRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [menuOpen]);

  return (
    <div
      ref={rowRef}
      className={`openui-agent-thread-button${selected ? " openui-agent-thread-button--selected" : ""}${
        menuOpen ? " openui-agent-thread-button--actions-open" : ""
      }`}
    >
      <button
        type="button"
        className="openui-agent-thread-button-title"
        onClick={() => {
          selectThread(id);
          navigate(undefined);
        }}
      >
        <MessageCircle className="openui-agent-thread-button-icon" size="1em" aria-hidden="true" />
        <span className="openui-agent-thread-button-label">{title}</span>
      </button>
      <IconButton
        className="openui-agent-thread-button-dropdown-trigger"
        icon={<EllipsisIcon size="1em" />}
        size="2-extra-small"
        variant="tertiary"
        aria-label="会话操作"
        onClick={() => setMenuOpen((open) => !open)}
      />
      {menuOpen && (
        <div
          className="openui-agent-thread-button-dropdown-menu"
          style={{ position: "absolute", top: "calc(100% - 4px)", right: 0 }}
        >
          <Button
            className="openui-agent-thread-button-dropdown-menu-item"
            iconLeft={<PencilIcon size="1em" />}
            size="extra-small"
            variant="tertiary"
            onClick={() => {
              setMenuOpen(false);
              setRenameOpen(true);
            }}
          >
            重命名
          </Button>
          <Button
            buttonType="destructive"
            className="openui-agent-thread-button-dropdown-menu-item"
            iconLeft={<Trash2Icon size="1em" />}
            size="extra-small"
            variant="tertiary"
            onClick={() => {
              setMenuOpen(false);
              deleteThread(id);
            }}
          >
            删除
          </Button>
        </div>
      )}
      {renameOpen && <RenameDialog threadId={id} onClose={() => setRenameOpen(false)} />}
    </div>
  );
}

function RenameDialog({ threadId, onClose }: { threadId: string; onClose: () => void }) {
  const thread = useThreadList((s) => s.threads.find((t) => t.id === threadId));
  const updateThread = useThreadList((s) => s.updateThread);
  const [title, setTitle] = useState(thread?.title ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const trimmed = title.trim();
  const canSave = !!thread && trimmed.length > 0 && trimmed !== thread.title;

  return (
    <>
      <div className="openui-agent-rename-dialog__overlay" onClick={onClose} />
      <div className="openui-agent-rename-dialog" role="dialog" aria-modal="true" aria-label="重命名对话">
        <form
          className="openui-agent-rename-dialog__form"
          onSubmit={(event) => {
            event.preventDefault();
            if (canSave && thread) updateThread({ ...thread, title: trimmed });
            onClose();
          }}
        >
          <h2 className="openui-agent-rename-dialog__title">重命名对话</h2>
          <Input
            ref={inputRef}
            className="openui-agent-rename-dialog__input"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-label="对话标题"
            placeholder="对话标题"
          />
          <div className="openui-agent-rename-dialog__actions">
            <Button type="button" variant="tertiary" size="small" onClick={onClose}>
              取消
            </Button>
            <Button type="submit" variant="primary" size="small" disabled={!canSave}>
              保存
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
