# Fleet Glide Link

## Project Structure

- `backend/` — Node.js/Express server (TypeScript)
- `frontend/` — React app (Vite + Tailwind CSS)

## Prerequisites

- Node.js (v18+ recommended)
- npm (comes with Node.js)
- Docker (optional, for containerized backend)

---

## 1. Backend Setup

```bash
cd backend
npm install
```

### Run Backend (Development)

```bash
npm run dev
```

### Run Backend (Production)

```bash
npm run build
npm start
```

### Run Backend with Docker

```bash
docker-compose up
```

---

## 2. Frontend Setup

```bash
cd frontend
npm install
```

### Run Frontend (Development)

```bash
npm run dev
```

---

## 3. Access the App

- Frontend: http://localhost:8080/
- Backend API: http://localhost:3000

---

## 4. Running Tests

### Backend

```bash
cd backend
npm test
```

---

## 5. Environment Variables

- See `.env` files in both `backend/` and `frontend/` for configuration.

---

## Example .env (Frontend)

```
VITE_API_URL=http://localhost:3000
```

---

---
