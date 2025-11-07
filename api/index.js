import express from "express";
import dotenv from "dotenv";
import path from "path";
import serverless from "serverless-http";
import { log } from "../utils/log.js";
import { videoAccessHandler } from "../handlers/videoAccessHandler.js";

dotenv.config();
const app = express();

app.use(express.json());
app.use(express.static(path.join(process.cwd(), "public")));

// Always-allow middleware (no payment flow; redirect-only as requested)
function paymentMiddleware() {
  return (req, res, next) => next();
}
app.use(paymentMiddleware());

app.get("/authenticate", (req, res) => {
  log("Auth OK -> redirect to /video-content");
  return res.redirect("/video-content");
});

app.get("/video-content", videoAccessHandler);

app.get("/", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public", "index.html"));
});

app.use((_, res) => res.status(404).json({ error: "Route not found" }));

// Vercel serverless export
const handler = serverless(app);
export default handler;

// Local dev (optional)
const PORT = process.env.PORT || 4021;
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => console.log(`Local: http://localhost:${PORT}`));
}
