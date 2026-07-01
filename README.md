# Cloud-Native API Gateway ☁️

A production-ready, full-stack Cloud-Native API Gateway built with FastAPI, Redis, and React. 

![Screenshot Placeholder](file:///C:/Users/Admin/.gemini/antigravity/brain/789f70a7-21b2-48ad-8096-f36fcec65a16/api_gateway_screenshot_1782672241605.png)

## 📖 Project Overview
This project serves as a robust entry point for microservices, providing JWT authentication, Redis-backed sliding window rate limiting, dynamic backend routing, and centralized request logging. The newly integrated React frontend offers a stunning, interactive dashboard to visualize metrics, test APIs, and monitor the gateway's real-time health.

## 🏗️ Architecture Diagram

```mermaid
graph LR
    A[Client Request] -->|Port 5173| F[React Frontend]
    A -->|Port 8000| B[FastAPI Gateway]
    B -->|Middleware / Auth| C[Redis]
    B -->|Proxy| D[Backend Microservice]
    
    subgraph Docker Network [api-network]
        F
        B
        C
        D
    end
```

## 🚀 Features
### Backend (FastAPI)
- **JWT Authentication**: Secure token validation and issuance.
- **Sliding Window Rate Limiter**: Highly accurate Redis ZSET rate limiting.
- **Microservice Routing**: Asynchronous `httpx` request forwarding.
- **Global Error Handling**: Standardized JSON error responses and tracking.
- **Structured Logging & Metrics**: Real-time observability and X-Request-IDs.

### Frontend (React + Vite)
- **Glassmorphic UI**: Professional dark-themed UI powered by TailwindCSS and Framer Motion.
- **Live Dashboard**: Real-time traffic, health, and status visualizations.
- **API Playground**: Interactive console to test endpoints.
- **Rate Limit Visualizer**: Live monitoring of Redis quotas.
- **Decoded JWT Inspector**: Client-side payload and expiration tracking.

## 🛠️ Technology Stack
- **Backend**: Python 3.11, FastAPI, Uvicorn, httpx, PyJWT, Redis-py
- **Frontend**: React 18, Vite, TailwindCSS, Framer Motion, Axios, Recharts, Lucide-React
- **Infrastructure**: Docker, Docker Compose, Nginx

## 📂 Folder Structure
```text
cloud-native-api-gateway/
├── app/                  # Gateway Source Code
│   ├── routes/
│   ├── middleware.py
│   └── ...
├── backend/              # Target Microservice
├── frontend/             # React Dashboard SPA
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── layouts/
│   │   └── services/
│   ├── Dockerfile
│   └── vite.config.js
├── docker-compose.yml    # Orchestration
└── README.md
```

## ⚙️ Environment Variables
Create a `.env` file in the root directory:
```env
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_DB=0
JWT_SECRET=your-secure-secret-key
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=60
DEMO_USERNAME=admin
DEMO_PASSWORD=admin123
```

## 🐳 Docker Deployment (Recommended)
You can launch the entire full-stack ecosystem using Docker Compose:
```bash
docker-compose up -d --build
```
- **React Dashboard**: `http://localhost:5173`
- **Gateway Swagger Docs**: `http://localhost:8000/docs`
- **Backend Service**: `http://localhost:8001`

## 💻 Manual Setup

### Backend Setup
1. `pip install -r requirements.txt`
2. Run Redis locally or via docker: `docker run -p 6379:6379 -d redis`
3. `uvicorn app.main:app --reload`

### Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## 📚 API Documentation
- `POST /api/v1/auth/login`: Issue JWT token
- `GET /health`: Cluster health check
- `GET /metrics`: Aggregated gateway metrics
- `GET /logs`: Recent request history
- `GET /api/v1/resource`: Authenticated mock route forwarded to backend.

## 🔮 Future Enhancements
- GraphQL Federation layer.
- WebSocket streaming for live logs.
- Dynamic route registration and database persistence.
