import type { Request, Response } from "express";

/**
 * Minimal Server-Sent-Events helper powering the platform's streaming-first
 * surfaces (live feeds, payment streams, governance tallies).
 */
export class SseChannel {
  private clients = new Set<Response>();

  subscribe(req: Request, res: Response) {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.write(`event: ready\ndata: {}\n\n`);
    this.clients.add(res);

    const heartbeat = setInterval(() => res.write(`: ping\n\n`), 15000);
    req.on("close", () => {
      clearInterval(heartbeat);
      this.clients.delete(res);
      res.end();
    });
  }

  emit(event: string, data: unknown) {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const client of this.clients) client.write(payload);
  }

  get size() {
    return this.clients.size;
  }
}
