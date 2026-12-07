# 🔬 SkinLens — Skin Cancer Detection Using Machine Learning

### AI-Based Smart Healthcare for Early Diagnosis

![Model](https://img.shields.io/badge/Model-EfficientNet--B5-blue)
![Validation Accuracy](https://img.shields.io/badge/Val%20Accuracy-92.92%25-brightgreen)
![Classes](https://img.shields.io/badge/Classes-9-orange)
![Backend](https://img.shields.io/badge/Backend-FastAPI%20%2B%20ONNX-009688)
![Frontend](https://img.shields.io/badge/Frontend-Next.js%2016%20%2B%20React%2019-black)

**BCA Semester 5 Minor Project**
School of Computer Application and Technology, Galgotias University
Odd Semester 2026-27 | **Project ID: BCA3090**
**Project Guide:** Mr. Rama Shankar Yadav

---

## ⚠️ Medical Disclaimer

SkinLens is strictly an **educational and research tool**. It is **not a medical device** and must not be used for real diagnosis or treatment decisions. It cannot replace a qualified dermatologist, who also relies on patient history, touch, and clinical examination.

---

## 📖 Table of Contents

1. [About the Project](#-about-the-project)
2. [Key Features](#-key-features)
3. [Results at a Glance](#-results-at-a-glance)
4. [System Architecture](#-system-architecture)
5. [Dataset](#-dataset)
6. [Model Details](#-model-details)
7. [Image Preprocessing](#-image-preprocessing)
8. [Tech Stack](#-tech-stack)
9. [Project Structure](#-project-structure)
10. [Getting Started](#-getting-started)
11. [API Endpoints](#-api-endpoints)
12. [Privacy Design](#-privacy-design)
13. [Limitations](#-limitations)
14. [Team](#-team)
15. [Acknowledgements & References](#-acknowledgements--references)

---

## 📌 About the Project

Melanoma is one of the less common forms of skin cancer, yet it causes the majority of skin cancer deaths. Early detection greatly improves survival, but getting a dermatologist appointment and a biopsy report can take days or weeks.

**SkinLens** is a web-based Computer-Aided Diagnosis (CAD) tool that analyses close-up **dermoscopic images** of skin lesions and predicts how closely an image resembles **nine skin lesion categories**. A Convolutional Neural Network (CNN) screens an image in well under a second (~220–290 ms on CPU) and displays transparent probability scores for all 9 classes.

---

## ✨ Key Features

- 📤 Upload a JPG/PNG dermoscopic image (up to 10 MB) or pick a built-in ISIC sample
- 🧠 EfficientNet-B5 classifier with **9-class softmax output**
- ⚡ Fast CPU inference (~220–290 ms) using **ONNX Runtime**, with no TensorFlow or GPU required
- 📊 Top prediction plus probability bars for every class, and a downloadable JSON report
- 🗂️ Optional analysis history (SQLite) with search, filter, and delete
- 🔒 Privacy-first: uploaded images are processed in RAM and never written to disk
- 📈 "How It Works" page with architecture overview and training curves

---

## 🏆 Results at a Glance

| Metric | Value |
|---|---|
| Active model | EfficientNet-B5 (Model 10, image-only) |
| Validation accuracy | **92.92%** (15 epochs) |
| Training accuracy | 85.60% |
| Input size | 448 × 448 px |
| Output classes | 9 |
| Inference time (CPU) | ~220–290 ms per image |
| ONNX model size | ~874 MiB (916,735,045 bytes) |

> **Why is validation accuracy higher than training accuracy?**
> Training images undergo heavy augmentation (random flips, rotations, brightness/contrast and hue shifts, coarse dropout/cutout) plus dropout, which makes training samples harder. Validation uses clean, un-augmented images with dropout disabled.

---

## 🏗️ System Architecture

```
+--------------------+        /api/*         +----------------------------------+
|  USER BROWSER      | --------------------> |  NEXT.JS FRONTEND (Port 3000)    |
|  (JPG / PNG <=10MB)|                       |  - /analyze (upload / samples)   |
+--------------------+                       |  - /history  /how-it-works       |
                                             +----------------------------------+
                                                              |
                                                 Next.js Rewrite (/api/*)
                                                              v
+-------------------------------------------------------------------------------+
|  FASTAPI BACKEND (Port 8000)                                                  |
|                                                                               |
|  [1. Validate]           [2. Preprocess]              [3. ONNX Inference]     |
|   Pillow checks:          - EXIF fix + RGB             Model10_EffB5_No_meta  |
|   - JPG/PNG only   --->   - Resize 448 x 448    --->   (.onnx via onnxruntime)|
|   - >= 64x64 px           - Scale 0..1                 Outputs 9 probabilities|
|                           - ImageNet norm                                     |
|                                                              |                |
|                                      +-----------------------+-----------+    |
|                                      v                                   v    |
|                            [JSON Response]                     [If Save=True] |
|                            Top class + %                       SQLite DB      |
|                            All 9 class scores                  (history.db)   |
|                            Processing time (ms)                JSON + 160px   |
+-------------------------------------------------------------------------------+
```

### End-to-End Flow

1. **Upload** — User drops a JPG/PNG or picks an ISIC sample in the Next.js UI.
2. **API Proxy** — Next.js rewrites `/api/*` to FastAPI on `127.0.0.1:8000`.
3. **Validate** — Pillow checks the file signature, JPG/PNG format, and minimum size.
4. **Preprocess** — EXIF rotation, RGB conversion, resize to 448×448, ImageNet normalisation.
5. **ONNX Inference** — `onnxruntime` runs EfficientNet-B5 and sorts the 9 probabilities.
6. **Result & History** — Top class, probability bars, JSON report, and optional SQLite save.

---

## 🗃️ Dataset

The model is trained on public datasets from the **International Skin Imaging Collaboration (ISIC)**, combined to address severe class imbalance.

| Dataset | Contribution | Why it mattered |
|---|---|---|
| **ISIC 2018** | Earlier public benchmark of dermoscopic lesion images | Laid the foundation for a standardised lesion taxonomy |
| **ISIC 2019 Challenge** | ~25,000 dermoscopic images in 9 diagnostic categories (~17.85% malignant share) | Provided the 9-class taxonomy and many more malignant/precancerous examples |
| **SIIM-ISIC 2020** | ~33,000 training images across thousands of patients | Large and diverse, but only ~1.8% were melanoma |
| **Combined set** | SIIM-ISIC 2020 + ISIC 2019, mapped onto the 9 ISIC 2019 classes | Fixes the imbalance of 2020 alone; unmatched 2020 diagnoses are grouped under `UNK` |

### The 9 Output Classes (softmax order)

Keras `flow_from_dataframe(class_mode="categorical")` sorts label codes alphabetically, so the model always outputs probabilities in this order:

| Idx | Code | Full Name | Description |
|:---:|---|---|---|
| 0 | `AK` | Actinic keratosis | Rough, scaly patch from long-term sun exposure; treated as pre-cancerous |
| 1 | `BCC` | Basal cell carcinoma | Most common skin cancer in the ISIC taxonomy; usually slow-growing |
| 2 | `BKL` | Benign keratosis-like lesion | Non-cancerous group: seborrheic keratosis, solar lentigo, lichen-planus-like keratosis |
| 3 | `DF` | Dermatofibroma | Common, typically benign firm fibrous nodule |
| 4 | `MEL` | Melanoma | Malignant tumour of melanocytes; the deadliest skin cancer in the dataset |
| 5 | `NV` | Melanocytic nevus | Common benign mole; the largest class in the training data |
| 6 | `SCC` | Squamous cell carcinoma | Skin cancer arising from squamous cells in the outer epidermis |
| 7 | `UNK` | Unknown / other | 2020 diagnoses with no direct 2019 equivalent (e.g. café-au-lait macule) |
| 8 | `VASC` | Vascular lesion | Blood-vessel lesions such as angiomas, angiokeratomas, pyogenic granulomas |

---

## 🧠 Model Details

### Why EfficientNet?

Earlier classifiers improved accuracy by scaling only one dimension (deeper like ResNet, wider, or larger inputs). **EfficientNet** (Tan & Le, 2019, Google Brain) uses **compound scaling**: depth, width, and resolution are scaled together in a balanced ratio, giving higher accuracy with far fewer parameters.

### Classifier Architecture

1. **Backbone** — ImageNet-pretrained EfficientNet (1000-class top removed) extracts features such as lesion borders, pigment networks, and colour variation.
2. **Pooling & Regularisation** — `GlobalAveragePooling` followed by `Dropout(0.3)`.
3. **Classification Head** — `Dense(9, activation="softmax")` outputs 9 probabilities summing to 100%.
4. **Image-only design** — The original research also tested models using 14 patient metadata fields (age, sex, anatomical site), but image-only models performed better overall, so the deployed `No_meta` variants rely purely on pixels.

### Trained Variants (15 epochs each, Adam, LR = 1e-5)

| Variant | Backbone | Input | Batch | Train Acc | Val Acc | Status |
|---|---|---|:---:|:---:|:---:|---|
| Model 2 | EfficientNet-B4 | 380×380 | 8 | 81.35% | 91.59% | Supported in `config.py` |
| **Model 10** | **EfficientNet-B5** | **448×448** | **8** | **85.60%** | **92.92%** | **Default (best accuracy)** |
| Model 16 | EfficientNet-B7 | 380×380 | 4 | 83.38% | 91.73% | Supported in `config.py` |

### Why ONNX instead of Keras (`.h5`)?

The original Keras B4/B5/B7 checkpoints were ~1.64–2.78 GiB and required the heavy TensorFlow runtime. Converting to **ONNX** shrinks `Model10_EffB5_No_meta.onnx` to ~874 MiB and lets `onnxruntime` run fast, portable CPU inference without TensorFlow or a GPU.

---

## 🖼️ Image Preprocessing

Implemented in `backend/services/preprocessing.py`:

- **Validation** — Rejects empty files, files over **10 MB**, non-JPG/PNG files, and images smaller than **64 × 64 px**
- **Orientation & colour** — Applies EXIF rotation (`exif_transpose`) and converts to 3-channel RGB
- **Resize & normalise** — Bilinear resize to **448 × 448**, divide by `255.0`, then normalise with ImageNet statistics:
  - mean `(0.485, 0.456, 0.406)`
  - std `(0.229, 0.224, 0.225)`

  This matches the albumentations training pipeline.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 16, React 19, Recharts |
| **Backend** | FastAPI, Pillow, ONNX Runtime |
| **Model** | EfficientNet-B5 (trained with Keras/TensorFlow, deployed as ONNX) |
| **Storage** | SQLite (`history.db`) |
| **Data** | ISIC 2018 / 2019 / SIIM-ISIC 2020 |

---

## 📁 Project Structure

```
SkinLens/
├── frontend/                      # Next.js 16 + React 19
│   ├── app/
│   │   ├── page.tsx               # Landing page & pipeline overview
│   │   ├── analyze/page.tsx       # Upload, ISIC samples & live results
│   │   ├── history/page.tsx       # Search, filter & delete saved runs
│   │   ├── how-it-works/page.tsx  # Architecture & Recharts training curve
│   │   └── about/page.tsx         # Dataset background & privacy notes
│   └── next.config.mjs            # Rewrites /api/* to the backend
│
└── backend/                       # FastAPI + ONNX Runtime
    ├── app.py                     # FastAPI startup & CORS setup
    ├── config.py                  # Model registry & 9 class definitions
    ├── routes/
    │   └── api.py                 # /health, /model-info, /predict, /history
    └── services/
        ├── model_service.py       # Loads .onnx / .h5 models
        ├── preprocessing.py       # Image checks & tensor creation
        └── history_store.py       # SQLite history.db
```

> Adjust folder names above if your repository layout differs.

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- The ONNX model file `Model10_EffB5_No_meta.onnx` (~874 MiB, too large for a normal Git commit; see the note below)

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/SkinLens.git
cd SkinLens
```

### 2. Run the backend (port 8000)

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --host 127.0.0.1 --port 8000
```

Place the model file where `backend/config.py` expects it (check the model registry for the exact path).

### 3. Run the frontend (port 3000)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser. The frontend automatically proxies `/api/*` requests to `127.0.0.1:8000`.

> 💡 **Model file note:** GitHub blocks files over 100 MB. Host the `.onnx` file with Git LFS, a GitHub Release, or Google Drive, and add the download link here.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/model-info` | Active model, input size, and class list |
| `POST` | `/api/predict` | Upload an image and get 9-class probabilities (optional history save) |
| `GET` | `/api/history` | List saved analyses |

**Example `/predict` response (shape)**

```json
{
  "top_class": "NV",
  "top_probability": 0.97,
  "probabilities": { "AK": 0.00, "BCC": 0.00, "BKL": 0.01, "DF": 0.00,
                     "MEL": 0.01, "NV": 0.97, "SCC": 0.00, "UNK": 0.01, "VASC": 0.00 },
  "processing_time_ms": 245
}
```

> The values above are illustrative only. Check `backend/routes/api.py` for the exact response schema.

---

## 🔒 Privacy Design

- Full-resolution uploads stay **strictly in RAM** (`io.BytesIO`) and are never saved to disk.
- Only if **"Save this analysis to history"** is checked does `history.db` store the JSON result and a small **160 px JPEG thumbnail**.
- Saved history can be searched, filtered, and deleted from the History page.

---

## ⚠️ Limitations

- **Dermoscopic vs. phone photos** — Trained on specialised dermoscopy images; smartphone photos differ in lighting, reflections, and scale, so accuracy may drop.
- **Class imbalance** — Benign moles (`NV`) dominate; rare classes like `DF` and `VASC` have far fewer samples.
- **Skin-tone representation** — Public ISIC archives under-represent darker skin tones, which can lower performance for those groups.
- **No clinical context** — The ~92.9% validation accuracy is measured on the project's own split, not a prospective hospital trial, and the model cannot see lesion growth over time or patient symptoms.

---

## 👥 Team

**Team Project — BCA Sem 5 Minor Project (Project ID: BCA3090)**

| Name | Enrollment No. | Role |
|---|---|---|
| **Harsh Arya** | 241310405285 | Dataset, classical ML + EfficientNet-B5, evaluation |
| **Vivek Singh** | 24131040781 | Backend, FastAPI + ONNX Runtime deployment |
| **Fazal Ahmed Khan** | 24131040262 | Frontend, dashboards |

**Project Guide:** Mr. Rama Shankar Yadav
**Institution:** School of Computer Application and Technology, Galgotias University

---

## 📚 Acknowledgements & References

- [ISIC Archive](https://www.isic-archive.com/) — International Skin Imaging Collaboration
- ISIC 2018 and ISIC 2019 challenge datasets
- SIIM-ISIC Melanoma Classification (2020)
- Tan, M. & Le, Q. (2019). *EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks.*
- [ONNX Runtime](https://onnxruntime.ai/), [FastAPI](https://fastapi.tiangolo.com/), [Next.js](https://nextjs.org/)

---

## 📄 License

This project is created for academic purposes. Add a license of your choice (e.g. MIT) before making the repository public, and review the ISIC dataset licences for any redistribution of data or samples.

---

<p align="center"><i>Built with ❤️ by Team SkinLens, Galgotias University · For education and research only</i></p># 🔬 SkinLens — Skin Cancer Detection Using Machine Learning

### AI-Based Smart Healthcare for Early Diagnosis

![Model](https://img.shields.io/badge/Model-EfficientNet--B5-blue)
![Validation Accuracy](https://img.shields.io/badge/Val%20Accuracy-92.92%25-brightgreen)
![Classes](https://img.shields.io/badge/Classes-9-orange)
![Backend](https://img.shields.io/badge/Backend-FastAPI%20%2B%20ONNX-009688)
![Frontend](https://img.shields.io/badge/Frontend-Next.js%2016%20%2B%20React%2019-black)

**BCA Semester 5 Minor Project**
School of Computer Application and Technology, Galgotias University
Odd Semester 2026-27 | **Project ID: BCA3090**
**Project Guide:** Mr. Rama Shankar Yadav

---

## ⚠️ Medical Disclaimer

SkinLens is strictly an **educational and research tool**. It is **not a medical device** and must not be used for real diagnosis or treatment decisions. It cannot replace a qualified dermatologist, who also relies on patient history, touch, and clinical examination.

---

## 📖 Table of Contents

1. [About the Project](#-about-the-project)
2. [Key Features](#-key-features)
3. [Results at a Glance](#-results-at-a-glance)
4. [System Architecture](#-system-architecture)
5. [Dataset](#-dataset)
6. [Model Details](#-model-details)
7. [Image Preprocessing](#-image-preprocessing)
8. [Tech Stack](#-tech-stack)
9. [Project Structure](#-project-structure)
10. [Getting Started](#-getting-started)
11. [API Endpoints](#-api-endpoints)
12. [Privacy Design](#-privacy-design)
13. [Limitations](#-limitations)
14. [Team](#-team)
15. [Acknowledgements & References](#-acknowledgements--references)

---

## 📌 About the Project

Melanoma is one of the less common forms of skin cancer, yet it causes the majority of skin cancer deaths. Early detection greatly improves survival, but getting a dermatologist appointment and a biopsy report can take days or weeks.

**SkinLens** is a web-based Computer-Aided Diagnosis (CAD) tool that analyses close-up **dermoscopic images** of skin lesions and predicts how closely an image resembles **nine skin lesion categories**. A Convolutional Neural Network (CNN) screens an image in well under a second (~220–290 ms on CPU) and displays transparent probability scores for all 9 classes.

---

## ✨ Key Features

- 📤 Upload a JPG/PNG dermoscopic image (up to 10 MB) or pick a built-in ISIC sample
- 🧠 EfficientNet-B5 classifier with **9-class softmax output**
- ⚡ Fast CPU inference (~220–290 ms) using **ONNX Runtime**, with no TensorFlow or GPU required
- 📊 Top prediction plus probability bars for every class, and a downloadable JSON report
- 🗂️ Optional analysis history (SQLite) with search, filter, and delete
- 🔒 Privacy-first: uploaded images are processed in RAM and never written to disk
- 📈 "How It Works" page with architecture overview and training curves

---

## 🏆 Results at a Glance

| Metric | Value |
|---|---|
| Active model | EfficientNet-B5 (Model 10, image-only) |
| Validation accuracy | **92.92%** (15 epochs) |
| Training accuracy | 85.60% |
| Input size | 448 × 448 px |
| Output classes | 9 |
| Inference time (CPU) | ~220–290 ms per image |
| ONNX model size | ~874 MiB (916,735,045 bytes) |

> **Why is validation accuracy higher than training accuracy?**
> Training images undergo heavy augmentation (random flips, rotations, brightness/contrast and hue shifts, coarse dropout/cutout) plus dropout, which makes training samples harder. Validation uses clean, un-augmented images with dropout disabled.

---

## 🏗️ System Architecture

```
+--------------------+        /api/*         +----------------------------------+
|  USER BROWSER      | --------------------> |  NEXT.JS FRONTEND (Port 3000)    |
|  (JPG / PNG <=10MB)|                       |  - /analyze (upload / samples)   |
+--------------------+                       |  - /history  /how-it-works       |
                                             +----------------------------------+
                                                              |
                                                 Next.js Rewrite (/api/*)
                                                              v
+-------------------------------------------------------------------------------+
|  FASTAPI BACKEND (Port 8000)                                                  |
|                                                                               |
|  [1. Validate]           [2. Preprocess]              [3. ONNX Inference]     |
|   Pillow checks:          - EXIF fix + RGB             Model10_EffB5_No_meta  |
|   - JPG/PNG only   --->   - Resize 448 x 448    --->   (.onnx via onnxruntime)|
|   - >= 64x64 px           - Scale 0..1                 Outputs 9 probabilities|
|                           - ImageNet norm                                     |
|                                                              |                |
|                                      +-----------------------+-----------+    |
|                                      v                                   v    |
|                            [JSON Response]                     [If Save=True] |
|                            Top class + %                       SQLite DB      |
|                            All 9 class scores                  (history.db)   |
|                            Processing time (ms)                JSON + 160px   |
+-------------------------------------------------------------------------------+
```

### End-to-End Flow

1. **Upload** — User drops a JPG/PNG or picks an ISIC sample in the Next.js UI.
2. **API Proxy** — Next.js rewrites `/api/*` to FastAPI on `127.0.0.1:8000`.
3. **Validate** — Pillow checks the file signature, JPG/PNG format, and minimum size.
4. **Preprocess** — EXIF rotation, RGB conversion, resize to 448×448, ImageNet normalisation.
5. **ONNX Inference** — `onnxruntime` runs EfficientNet-B5 and sorts the 9 probabilities.
6. **Result & History** — Top class, probability bars, JSON report, and optional SQLite save.

---

## 🗃️ Dataset

The model is trained on public datasets from the **International Skin Imaging Collaboration (ISIC)**, combined to address severe class imbalance.

| Dataset | Contribution | Why it mattered |
|---|---|---|
| **ISIC 2018** | Earlier public benchmark of dermoscopic lesion images | Laid the foundation for a standardised lesion taxonomy |
| **ISIC 2019 Challenge** | ~25,000 dermoscopic images in 9 diagnostic categories (~17.85% malignant share) | Provided the 9-class taxonomy and many more malignant/precancerous examples |
| **SIIM-ISIC 2020** | ~33,000 training images across thousands of patients | Large and diverse, but only ~1.8% were melanoma |
| **Combined set** | SIIM-ISIC 2020 + ISIC 2019, mapped onto the 9 ISIC 2019 classes | Fixes the imbalance of 2020 alone; unmatched 2020 diagnoses are grouped under `UNK` |

### The 9 Output Classes (softmax order)

Keras `flow_from_dataframe(class_mode="categorical")` sorts label codes alphabetically, so the model always outputs probabilities in this order:

| Idx | Code | Full Name | Description |
|:---:|---|---|---|
| 0 | `AK` | Actinic keratosis | Rough, scaly patch from long-term sun exposure; treated as pre-cancerous |
| 1 | `BCC` | Basal cell carcinoma | Most common skin cancer in the ISIC taxonomy; usually slow-growing |
| 2 | `BKL` | Benign keratosis-like lesion | Non-cancerous group: seborrheic keratosis, solar lentigo, lichen-planus-like keratosis |
| 3 | `DF` | Dermatofibroma | Common, typically benign firm fibrous nodule |
| 4 | `MEL` | Melanoma | Malignant tumour of melanocytes; the deadliest skin cancer in the dataset |
| 5 | `NV` | Melanocytic nevus | Common benign mole; the largest class in the training data |
| 6 | `SCC` | Squamous cell carcinoma | Skin cancer arising from squamous cells in the outer epidermis |
| 7 | `UNK` | Unknown / other | 2020 diagnoses with no direct 2019 equivalent (e.g. café-au-lait macule) |
| 8 | `VASC` | Vascular lesion | Blood-vessel lesions such as angiomas, angiokeratomas, pyogenic granulomas |

---

## 🧠 Model Details

### Why EfficientNet?

Earlier classifiers improved accuracy by scaling only one dimension (deeper like ResNet, wider, or larger inputs). **EfficientNet** (Tan & Le, 2019, Google Brain) uses **compound scaling**: depth, width, and resolution are scaled together in a balanced ratio, giving higher accuracy with far fewer parameters.

### Classifier Architecture

1. **Backbone** — ImageNet-pretrained EfficientNet (1000-class top removed) extracts features such as lesion borders, pigment networks, and colour variation.
2. **Pooling & Regularisation** — `GlobalAveragePooling` followed by `Dropout(0.3)`.
3. **Classification Head** — `Dense(9, activation="softmax")` outputs 9 probabilities summing to 100%.
4. **Image-only design** — The original research also tested models using 14 patient metadata fields (age, sex, anatomical site), but image-only models performed better overall, so the deployed `No_meta` variants rely purely on pixels.

### Trained Variants (15 epochs each, Adam, LR = 1e-5)

| Variant | Backbone | Input | Batch | Train Acc | Val Acc | Status |
|---|---|---|:---:|:---:|:---:|---|
| Model 2 | EfficientNet-B4 | 380×380 | 8 | 81.35% | 91.59% | Supported in `config.py` |
| **Model 10** | **EfficientNet-B5** | **448×448** | **8** | **85.60%** | **92.92%** | **Default (best accuracy)** |
| Model 16 | EfficientNet-B7 | 380×380 | 4 | 83.38% | 91.73% | Supported in `config.py` |

### Why ONNX instead of Keras (`.h5`)?

The original Keras B4/B5/B7 checkpoints were ~1.64–2.78 GiB and required the heavy TensorFlow runtime. Converting to **ONNX** shrinks `Model10_EffB5_No_meta.onnx` to ~874 MiB and lets `onnxruntime` run fast, portable CPU inference without TensorFlow or a GPU.

---

## 🖼️ Image Preprocessing

Implemented in `backend/services/preprocessing.py`:

- **Validation** — Rejects empty files, files over **10 MB**, non-JPG/PNG files, and images smaller than **64 × 64 px**
- **Orientation & colour** — Applies EXIF rotation (`exif_transpose`) and converts to 3-channel RGB
- **Resize & normalise** — Bilinear resize to **448 × 448**, divide by `255.0`, then normalise with ImageNet statistics:
  - mean `(0.485, 0.456, 0.406)`
  - std `(0.229, 0.224, 0.225)`

  This matches the albumentations training pipeline.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 16, React 19, Recharts |
| **Backend** | FastAPI, Pillow, ONNX Runtime |
| **Model** | EfficientNet-B5 (trained with Keras/TensorFlow, deployed as ONNX) |
| **Storage** | SQLite (`history.db`) |
| **Data** | ISIC 2018 / 2019 / SIIM-ISIC 2020 |

---

## 📁 Project Structure

```
SkinLens/
├── frontend/                      # Next.js 16 + React 19
│   ├── app/
│   │   ├── page.tsx               # Landing page & pipeline overview
│   │   ├── analyze/page.tsx       # Upload, ISIC samples & live results
│   │   ├── history/page.tsx       # Search, filter & delete saved runs
│   │   ├── how-it-works/page.tsx  # Architecture & Recharts training curve
│   │   └── about/page.tsx         # Dataset background & privacy notes
│   └── next.config.mjs            # Rewrites /api/* to the backend
│
└── backend/                       # FastAPI + ONNX Runtime
    ├── app.py                     # FastAPI startup & CORS setup
    ├── config.py                  # Model registry & 9 class definitions
    ├── routes/
    │   └── api.py                 # /health, /model-info, /predict, /history
    └── services/
        ├── model_service.py       # Loads .onnx / .h5 models
        ├── preprocessing.py       # Image checks & tensor creation
        └── history_store.py       # SQLite history.db
```

> Adjust folder names above if your repository layout differs.

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- The ONNX model file `Model10_EffB5_No_meta.onnx` (~874 MiB, too large for a normal Git commit; see the note below)

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/SkinLens.git
cd SkinLens
```

### 2. Run the backend (port 8000)

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --host 127.0.0.1 --port 8000
```

Place the model file where `backend/config.py` expects it (check the model registry for the exact path).

### 3. Run the frontend (port 3000)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser. The frontend automatically proxies `/api/*` requests to `127.0.0.1:8000`.

> 💡 **Model file note:** GitHub blocks files over 100 MB. Host the `.onnx` file with Git LFS, a GitHub Release, or Google Drive, and add the download link here.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/model-info` | Active model, input size, and class list |
| `POST` | `/api/predict` | Upload an image and get 9-class probabilities (optional history save) |
| `GET` | `/api/history` | List saved analyses |

**Example `/predict` response (shape)**

```json
{
  "top_class": "NV",
  "top_probability": 0.97,
  "probabilities": { "AK": 0.00, "BCC": 0.00, "BKL": 0.01, "DF": 0.00,
                     "MEL": 0.01, "NV": 0.97, "SCC": 0.00, "UNK": 0.01, "VASC": 0.00 },
  "processing_time_ms": 245
}
```

> The values above are illustrative only. Check `backend/routes/api.py` for the exact response schema.

---

## 🔒 Privacy Design

- Full-resolution uploads stay **strictly in RAM** (`io.BytesIO`) and are never saved to disk.
- Only if **"Save this analysis to history"** is checked does `history.db` store the JSON result and a small **160 px JPEG thumbnail**.
- Saved history can be searched, filtered, and deleted from the History page.

---

## ⚠️ Limitations

- **Dermoscopic vs. phone photos** — Trained on specialised dermoscopy images; smartphone photos differ in lighting, reflections, and scale, so accuracy may drop.
- **Class imbalance** — Benign moles (`NV`) dominate; rare classes like `DF` and `VASC` have far fewer samples.
- **Skin-tone representation** — Public ISIC archives under-represent darker skin tones, which can lower performance for those groups.
- **No clinical context** — The ~92.9% validation accuracy is measured on the project's own split, not a prospective hospital trial, and the model cannot see lesion growth over time or patient symptoms.

---

## 👥 Team

**Team Project — BCA Sem 5 Minor Project (Project ID: BCA3090)**

| Name | Enrollment No. | Role |
|---|---|---|
| **Harsh Arya** | 241310405285 | Dataset, classical ML + EfficientNet-B5, evaluation |
| **Vivek Singh** | 24131040781 | Backend, FastAPI + ONNX Runtime deployment |
| **Fazal Ahmed Khan** | 24131040262 | Frontend, dashboards |

**Project Guide:** Mr. Rama Shankar Yadav
**Institution:** School of Computer Application and Technology, Galgotias University

---

## 📚 Acknowledgements & References

- [ISIC Archive](https://www.isic-archive.com/) — International Skin Imaging Collaboration
- ISIC 2018 and ISIC 2019 challenge datasets
- SIIM-ISIC Melanoma Classification (2020)
- Tan, M. & Le, Q. (2019). *EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks.*
- [ONNX Runtime](https://onnxruntime.ai/), [FastAPI](https://fastapi.tiangolo.com/), [Next.js](https://nextjs.org/)

---

## 📄 License

This project is created for academic purposes. Add a license of your choice (e.g. MIT) before making the repository public, and review the ISIC dataset licences for any redistribution of data or samples.

---

<p align="center"><i>Built with ❤️ by Team SkinLens, Galgotias University · For education and research only</i></p>
