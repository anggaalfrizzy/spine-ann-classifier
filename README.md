# Lembar Ukur — Klasifikasi Kondisi Tulang Belakang dengan ANN

Aplikasi web untuk TA-11 Pembelajaran Mesin. Model ANN (6-32-16-8-3) mengklasifikasikan **Normal / Hernia / Spondylolisthesis**
dari enam parameter biomekanik (dataset Vertebral Column 3C). Akurasi uji 83,9%, macro F1 0,817.

Inferensi memakai **NumPy murni** (bobot diekspor dari model Keras), jadi server tidak butuh TensorFlow — build cepat dan ringan.

## Struktur
```
app.py                 Flask: halaman + endpoint /api/predict + /health
templates/index.html   Antarmuka
static/                style.css, app.js
model/                 weights.npz + meta.json (dipakai app), ann_vertebral.keras (model asli)
notebook/              Notebook TA-11, dataset, grafik, laporan PDF
Procfile               Perintah start untuk Railway (gunicorn)
```

## Jalankan di VS Code
```bash
python -m venv .venv
.venv\Scripts\activate          # Windows   (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
python app.py
```
Buka http://localhost:5000

## Push ke GitHub
```bash
git init
git add .
git commit -m "TA-11: klasifikasi tulang belakang dengan ANN"
git branch -M main
git remote add origin https://github.com/<username>/<nama-repo>.git
git push -u origin main
```

## Deploy ke Railway
1. railway.app → **New Project** → **Deploy from GitHub repo** → pilih repo ini.
2. Railway membaca `requirements.txt` dan `Procfile` otomatis (tidak perlu variabel lingkungan).
3. Buka **Settings → Networking → Generate Domain** untuk mendapatkan URL publik.

## API
`POST /api/predict` dengan JSON berisi `pelvic_incidence, pelvic_tilt, lumbar_lordosis_angle, sacral_slope, pelvic_radius, degree_spondylolisthesis`.
Kolom yang kosong diimputasi median data latih.

## Retrain
Jalankan `notebook/TA11_ANN_Vertebral_Column.ipynb` (memerlukan `tensorflow`, `scikit-learn`, `seaborn`).
> Catatan: aplikasi ini bukan alat diagnosis medis.
