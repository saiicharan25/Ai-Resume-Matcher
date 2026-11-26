# AI Resume Matcher & Job Market Analyzer

> An AI-powered full-stack platform combining semantic deep learning resume matching (MiniLM), real-time job market analytics, and intelligent job recommendations.

---

## 🏗️ Architecture

```
React Frontend (Vite + Tailwind, port 5173)
    ↕ API proxy
Spring Boot Backend (Java, port 8080)  ←→  H2 Database
    ↕ REST
Python FastAPI ML Service (port 8000)
    ↕
all-MiniLM-L6-v2 (HuggingFace Transformers)
```

---

## ✨ Features

| Feature | Technology |
|---|---|
| 🔐 JWT Authentication | Spring Security + BCrypt |
| 📊 Market Analytics Dashboard | Pandas + Recharts |
| 🤖 Semantic Resume Matching | MiniLM-L6-v2 + Cosine Similarity |
| 🔍 Skill Extraction | Regex dictionary (500+ skills) |
| 💼 Job Recommendations | Content-based Embedding Similarity |
| 📝 Match History | Spring Data JPA + H2 |

---

## 🚀 Quick Start

### Prerequisites
- Java 21+ (installed ✅)
- Python 3.10+ with venv (installed ✅)
- Node.js 18+ / npm (installed ✅)
- Maven (`mvnw.cmd` bundled ✅ — no Maven install needed)

### Option A: Run All at Once
```bat
cd ai-resume-matcher
start-all.bat
```

### Option B: Run Services Individually

**1. Python ML Service (port 8000)**
```bash
cd fastapi-service
.venv\Scripts\python -m uvicorn main:app --reload --port 8000
```
> First run downloads `all-MiniLM-L6-v2` (~90MB) from HuggingFace. Subsequent runs use cache.

**2. Spring Boot Backend (port 8080)**
```bash
cd backend-spring
mvnw.cmd spring-boot:run
```
> Uses embedded H2 database — no MySQL setup required.

**3. React Frontend (port 5173)**
```bash
cd frontend-react
npm run dev
```

### Open in Browser
| Service | URL |
|---|---|
| 🌐 App | http://localhost:5173 |
| 📋 Swagger (ML API) | http://localhost:8000/docs |
| 🗄️ H2 DB Console | http://localhost:8080/h2-console |

---

## 🔧 Switching to MySQL

Edit `backend-spring/src/main/resources/application.properties`:
1. Comment out the H2 block
2. Uncomment the MySQL block and set your credentials

---

## 📁 Project Structure

```
ai-resume-matcher/
├── start-all.bat                # One-click startup
├── fastapi-service/             # Python ML microservice
│   ├── main.py                  # FastAPI app (match, extract, recommend, analytics)
│   ├── skills_dictionary.py     # 500+ skill patterns
│   ├── data_generator.py        # Synthetic LinkedIn dataset generator
│   ├── requirements.txt
│   ├── data/                    # Generated CSV datasets
│   │   ├── postings.csv
│   │   ├── companies.csv
│   │   ├── job_skills.csv
│   │   └── job_industries.csv
│   └── .venv/                   # Python virtual environment
├── backend-spring/              # Spring Boot backend
│   ├── src/main/java/com/resumematcher/
│   │   ├── controller/          # REST controllers
│   │   ├── service/             # Business logic
│   │   ├── model/               # JPA entities (User, MatchHistory)
│   │   ├── repository/          # JPA repositories
│   │   ├── dto/                 # Data transfer objects
│   │   └── security/            # JWT, filters, Spring Security config
│   └── pom.xml
└── frontend-react/              # Vite + React + Tailwind
    └── src/
        ├── pages/
        │   ├── AuthPage.tsx
        │   ├── AnalyticsDashboard.tsx
        │   ├── ResumeMatcher.tsx
        │   ├── JobRecommendations.tsx
        │   └── MatchHistoryPage.tsx
        ├── components/
        │   └── DashboardLayout.tsx
        ├── context/AuthContext.tsx
        └── api.ts
```

---

## 📚 Key ML Concepts

- **Transformer / Self-attention**: how MiniLM builds context-aware sentence embeddings  
- **Sentence Embeddings**: 384-dimensional dense vectors representing semantic meaning  
- **Transfer Learning**: using a pre-trained model via inference only  
- **Cosine Similarity**: measuring semantic closeness between two 384-dim vectors  
- **Content-based Filtering**: ranking jobs by embedding similarity to user's resume  
