import type { Config } from "@netlify/functions"
import { senarai } from "../../lib/data.mts"

export default async () => {
  const [tugas, upsi] = await Promise.all([senarai("tugas"), senarai("upsi")])
  return Response.json({ tugas, upsi }, { headers: { "cache-control": "no-store" } })
}

export const config: Config = { path: "/api/tugasan", method: "GET" }
