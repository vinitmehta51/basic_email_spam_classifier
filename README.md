# Email Spam Classifier

A full-stack email spam classifier using Logistic Regression + TF-IDF, served via a Node.js API with a React frontend.

## Architecture

```
┌─────────────────┐     HTTP      ┌──────────────────┐    stdin/stdout   ┌─────────────────────┐
│  React Frontend │ ────────────► │  Node.js / Express│ ────────────────► │  Python ML Service  │
│  (Vite, :5173)  │ ◄──────────── │     API (:3000)   │ ◄──────────────── │  scikit-learn model │
└─────────────────┘               └──────────────────┘                    └─────────────────────┘
```

- **Frontend** — React + Vite dev server on port 5173
- **API** — Node.js / Express on port 3000; proxied from Vite in development
- **ML Service** — Python process spawned by the API on startup; communicates over stdin/stdout with JSON

## ML Model

| Component | Details |
|---|---|
| Algorithm | Logistic Regression (scikit-learn) |
| Feature extraction | TF-IDF Vectorizer |
| Training data | `mail_data.csv` |
| Labels | `0` = Spam, `1` = Ham (legitimate) |
| Artifacts | `logistic_regression.pkl`, `feature_extraction.pkl` |

See [`email_spam_classifier.ipynb`](email_spam_classifier.ipynb) for training details.

## Project Structure

```
email_spam_classifier/
├── spam_classifier_api.js      # Express API server
├── spam_classifier_service.py  # Python ML service (stdin/stdout IPC)
├── SpamClassifier.jsx          # Root React component (source)
├── logistic_regression.pkl     # Trained model artifact
├── feature_extraction.pkl      # Fitted TF-IDF vectorizer
├── mail_data.csv               # Training dataset (gitignored)
├── email_spam_classifier.ipynb # Model training notebook
├── package.json                # Node.js dependencies (API)
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json            # React + Vite dependencies
    └── src/
        ├── main.jsx
        └── SpamClassifier.jsx  # Component with Vite proxy URL
```

## Prerequisites

- Node.js >= 14
- Python >= 3.7
- pip packages: `scikit-learn`, `numpy`

```bash
pip install scikit-learn numpy
```

## Running Locally

**1. Start the backend API**

```bash
# From project root
npm install
npm start
```

The API starts on `http://localhost:3000` and spawns the Python service automatically.

**2. Start the React frontend**

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

> During development, Vite proxies `/predict` and `/health` to `localhost:3000` — no CORS configuration needed.

## API Reference

### `POST /predict`

Classify an email as spam or ham.

**Request**
```json
{ "text": "Congratulations! You've won a prize..." }
```

**Response**
```json
{
  "input_text": "Congratulations! You've won a prize...",
  "prediction": "spam",
  "confidence": 0.97,
  "probability": {
    "spam": 0.97,
    "ham": 0.03
  }
}
```

### `GET /health`

Returns service readiness status.

```json
{ "status": "ready" }
```

## Building for Production

```bash
cd frontend
npm run build
```

The compiled assets are output to `frontend/dist/`. Serve them with any static file server, pointing API calls at the Node.js backend.
