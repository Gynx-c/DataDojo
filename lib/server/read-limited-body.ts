import "server-only";

/**
 * Read a request body as text, stopping as soon as it exceeds maxBytes.
 * Returns { tooLarge: true } instead of buffering an oversized body.
 */
export async function readLimitedBody(
  request: Request,
  maxBytes: number,
): Promise<{ body: string } | { tooLarge: true }> {
  const reader = request.body?.getReader();
  if (!reader) return { body: "" };

  const decoder = new TextDecoder();
  let body = "";
  let byteLength = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) return { body: body + decoder.decode() };
    byteLength += value.byteLength;
    if (byteLength > maxBytes) {
      await reader.cancel().catch(() => undefined);
      return { tooLarge: true };
    }
    body += decoder.decode(value, { stream: true });
  }
}
