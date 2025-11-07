import path from "path";
import { log } from "../utils/log.js";

export function videoAccessHandler(req, res) {
  try {
    log("Serving /public/video-content.html");
    res.sendFile(path.join(process.cwd(), "public", "video-content.html"));
  } catch (err) {
    log(`Error: ${err.message}`);
    res.status(500).json({ error: "Failed to serve premium content" });
  }
}
