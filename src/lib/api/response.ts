export function successResponse<T>(data: T, init?: ResponseInit) {
  return Response.json({ success: true, data }, init);
}

export function errorResponse(code: string, message: string, status: number) {
  return Response.json({ success: false, error: { code, message } }, { status });
}
