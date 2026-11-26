import { envOr, requiredEnv } from "@/lib/env";
import { NextResponse } from "next/server";

/**
 * 签发浏览器用于存储平面的短期 fct_ 令牌。
 * 令牌自带作用域：存储调用会锁定到它的 user_id/app_id。
 * 对于多用户应用，请在此处从服务端的鉴权会话中推导 user_id
 * ——绝不能从请求体中获取。
 */
export async function POST() {
  if (!process.env.THESYS_API_KEY) {
    return NextResponse.json(
      {
        error: {
          message:
            "THESYS_API_KEY is not set. Run `npx @openuidev/cli@latest generate-api-key` in the project, then restart the dev server.",
        },
      },
      { status: 503 },
    );
  }

  const appId = process.env.APP_ID;
  const upstream = await fetch(`https://api.thesys.dev/v1/frontend-tokens`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${requiredEnv("THESYS_API_KEY")}`,
    },
    body: JSON.stringify({
      user_id: envOr("DEMO_USER_ID", "demo-user"),
      ...(appId ? { app_id: appId } : {}),
    }),
  });

  if (!upstream.ok) {
    const errText = await upstream
      .text()
      .catch(() => "There was an error in the response from the upstream service.");
    console.error("[frontend-token] mint failed:", upstream.status, errText);
    return NextResponse.json({ error: { message: errText } }, { status: upstream.status });
  }

  const { token, expires_at } = (await upstream.json()) as { token: string; expires_at: number };
  return NextResponse.json({ token, expires_at });
}
