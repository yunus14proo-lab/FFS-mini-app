// ============================================================
// Oddiy structured logger — tashqi bog'liqliksiz
// ============================================================

type Level = "debug" | "info" | "warn" | "error";

const ICONS: Record<Level, string> = {
  debug: "·",
  info: "i",
  warn: "!",
  error: "x",
};

function write(level: Level, scope: string, message: string, meta?: unknown): void {
  const time = new Date().toISOString().slice(11, 19);
  const head = `${time} ${ICONS[level]} [${scope}] ${message}`;

  const stream = level === "error" || level === "warn" ? console.error : console.log;

  if (meta === undefined) {
    stream(head);
    return;
  }
  stream(head, typeof meta === "string" ? meta : JSON.stringify(meta));
}

export function createLogger(scope: string) {
  return {
    debug: (message: string, meta?: unknown) => write("debug", scope, message, meta),
    info: (message: string, meta?: unknown) => write("info", scope, message, meta),
    warn: (message: string, meta?: unknown) => write("warn", scope, message, meta),
    error: (message: string, meta?: unknown) => write("error", scope, message, meta),
  };
}

export type Logger = ReturnType<typeof createLogger>;
