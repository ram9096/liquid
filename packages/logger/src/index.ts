import pino, { type Logger } from "pino";

export function createLogger(
  service: string,
  level: string = "info"
): Logger {
  return pino({
    name: service,
    level,
    base: {
      service
    },
    timestamp: pino.stdTimeFunctions.isoTime
  });
}