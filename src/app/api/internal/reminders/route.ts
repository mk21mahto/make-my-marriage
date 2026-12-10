import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization");
  const expected = process.env.CRON_SECRET;

  if (!expected || authorization !== `Bearer ${expected}`) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Invalid scheduled-job credentials." } },
      { status: 401 },
    );
  }

  return NextResponse.json({ success: true, data: { status: "scheduled-processing-scaffold" } });
}
