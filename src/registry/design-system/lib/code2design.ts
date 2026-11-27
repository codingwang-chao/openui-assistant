/** 紧凑 JSON → UTF-8 Base64 → `octoai-c2d-data-*`（与 skills/05-design-interoperability/code2design 一致） */
export function encodeOctoaiC2d(
  tagName: string,
  attributes: Record<string, unknown>,
): string {
  const json = JSON.stringify({ tagName, attributes })
  const bytes = new TextEncoder().encode(json)
  let binary = ""
  for (const i of bytes) binary += String.fromCharCode(i)
  return `octoai-c2d-data-${btoa(binary)}`
}

const isC2dBuild =
  (typeof globalThis !== "undefined" &&
    (globalThis as { __C2D_BUILD__?: boolean }).__C2D_BUILD__ === true)

/** page-build / SSR 预渲染时写入 DOM class（skills/05-design-interoperability/code2design） */
export function c2dClass(
  tagName: string,
  attributes: Record<string, unknown>,
): string | undefined {
  if (!isC2dBuild) return undefined
  // Filter out undefined and null values to keep the encoded JSON clean
  const filtered: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(attributes)) {
    if (v !== undefined && v !== null) filtered[k] = v
  }
  return encodeOctoaiC2d(tagName, filtered)
}
