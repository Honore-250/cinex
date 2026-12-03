import { Router } from "express";

const router = Router();
const events: Array<{ type: string; country: string; at: number }> = [];
const MAX_EVENTS = 5000;

// Lightweight operational logging only. Ad activation, campaigns and reporting
// are managed directly in each advertising provider's dashboard.
router.post("/ad-events", (req, res) => {
  const type = String(req.body?.type || "");
  if (!["movie-start", "ad-request", "ad-start", "ad-complete", "ad-error"].includes(type)) {
    return res.status(400).json({ error: "Invalid event type" });
  }
  const countryHeader = String(req.headers["cf-ipcountry"] || "").toUpperCase();
  const country = /^[A-Z]{2}$/.test(countryHeader) ? countryHeader : "Unknown";
  events.push({ type, country, at: Date.now() });
  if (events.length > MAX_EVENTS) events.splice(0, events.length - MAX_EVENTS);
  res.status(202).json({ accepted: true });
});

export default router;
