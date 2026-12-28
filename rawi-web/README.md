# RAWI & UPSIverse

Laman perkembangan projek. Halaman di `public/`, API di `netlify/functions/`, senarai asal tugasan di `lib/data.mts`.
Perubahan disimpan dalam Netlify Blobs, stor `rawi-tugasan`.

## Pasang
1. Muat naik semua isi folder ini ke repo GitHub.
2. Netlify: projek `rawi-upsiverse` > Project configuration > Continuous deployment > sambungkan repo.
3. Netlify: Environment variables > tambah `ADMIN_KEY` (pilih kunci yang panjang), kemudian deploy semula.
.
Jangan tulis nilai ADMIN_KEY dalam mana-mana fail di repo.


## Adegan 3D
Kod asal di `src/adegan.js`. Selepas mengubahnya, bina semula:
`npm i --no-save three esbuild && npx esbuild src/adegan.js --bundle --minify --format=iife --target=es2020 --outfile=public/adegan.js`

Font: Aref Ruqaa, Unbounded dan Plus Jakarta Sans (lesen SIL OFL). Three.js: lesen MIT.
