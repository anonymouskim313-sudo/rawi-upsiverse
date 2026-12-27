import { getStore } from "@netlify/blobs"

export type Tugasan = { id: string; kerja: string; fasa: number; track: string; status: string; padam?: boolean }
export type Papan = "tugas" | "upsi"

// Senarai asal. Perubahan disimpan dalam Netlify Blobs dan mengatasi senarai ini.
export const ASAL: Record<Papan, Tugasan[]> = {
  "tugas": [
    {
      "id": "t01",
      "kerja": "Master plan (10 bahagian)",
      "fasa": 1,
      "track": "Novel",
      "status": "siap"
    },
    {
      "id": "t02",
      "kerja": "Keputusan asas: protagonis, fantasi, pembaca",
      "fasa": 1,
      "track": "Bersama",
      "status": "siap"
    },
    {
      "id": "t03",
      "kerja": "Draf fail fakta Siri 1 (Nafi' & Abu Ja'far)",
      "fasa": 1,
      "track": "Novel",
      "status": "siap"
    },
    {
      "id": "t04",
      "kerja": "Semakan sumber muktabar Siri 1",
      "fasa": 1,
      "track": "Novel",
      "status": "belum"
    },
    {
      "id": "t05",
      "kerja": "Fail Rujukan Sejarah (10 imam)",
      "fasa": 1,
      "track": "Bersama",
      "status": "jalan"
    },
    {
      "id": "t06",
      "kerja": "Master Timeline & peta lokasi",
      "fasa": 1,
      "track": "Bersama",
      "status": "belum"
    },
    {
      "id": "t07",
      "kerja": "Pembangunan game open-world",
      "fasa": 2,
      "track": "Game",
      "status": "jalan"
    },
    {
      "id": "t08",
      "kerja": "Game Narrative Design Document (induk canon)",
      "fasa": 2,
      "track": "Game",
      "status": "belum"
    },
    {
      "id": "t09",
      "kerja": "Buku Induk Dunia",
      "fasa": 2,
      "track": "Bersama",
      "status": "belum"
    },
    {
      "id": "t10",
      "kerja": "Profil Watak",
      "fasa": 2,
      "track": "Bersama",
      "status": "belum"
    },
    {
      "id": "t11",
      "kerja": "Buku Induk Siri (10 jilid)",
      "fasa": 3,
      "track": "Novel",
      "status": "belum"
    },
    {
      "id": "t12",
      "kerja": "Glosari istilah",
      "fasa": 3,
      "track": "Bersama",
      "status": "belum"
    },
    {
      "id": "t13",
      "kerja": "Outline bab Jilid 1",
      "fasa": 4,
      "track": "Novel",
      "status": "belum"
    },
    {
      "id": "t14",
      "kerja": "Draf awal Jilid 1",
      "fasa": 4,
      "track": "Novel",
      "status": "belum"
    },
    {
      "id": "t15",
      "kerja": "Padanan game dan novel (quest, codex, peristiwa)",
      "fasa": 5,
      "track": "Bersama",
      "status": "belum"
    },
    {
      "id": "t16",
      "kerja": "Semakan pakar Qiraat, ujian pembaca & pemain",
      "fasa": 6,
      "track": "Bersama",
      "status": "belum"
    }
  ],
  "upsi": [
    {
      "id": "u01",
      "fasa": 1,
      "track": "Game",
      "kerja": "Bina peta 3D",
      "status": "jalan"
    },
    {
      "id": "u02",
      "fasa": 1,
      "track": "Game",
      "kerja": "Rondaan bebas dalam peta",
      "status": "jalan"
    },
    {
      "id": "u03",
      "fasa": 2,
      "track": "Game",
      "kerja": "Akses masuk ke bangunan",
      "status": "belum"
    },
    {
      "id": "u04",
      "fasa": 2,
      "track": "Cadangan",
      "kerja": "Pilih satu bangunan sebagai percubaan pertama",
      "status": "belum"
    },
    {
      "id": "u05",
      "fasa": 3,
      "track": "Game",
      "kerja": "Akses galeri-galeri rasmi",
      "status": "belum"
    },
    {
      "id": "u06",
      "fasa": 3,
      "track": "Cadangan",
      "kerja": "Dapatkan kebenaran dan bahan rasmi daripada pihak galeri",
      "status": "belum"
    },
    {
      "id": "u07",
      "fasa": 4,
      "track": "Game",
      "kerja": "Dekatkan pengalaman game dengan UPSILive",
      "status": "belum"
    },
    {
      "id": "u08",
      "fasa": 4,
      "track": "Cadangan",
      "kerja": "Ujian rondaan bersama pelajar UPSI",
      "status": "belum"
    }
  ]
}

export const FASA: Record<Papan, number> = { tugas: 6, upsi: 4 }

export const stor = () => getStore({ name: "rawi-tugasan", consistency: "strong" })

export async function senarai(papan: Papan): Promise<Tugasan[]> {
  const s = stor()
  const { blobs } = await s.list({ prefix: `${papan}/` })
  const ubah = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" }) as Promise<Tugasan | null>))
  const peta = new Map(ASAL[papan].map((t) => [t.id, t]))
  for (const t of ubah) if (t) peta.set(t.id, t)
  return [...peta.values()].filter((t) => !t.padam)
}
