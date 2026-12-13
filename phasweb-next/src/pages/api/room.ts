import type { NextApiRequest, NextApiResponse } from "next";
import { handle } from "../../lib/rooms";

export default function room(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST" || req.headers["content-type"]?.split(";")[0] !== "application/json")
    return res.status(400).end();
  try {
    res.json(handle(req.body));
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : "Invalid request" });
  }
}
export const config = { api: { bodyParser: { sizeLimit: "8kb" } } };
