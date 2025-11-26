# 🚀 Crypto Quotes API

Crypto Quotes is a simple REST API that fetches crypto prices and lets users save their favourite coins.  
Built with **Node.js + Express**, containerized via **Docker**, and instrumented with **Keploy** for auto-generated API tests and mocks.

---

## 📌 Features

| Endpoint | Method | Description |
|---------|--------|-------------|
| `/health` | GET | Health check endpoint |
| `/coins?limit=n` | GET | Fetch top N coins & prices from CoinGecko |
| `/favourites` | POST | Add a coin to favourites |
| `/favourites` | GET | Get list of favourite coins |

External dependency:
- CoinGecko public API (mocked by Keploy during test replay)

---

## 🛠️ Tech Stack

- Node.js + Express
- Docker
- Keploy (traffic-based tests + mocking)
- REST API (JSON)

---

## 📦 Running the API Locally

```bash
npm install
npm start
````

Server starts on:

```
http://localhost:3000
```

Example request:

```bash
curl http://localhost:3000/coins?limit=3
```

---

## 🐳 Running with Docker

### Build image

```bash
docker build -t crypto-quotes .
```

### Run container

```bash
docker run -p 3001:3000 --name crypto-quotes crypto-quotes
```

API will be available at:

```
http://localhost:3001
```

---

## 🧪 Keploy Integration

Keploy auto-generates testcases and mocks from real API traffic.

### 1️⃣ Record API Calls (Generate Tests)

```bash
docker network create keploy-network || true

keploy record \
  -c "docker run -p 3001:3000 --name crypto-quotes --network keploy-network --rm crypto-quotes" \
  --container-name "crypto-quotes" \
  --network-name "keploy-network" \
  --path "./keploy"
```

While this is running, trigger API requests from another terminal:

```bash
curl http://localhost:3001/health
curl http://localhost:3001/coins?limit=3
curl -X POST http://localhost:3001/favourites -H "Content-Type: application/json" -d '{"id":"bitcoin"}'
curl http://localhost:3001/favourites
```

Stop Keploy with `Ctrl + C`.

Generated testcases and mocks will appear under:

```
./keploy/test-set-0
```

---

### 2️⃣ Replay Tests (Regression Testing)

```bash
docker rm -f keploy-v2 crypto-quotes 2>/dev/null || true

keploy test \
  -c "docker run -p 3001:3000 --name crypto-quotes --network keploy-network --rm crypto-quotes" \
  --container-name "crypto-quotes" \
  --network-name "keploy-network" \
  --delay 10 \
  --path "./keploy" \
  --test-sets "test-set-0" \
  --host "crypto-quotes" \
  --port 3000
```

Keploy will:

* Replay recorded traffic
* Mock CoinGecko API using `mocks.yaml`
* Compare responses against saved testcases
* Produce a pass/fail report

---

## 🔧 Handling Dynamic Fields (Timestamps, Etags)

The `/health` endpoint returns a timestamp, and Express generates dynamic `Etag` headers.
To prevent flaky tests, this repo includes `keploy.yml`:

```yaml
globalNoise:
  global: {}
  test-sets:
    test-set-0:
      body:
        timestamp: []
      header:
        Etag: []
        Date: []
```

This tells Keploy to **ignore fields that change between runs** while still detecting real regressions.

---

## 📁 Project Structure

```
crypto-quotes/
  ├─ app.js
  ├─ package.json
  ├─ Dockerfile
  ├─ keploy/
  │   └─ test-set-0/
  │       ├─ tests/
  │       ├─ mocks.yaml
  └─ keploy.yml
```

---

## 🤝 Contributing

PRs and suggestions are welcome.
This project is intentionally small and beginner-friendly — perfect for experimenting with API testing and Keploy workflows.

---

## 🛡️ License

MIT

---



# crypto-quotes
