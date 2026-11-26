"use client";

import { useCallback, useEffect, useState } from "react";

import { DEFAULT_MODEL, MODEL_OPTIONS } from "@/lib/models";

// 选中的模型会保存到 localStorage，因此刷新页面后仍然保留。
const MODEL_STORAGE_KEY = "openui-cloud:selected-model";

export function getPersistedModel(): string {
  if (typeof window === "undefined") return DEFAULT_MODEL;
  try {
    const saved = window.localStorage.getItem(MODEL_STORAGE_KEY);
    if (saved && MODEL_OPTIONS.some((option) => option.id === saved)) {
      return saved;
    }
  } catch {
    // 忽略存储失败（隐私模式、配额不足、存储被禁用）。
  }
  return DEFAULT_MODEL;
}

// 类似 useState，但该值在刷新后仍会被记住。
export function usePersistedModel(): readonly [string, (model: string) => void] {
  const [model, setModel] = useState(DEFAULT_MODEL);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setModel(getPersistedModel());
  }, []);

  // 更新模型并把新选择保存到 localStorage。
  const selectModel = useCallback((next: string) => {
    setModel(next);
    try {
      window.localStorage.setItem(MODEL_STORAGE_KEY, next);
    } catch {
      // 忽略存储失败（隐私模式、配额不足、存储被禁用）。
    }
  }, []);

  return [model, selectModel] as const;
}
