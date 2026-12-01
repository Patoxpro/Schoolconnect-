import http from "node:http";
import pino from "pino";
import { Server } from "socket.io";
import { createApp } from "./app.js";
import { config } from "./config.js";

const app = createApp();
const logger = pino();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true, credentials: true } });

io.on("connection", (socket) => {
  socket.on("disconnect", () => undefined);
});

server.listen(config.PORT, "0.0.0.0", () => {
  logger.info({ port: config.PORT }, "SchoolConnect API listening");
});

async function shutdown(signal: string) {
  logger.info({ signal }, "Server shutdown requested");
  await new Promise<void>((resolve) => io.close(() => resolve()));
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.once("SIGTERM", () => void shutdown("SIGTERM"));
process.once("SIGINT", () => void shutdown("SIGINT"));
