// api/index.js
import express from "express";
import dotenv from "dotenv";
import path from "path";
import serverless from "serverless-http";

// local utilities/handlers
import { log } from "../utils/log.js";
import { videoAccessHandler } from "../handlers/videoAccessHandler.js";

dotenv.config();

const app = express();

// ---------- x402 setup ----------
const network = "base-sepolia";
const facilitatorObj = { url: "https://x402.org/facilitator" };

// Try to import x402-express. If not available, use a no-op middleware
let paymentMiddleware = () => (req, res, next) => next();
try {
  const mod = await import("x402-express");
  if (mod?.paymentMiddleware) {
    paymentMiddleware = mod.paymentMiddleware;
  } else {
    console.warn("[x402] paymentMiddleware not found. Using no-op.");
  }
} catch (e) {
  console.warn("[x402] Package 'x402-express' not found. Using no-op middleware.");
}
// ---------------------------------

app.use(express.json());
app.use(express.static(path.join(process.cwd(), "public")));

// Protect GET /authenticate with x402
app.use(
  paymentMiddleware(
    process.env.WALLET_ADDRESS,
    {
      "GET /authenticate": {
        price: "$1",
        network,
      },
    },
    facilitatorObj
  )
);

// Simple request logging
app.use((req, res, next) => {
  const start = Date.now();
  log(`${req.method} ${req.url}`);
  res.on("finish", () => {
    log(`${req.method} ${req.url} -> ${res.statusCode} (${Date.now() - start}ms)`);
  });
  next();
});

// Routes
app.get("/authenticate", (req, res) => {
  log("Payment verified. Redirecting to /video-content");
  return res.redirect("/video-content");
});

app.get("/video-content", videoAccessHandler);

app.get("/", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public", "index.html"));
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ----- Export for Vercel (serverless) -----
const handler = serverless(app);
export default handler;

// ----- Local dev (optional) -----
const PORT = process.env.PORT || 4021;
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    log(`Local server running at http://localhost:${PORT}`);
  });
}
