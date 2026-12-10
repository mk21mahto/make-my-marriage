import { NextResponse } from "next/server";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return NextResponse.json({
    success: false,
    error: { code: "NOT_IMPLEMENTED", message: `RSVP lookup is not implemented yet: ${token}` },
  }, { status: 501 });
}

export async function POST() {
  return NextResponse.json(
    { success: false, error: { code: "NOT_IMPLEMENTED", message: "RSVP submission is not implemented yet." } },
    { status: 501 },
  );
}
