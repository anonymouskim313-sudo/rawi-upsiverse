import * as T from 'three'

const senyap = matchMedia('(prefers-reduced-motion: reduce)')
const V = (x, y, z) => new T.Vector3(x, y, z)
const rawak = ((s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646)(77)

function cahayaTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r; g.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(c)
}
const TEX = cahayaTex()
const glow = (warna, saiz, op = 1) => {
  const s = new T.Sprite(new T.SpriteMaterial({ map: TEX, color: warna, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false }))
  s.scale.setScalar(saiz); return s
}

// Satu pentas = satu kanvas. Hanya dilukis apabila kelihatan pada skrin.
function pentas(kotak, bina) {
  let r
  try { r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }) } catch { return }
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75))
  r.toneMapping = T.ACESFilmicToneMapping
  r.outputColorSpace = T.SRGBColorSpace
  const kanvas = r.domElement
  kanvas.setAttribute('role', 'img'); kanvas.setAttribute('aria-label', kotak.dataset.label)
  kotak.prepend(kanvas)
  const S = new T.Scene(), K = new T.PerspectiveCamera(38, 1, .1, 200)
  const tikus = new T.Vector2(0, 0), lembut = new T.Vector2(0, 0)
  const o = bina({ S, K, kotak, kanvas, r })
  let nampak = false, id = 0, lama = 0, masa = 0, w = 0, h = 0
  function saiz() {
    const nw = kotak.clientWidth, nh = kotak.clientHeight
    if (!nw || !nh || (nw === w && nh === h)) return
    w = nw; h = nh
    r.setSize(w, h, false); K.aspect = w / h
    const lebar = w > 700
    o.saiz?.(w, h, lebar)
    if (lebar) K.setViewOffset(w, h, -w * .21, 0, w, h); else K.clearViewOffset()
    K.updateProjectionMatrix()
    lukis(0)
  }
  function lukis(dt) { masa += dt; lembut.lerp(tikus, Math.min(1, dt * 4)); o.gerak(masa, dt, lembut); r.render(S, K) }
  function pusing(t) {
    id = 0
    if (!nampak || document.hidden) return
    const dt = Math.max(0, Math.min((t - lama) / 1000 || 0, .05)); lama = t
    lukis(dt)
    if (!senyap.matches || o.aktif?.()) id = requestAnimationFrame(pusing)
  }
  const mula = () => { if (!id && nampak && !document.hidden) { lama = performance.now(); id = requestAnimationFrame(pusing) } }
  new ResizeObserver(() => { saiz(); mula() }).observe(kotak)
  new IntersectionObserver(([e]) => { nampak = e.isIntersecting; mula() }).observe(kotak)
  document.addEventListener('visibilitychange', mula)
  senyap.addEventListener('change', mula)
  kotak.addEventListener('pointermove', (e) => {
    const b = kotak.getBoundingClientRect()
    tikus.set(((e.clientX - b.left) / b.width) * 2 - 1, -(((e.clientY - b.top) / b.height) * 2 - 1))
    o.tunjuk?.(tikus, e); mula()
  })
  kotak.addEventListener('pointerleave', () => { tikus.set(0, 0); o.lepas?.() })
  kanvas.addEventListener('webglcontextlost', () => kotak.classList.remove('hidup'))
  o.sedia?.({ mula, tikus })
  kotak.classList.add('hidup')
  saiz(); mula()
}

/* ---------- RAWI: gerbang dan sepuluh cahaya ---------- */
const IMAM = [['Nafi\u2019', 'Madinah'], ['Abu Ja\u2019far', 'Madinah'], ['Ibn Kathir', 'Makkah'], ['Abu \u2018Amr', 'Basrah'], ['Ibn \u2018Amir', 'Dimasyq'], ['\u2018Asim', 'Kufah'], ['Hamzah', 'Kufah'], ['al-Kisa\u2019i', 'Kufah'], ['Ya\u2019qub', 'Basrah'], ['Khalaf', 'Baghdad']]

function gerbangBentuk(l, t, tebal) {
  const garis = (p, l, t) => {
    const bahu = t * .52
    p.moveTo(-l, 0); p.lineTo(-l, bahu)
    p.bezierCurveTo(-l, t * .78, -l * .42, t * .87, 0, t)
    p.bezierCurveTo(l * .42, t * .87, l, t * .78, l, bahu)
    p.lineTo(l, 0)
  }
  const luar = new T.Shape(); garis(luar, l, t); luar.closePath()
  const dalam = new T.Path(); garis(dalam, l - tebal, t - tebal * 1.35); dalam.closePath()
  luar.holes.push(dalam)
  return luar
}

function rawi({ S, K, kotak }) {
  S.fog = new T.Fog(0x080704, 13, 30)
  S.add(new T.HemisphereLight(0xffe2a8, 0x0b0905, .55))
  const utama = new T.DirectionalLight(0xffdc9a, 2.1); utama.position.set(-5, 8, 7); S.add(utama)
  const dalam = new T.PointLight(0xffb545, 60, 24, 1.7); dalam.position.set(0, 3.4, -5.2); S.add(dalam)
  const buku = new T.PointLight(0xffcf7a, 14, 7, 1.8); buku.position.set(0, 1.9, 1.7); S.add(buku)

  const dunia = new T.Group(); S.add(dunia)
  const emas = new T.MeshStandardMaterial({ color: 0xc8932f, metalness: .72, roughness: .36 })
  const batu = new T.MeshStandardMaterial({ color: 0x2b2417, metalness: .15, roughness: .8 })
  for (let i = 0; i < 6; i++) {
    const k = 1 - i * .035, z = -i * 1.75
    const a = new T.Mesh(new T.ExtrudeGeometry(gerbangBentuk(3.05 * k, 6.5 * k, .36), { depth: .5, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 28 }), batu)
    a.position.z = z; dunia.add(a)
    const b = new T.Mesh(new T.ExtrudeGeometry(gerbangBentuk(2.76 * k, 6.12 * k, .07), { depth: .1, bevelEnabled: false, curveSegments: 28 }), emas)
    b.position.z = z + .54; dunia.add(b)
  }
  const lantai = new T.Mesh(new T.CircleGeometry(15, 48), new T.MeshStandardMaterial({ color: 0x14100a, metalness: .55, roughness: .42 }))
  lantai.rotation.x = -Math.PI / 2; lantai.position.y = -.02; dunia.add(lantai)
  const hujung = glow(0xffb84d, 9, .75); hujung.position.set(0, 3, -10.5); dunia.add(hujung)

  // Rehal dan naskhah terbuka
  const rehal = new T.Group(); rehal.position.set(0, 0, 1.75); dunia.add(rehal)
  const kayu = new T.MeshStandardMaterial({ color: 0x5b3515, roughness: .6 })
  for (const s of [-1, 1]) {
    const p = new T.Mesh(new T.BoxGeometry(1.75, .07, 1.05), kayu); p.position.y = .55; p.rotation.z = s * .62; rehal.add(p)
    const g = new T.PlaneGeometry(1.02, 1.12, 18, 1), q = g.attributes.position
    for (let i = 0; i < q.count; i++) { const x = q.getX(i) / 1.02 + .5; q.setZ(i, Math.sin(x * Math.PI) * .13 + x * .3) }
    g.computeVertexNormals()
    const c = document.createElement('canvas'); c.width = 256; c.height = 280
    const x = c.getContext('2d'); x.fillStyle = '#f2e3bd'; x.fillRect(0, 0, 256, 280)
    x.strokeStyle = '#b07d24'; x.lineWidth = 6; x.strokeRect(16, 16, 224, 248); x.lineWidth = 2; x.strokeRect(26, 26, 204, 228)
    x.fillStyle = '#6b5a38'; for (let j = 0; j < 9; j++) x.fillRect(40, 48 + j * 21, 176, 3)
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tx, side: T.DoubleSide, roughness: .85, emissive: 0x6b4a16, emissiveIntensity: .35 }))
    m.rotation.x = -Math.PI / 2; m.position.set(.51, .86, 0)
    const kump = new T.Group(); kump.add(m); if (s < 0) kump.rotation.y = Math.PI; rehal.add(kump)
  }
  const sinar = glow(0xffc764, 3.4, .5); sinar.position.set(0, 1.35, 1.75); dunia.add(sinar)

  // Sepuluh cahaya naik dari naskhah
  const titik = IMAM.map((_, i) => {
    const a = i * 1.18 + .5, t = i / 9
    return V(Math.sin(a) * (1.15 + .6 * Math.sin(t * Math.PI)), 1.85 + t * 3.3, 1.75 - t * .45 + Math.cos(a) * .5)
  })
  const lampu = titik.map((p, i) => {
    const g = new T.Group(); g.position.copy(p)
    const teras = new T.Mesh(new T.OctahedronGeometry(.115), new T.MeshStandardMaterial({ color: 0xffe4a6, emissive: 0xffb93f, emissiveIntensity: 1.6, metalness: .3, roughness: .25 }))
    teras.scale.y = 1.45
    const h = glow(0xffb547, .95, .8); g.add(teras, h)
    const s = new T.Mesh(new T.SphereGeometry(.34, 8, 6), new T.MeshBasicMaterial({ visible: false })); s.userData.i = i; g.add(s)
    dunia.add(g); return { g, teras, h, s, asal: p.clone() }
  })
  const lengkung = new T.CatmullRomCurve3([V(0, 1.15, 1.75), ...titik])
  dunia.add(new T.Mesh(new T.TubeGeometry(lengkung, 180, .011, 6), new T.MeshBasicMaterial({ color: 0xe9b949, transparent: true, opacity: .55 })))
  const utusan = [0, .5].map((f) => { const s = glow(0xfff0c4, .5, 1); s.userData.f = f; dunia.add(s); return s })

  const n = 260, pos = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) { pos[i * 3] = (rawak() - .5) * 11; pos[i * 3 + 1] = rawak() * 7; pos[i * 3 + 2] = rawak() * -9 + 4 }
  const debuG = new T.BufferGeometry(); debuG.setAttribute('position', new T.BufferAttribute(pos, 3))
  const debu = new T.Points(debuG, new T.PointsMaterial({ map: TEX, color: 0xffcf7d, size: .075, transparent: true, opacity: .65, depthWrite: false, blending: T.AdditiveBlending })); dunia.add(debu)

  const tanda = kotak.querySelector('.tanda'), sinarR = new T.Raycaster(), v = V(0, 0, 0)
  let pilih = -1, jauh = 11.5, turun = 2.75
  const cari = (t) => { sinarR.setFromCamera(t, K); const k = sinarR.intersectObjects(lampu.map((l) => l.s))[0]; pilih = k ? k.object.userData.i : -1; kotak.style.cursor = pilih < 0 ? '' : 'pointer' }
  return {
    saiz(w, h, lebar) { jauh = lebar ? 12.2 : Math.max(12.8, 10.6 / (w / h)); turun = lebar ? 2.75 : 2.45 },
    tunjuk: cari,
    lepas() { pilih = -1 },
    gerak(t, dt, m) {
      K.position.set(m.x * 1.5 + Math.sin(t * .16) * .55, 3.25 + m.y * .55, jauh); K.lookAt(0, turun, 0)
      lampu.forEach((l, i) => {
        l.g.position.y = l.asal.y + Math.sin(t * .9 + i) * .05; l.teras.rotation.y = t * .7 + i
        const s = (i === pilih ? 1.75 : 1) + Math.sin(t * 1.7 + i * .8) * .12
        l.h.scale.setScalar(.95 * s); l.teras.scale.set(i === pilih ? 1.5 : 1, i === pilih ? 2.1 : 1.45, i === pilih ? 1.5 : 1)
      })
      utusan.forEach((s) => { const f = (t * .055 + s.userData.f) % 1; lengkung.getPointAt(f, s.position); s.material.opacity = Math.sin(f * Math.PI) })
      const q = debuG.attributes.position; for (let i = 0; i < n; i++) { let y = q.getY(i) + dt * (.07 + (i % 5) * .02); if (y > 7) y = 0; q.setY(i, y) } q.needsUpdate = true
      dalam.intensity = 60 + Math.sin(t * 2.1) * 4
      if (tanda) {
        tanda.hidden = pilih < 0
        if (pilih >= 0) {
          K.updateMatrixWorld(); lampu[pilih].g.getWorldPosition(v).project(K)
          const x = (v.x + 1) / 2 * kotak.clientWidth, y = (1 - v.y) / 2 * kotak.clientHeight
          if (tanda.dataset.i !== String(pilih)) { tanda.dataset.i = pilih; tanda.replaceChildren(Object.assign(document.createElement('b'), { textContent: IMAM[pilih][0] }), Object.assign(document.createElement('small'), { textContent: IMAM[pilih][1] })) }
          tanda.style.transform = `translate(${Math.min(Math.max(x, 70), kotak.clientWidth - 70)}px,${Math.max(y - 24, 52)}px) translate(-50%,-100%)`
        }
      }
    },
  }
}

/* ---------- UPSIverse: kampus rekaan yang boleh dironda ---------- */
const G = 13 // grid jalan
// x, z, lebar, dalam, tinggi, bab
const BINA = [[1, 1, 3, 2, 2.1, 2], [5, 0, 3, 2, 3.4, 2], [9, 1, 3, 3, 1.7, 3], [1, 5, 2, 3, 2.7, 2], [10, 6, 2, 3, 2.4, 3], [5, 4, 3, 3, 4.6, 4], [1, 10, 3, 2, 1.6, 2], [6, 9, 2, 3, 2.2, 3], [10, 11, 2, 1, 1.5, 2]]

function kampus({ S, K, kotak, kanvas }) {
  S.fog = new T.Fog(0x070a05, 24, 46)
  S.add(new T.HemisphereLight(0xd8ffb0, 0x0a1206, .8))
  const suria = new T.DirectionalLight(0xe9ffc9, 1.9); suria.position.set(-7, 12, 5); S.add(suria)
  const dunia = new T.Group(); S.add(dunia)
  const D = (g) => g - (G - 1) / 2
  const mat = (c, e = 0, i = 0) => new T.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: i, roughness: .75 })
  const kot = (w, h, d, m, x, y, z, ke = dunia) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); ke.add(o); return o }
  kot(G + 1.2, .5, G + 1.2, mat(0x16200f), 0, -.3, 0)
  kot(G + 1.2, .12, G + 1.2, mat(0x334511), 0, -.62, 0)

  const sekat = Array.from({ length: G }, () => Array(G).fill(false))
  BINA.forEach(([x, z, w, d]) => { for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) sekat[x + i][z + j] = true })
  const ubin = new T.InstancedMesh(new T.BoxGeometry(.93, .05, .93), mat(0x34452a), G * G), M = new T.Matrix4(); let u = 0
  const pokok = [], calon = []
  for (let x = 0; x < G; x++) for (let z = 0; z < G; z++) if (!sekat[x][z]) {
    M.makeTranslation(D(x), -.03, D(z)); ubin.setMatrixAt(u++, M)
    if (rawak() < .3 && (x + z) % 2 && !(x === 4 && z === 7)) calon.push([x, z])
  }
  ubin.count = u; dunia.add(ubin)
  // pokok hanya ditanam jika tidak menutup laluan pemain
  const boleh = (x, z) => x >= 0 && z >= 0 && x < G && z < G && !sekat[x][z]
  function laluan(a, b) {
    const k = (p) => p[0] + p[1] * G, dari = new Map([[k(a), null]]), q = [a]
    while (q.length) {
      const p = q.shift()
      if (b && p[0] === b[0] && p[1] === b[1]) { const r = []; let c = p; while (c) { r.unshift(c); c = dari.get(k(c)) } return r }
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [p[0] + i, p[1] + j]; if (boleh(...n) && !dari.has(k(n))) { dari.set(k(n), p); q.push(n) } }
    }
    return b ? null : dari.size
  }
  const kira = () => { let c = 0; for (let x = 0; x < G; x++) for (let z = 0; z < G; z++) if (boleh(x, z)) c++; return c }
  const asalLaluan = kira() - laluan([4, 7])
  for (const [x, z] of calon) { sekat[x][z] = true; if (kira() - laluan([4, 7]) > asalLaluan) sekat[x][z] = false; else pokok.push([x, z]) }
  const daun = new T.InstancedMesh(new T.ConeGeometry(.34, .95, 7), mat(0x5c9a2e), pokok.length), batang = new T.InstancedMesh(new T.CylinderGeometry(.06, .08, .3, 6), mat(0x3a2a16), pokok.length)
  pokok.forEach(([x, z], i) => { M.makeTranslation(D(x), .72, D(z)); daun.setMatrixAt(i, M); M.makeTranslation(D(x), .15, D(z)); batang.setMatrixAt(i, M) }); dunia.add(daun, batang)

  const bangunan = BINA.map(([x, z, w, d, asal, bab]) => {
    const h = asal * .8
    const g = new T.Group(); g.position.set(D(x) + (w - 1) / 2, 0, D(z) + (d - 1) / 2); dunia.add(g)
    const dinding = mat(0x394138), bumbung = mat(0x4a5446), kaca = new T.MeshStandardMaterial({ color: 0x20261e, emissive: 0xd9ff70, emissiveIntensity: 0, roughness: .3 })
    const W = w - .34, Dd = d - .34
    kot(W, h, Dd, dinding, 0, h / 2, 0, g); kot(W + .16, .14, Dd + .16, bumbung, 0, h + .07, 0, g)
    if (bab === 3) { for (let i = 0; i < 4; i++) { const t = new T.Mesh(new T.CylinderGeometry(.09, .09, 1.25, 10), bumbung); t.position.set(-W / 2 + .25 + i * (W - .5) / 3, .62, Dd / 2 + .24); g.add(t) } kot(W, .14, .5, bumbung, 0, 1.3, Dd / 2 + .16, g) }
    if (bab === 4) { const t = new T.Mesh(new T.CylinderGeometry(.04, .1, 2.3, 8), bumbung); t.position.y = h + 1.2; g.add(t) }
    const tk = []
    for (let y = .62; y < h - .25; y += .62) {
      for (let i = -W / 2 + .4; i < W / 2 - .2; i += .56) tk.push([i, y, Dd / 2 + .01, 0], [i, y, -Dd / 2 - .01, 0])
      for (let i = -Dd / 2 + .4; i < Dd / 2 - .2; i += .56) tk.push([W / 2 + .01, y, i, 1], [-W / 2 - .01, y, i, 1])
    }
    const t = new T.InstancedMesh(new T.BoxGeometry(.28, .32, .03), kaca, tk.length), q = new T.Quaternion(), e = V(1, 1, 1)
    tk.forEach(([a, b, c, s], i) => { q.setFromAxisAngle(V(0, 1, 0), s * Math.PI / 2); M.compose(V(a, b, c), q, e); t.setMatrixAt(i, M) }); g.add(t)
    return { g, h, bab, dinding, bumbung, kaca, sasaran: 0, kini: 0 }
  })
  const menara = bangunan.find((b) => b.bab === 4), isyarat = glow(0xc3f53b, 1.5, .9); isyarat.position.set(menara.g.position.x, menara.h + 2.4, menara.g.position.z); dunia.add(isyarat)
  const gelang = [0, .5].map((f) => { const m = new T.Mesh(new T.TorusGeometry(1, .02, 6, 48), new T.MeshBasicMaterial({ color: 0xc3f53b, transparent: true, depthWrite: false })); m.rotation.x = Math.PI / 2; m.position.copy(isyarat.position); m.userData.f = f; dunia.add(m); return m })

  // Pemain
  const orang = new T.Group(); dunia.add(orang)
  const badan = new T.Mesh(new T.CapsuleGeometry(.15, .3, 4, 12), mat(0xc3f53b, 0x86b01c, .7)); badan.position.y = .34
  const kepala = new T.Mesh(new T.SphereGeometry(.135, 16, 12), mat(0xf4ffd9, 0xa9c46a, .35)); kepala.position.y = .75
  const beg = new T.Mesh(new T.BoxGeometry(.2, .24, .12), mat(0x2c3a12)); beg.position.set(0, .42, -.17)
  const aura = glow(0xc3f53b, 1.7, .55); aura.position.y = .35; orang.add(badan, kepala, beg, aura); orang.scale.setScalar(1.45)
  const pin = glow(0xe9ff9a, .75, .95); pin.material.depthTest = false; pin.renderOrder = 9; dunia.add(pin)
  const penanda = new T.Mesh(new T.RingGeometry(.24, .36, 32), new T.MeshBasicMaterial({ color: 0xe8ff9d, transparent: true, side: T.DoubleSide, depthWrite: false })); penanda.rotation.x = -Math.PI / 2; penanda.position.y = .05; penanda.visible = false; dunia.add(penanda)

  let sel = [4, 7], jejak = [], rehat = .6, manual = false, bangun = () => {}
  orang.position.set(D(4), 0, D(7))
  const pergi = (b, m) => { const r = laluan(sel, b); if (!r) return false; jejak = r.slice(1); manual = m; if (m) { penanda.visible = true; penanda.position.set(D(b[0]), .05, D(b[1])) } return true }
  const bebas = () => { for (let i = 0; i < 40; i++) { const b = [Math.floor(Math.random() * G), Math.floor(Math.random() * G)]; if (boleh(...b) && pergi(b, false)) return } }

  // Seret untuk pusing, klik untuk pergi
  let sudut = .72, laju = 0, tekan = null, jauh = 21
  const rc = new T.Raycaster(), satah = new T.Plane(V(0, 1, 0), 0), kena = V(0, 0, 0)
  kanvas.addEventListener('pointerdown', (e) => { tekan = { x: e.clientX, y: e.clientY, l: e.clientX, g: false } })
  addEventListener('pointermove', (e) => { if (!tekan) return; const d = e.clientX - tekan.l; tekan.l = e.clientX; if (Math.hypot(e.clientX - tekan.x, e.clientY - tekan.y) > 6) tekan.g = true; if (tekan.g) { sudut -= d * .007; laju = -d * .007; bangun() } })
  addEventListener('pointercancel', () => { tekan = null })
  addEventListener('pointerup', (e) => {
    const t = tekan; tekan = null
    if (!t || t.g) return
    const b = kanvas.getBoundingClientRect()
    rc.setFromCamera(new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -(((e.clientY - b.top) / b.height) * 2 - 1)), K)
    if (!rc.ray.intersectPlane(satah, kena)) return
    dunia.worldToLocal(kena)
    const c = [Math.round(kena.x + (G - 1) / 2), Math.round(kena.z + (G - 1) / 2)]
    let baik = null, dekat = 9
    for (let x = 0; x < G; x++) for (let z = 0; z < G; z++) if (boleh(x, z)) { const d = Math.hypot(x - c[0], z - c[1]); if (d < dekat) { dekat = d; baik = [x, z] } }
    if (baik && dekat < 3.2 && pergi(baik, true)) bangun()
  })
  const gerakKey = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }
  kanvas.tabIndex = 0
  kanvas.addEventListener('keydown', (e) => {
    const a = gerakKey[e.key]; if (!a) return
    e.preventDefault()
    const p = Math.round(sudut / (Math.PI / 2)); let [i, j] = a
    for (let k = 0; k < ((p % 4) + 4) % 4; k++) [i, j] = [j, -i]
    const asas = jejak[0] ?? sel, b = [asas[0] + i, asas[1] + j]
    if (boleh(...b)) { jejak = jejak.length ? [jejak[0], b] : [b]; manual = true; penanda.visible = false; bangun() }
  })

  function data(d) {
    bangunan.forEach((b) => { const a = (d?.upsi ?? []).filter((r) => Number(r.fasa) === b.bab); b.sasaran = !a.length ? 0 : a.every((r) => r.status === 'siap') ? 1 : a.some((r) => r.status !== 'belum') ? .55 : 0 })
    bangun()
  }
  addEventListener('rawi-data', (e) => data(e.detail)); if (window.rawiData) setTimeout(() => data(window.rawiData))
  const gelap = new T.Color(0x394138), terang = new T.Color(0x86a62c), bg = new T.Color(0x4a5446), bt = new T.Color(0xc3f53b), arah = V(0, 0, 0)
  return {
    sedia(x) { bangun = x.mula },
    aktif: () => manual || !!tekan || bangunan.some((b) => Math.abs(b.kini - b.sasaran) > .01),
    saiz(w, h, lebar) { jauh = lebar ? 25 : Math.max(26, 28 / (w / h)) },
    gerak(t, dt, m) {
      if (!tekan) { laju *= .94; sudut += laju + (senyap.matches ? 0 : dt * .035) }
      const s = sudut + m.x * .1
      K.position.set(Math.sin(s) * jauh * .76, jauh * .6 + m.y * .8, Math.cos(s) * jauh * .76); K.lookAt(0, -.3, 0)
      if (jejak.length) {
        arah.set(D(jejak[0][0]), 0, D(jejak[0][1])).sub(orang.position); const l = arah.length(), langkah = dt * (manual ? 3.4 : 1.7)
        if (l <= langkah) { orang.position.add(arah); sel = jejak.shift(); if (!jejak.length) { manual = false; penanda.visible = false; rehat = 1.6 } }
        else { orang.position.addScaledVector(arah.normalize(), langkah); let r = Math.atan2(arah.x, arah.z) - orang.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); orang.rotation.y += r * Math.min(1, dt * 11) }
        badan.position.y = .34 + Math.abs(Math.sin(t * 9)) * .06; kepala.position.y = badan.position.y + .41
      } else if (!senyap.matches && (rehat -= dt) < 0) { rehat = 2; bebas() }
      pin.position.copy(orang.position); pin.position.y = 1.75 + Math.sin(t * 3) * .08
      penanda.scale.setScalar(1 + Math.sin(t * 6) * .12)
      bangunan.forEach((b) => {
        b.kini += (b.sasaran - b.kini) * Math.min(1, dt * 2.5)
        b.dinding.color.lerpColors(gelap, terang, b.kini * .8); b.bumbung.color.lerpColors(bg, bt, b.kini); b.kaca.emissiveIntensity = .1 + b.kini * 1.9
      })
      isyarat.material.opacity = .55 + Math.sin(t * 3) * .3
      gelang.forEach((g) => { const f = (t * .3 + g.userData.f) % 1; g.scale.setScalar(.2 + f * 2.2); g.material.opacity = (1 - f) * .5 })
    },
  }
}

const BINAAN = { rawi, kampus }
document.querySelectorAll('.tiga').forEach((k) => pentas(k, BINAAN[k.dataset.adegan]))
