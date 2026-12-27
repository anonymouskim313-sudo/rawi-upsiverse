import { createHash, randomUUID, timingSafeEqual } from "node:crypto"
import type { Config } from "@netlify/functions"
import { FASA, senarai, stor, type Papan, type Tugasan } from "../../lib/data.mts"

const cincang = (s: string) => createHash("sha256").update(s).digest()
const gagal = (ralat: string, status: number) => Response.json({ ralat }, { status })

export default async (req: Request) => {
  const kunci = Netlify.env.get("ADMIN_KEY")
  if (!kunci) return gagal("ADMIN_KEY belum ditetapkan di Netlify.", 503)
  if (!timingSafeEqual(cincang(req.headers.get("x-kunci") ?? ""), cincang(kunci))) return gagal("Kunci admin salah.", 401)

  let b: any
  try { b = await req.json() } catch { return gagal("Permintaan tidak sah.", 400) }
  if (b?.aksi === "semak") return Response.json({ ok: true })

  if (b?.papan !== "tugas" && b?.papan !== "upsi") return gagal("Papan tidak sah.", 400)
  const papan: Papan = b.papan
  let t: Tugasan

  if (b.aksi === "tambah") {
    const kerja = String(b.kerja ?? "").trim().slice(0, 140)
    const fasa = Number(b.fasa)
    if (!kerja) return gagal("Tulis nama tugasan dahulu.", 400)
    if (!Number.isInteger(fasa) || fasa < 1 || fasa > FASA[papan]) return gagal("Peringkat tidak sah.", 400)
    if (!["Game", "Novel", "Bersama", "Cadangan"].includes(b.track)) return gagal("Kategori tidak sah.", 400)
    t = { id: `x${Date.now()}-${randomUUID().slice(0, 8)}`, kerja, fasa, track: b.track, status: "belum" }
  } else {
    const lama = (await senarai(papan)).find((x) => x.id === b.id)
    if (!lama) return gagal("Tugasan tidak dijumpai.", 404)
    if (b.aksi === "status" && ["belum", "jalan", "siap"].includes(b.status)) t = { ...lama, status: b.status }
    else if (b.aksi === "padam") t = { ...lama, padam: true }
    else return gagal("Tindakan tidak sah.", 400)
  }
  await stor().setJSON(`${papan}/${t.id}`, t)
  return Response.json({ ok: true })
}

export const config: Config = {
  path: "/api/simpan",
  method: "POST",
  rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ["ip", "domain"] },
}
