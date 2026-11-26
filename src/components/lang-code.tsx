"use client";

import { Check, ChevronDown, Code2, Copy } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

/**
 * 生成结果下方的 OpenUI Lang 源码面板，默认收起。
 *
 * 代码按行原样显示（不解析、不高亮），可以整段复制；流式生成时标题右侧显示
 * 「生成中…」，展开后能看到代码实时变长。
 */
export function LangCode({ program, streaming = false }: { program: string; streaming?: boolean }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | null>(null);

  const lineCount = useMemo(() => program.split("\n").length, [program]);

  // 卸载时清掉复制的重置计时器。
  useEffect(() => {
    return () => {
      if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(program);
      setCopied(true);
      if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // 剪贴板不可用时不提示，用户可以展开后手动选中。
    }
  };

  return (
    <div className="hos7-lang">
      <button
        type="button"
        className="hos7-lang__toggle"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Code2 size={13} strokeWidth={2} aria-hidden />
        <span className="hos7-lang__title">OpenUI Lang 代码</span>
        <span className="hos7-lang__meta">
          {streaming ? "生成中…" : `${lineCount} 行`}
        </span>
        <ChevronDown className="hos7-lang__chevron" size={13} strokeWidth={2} aria-hidden />
      </button>
      {open && (
        <div className="hos7-lang__panel">
          <div className="hos7-lang__bar">
            <span>openui-lang</span>
            <button
              type="button"
              className="hos7-lang__copy"
              onClick={copy}
              aria-label="复制 OpenUI Lang 代码"
            >
              {copied ? <Check size={12} strokeWidth={2.2} aria-hidden /> : <Copy size={12} strokeWidth={2} aria-hidden />}
              {copied ? "已复制" : "复制"}
            </button>
          </div>
          <pre className="hos7-lang__code">
            <code>{program}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
