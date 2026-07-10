# 🧠 Personalized AI Learning Platform

An automated, AI-driven **Curriculum Architect** designed to eliminate "tutorial hell" and "vibe coding." This platform generates structured, day-by-day learning roadmaps based on a user's chosen topic and available time, enforces active learning by gatekeeping progress behind dynamically generated 10-question AI quizzes, and provides conceptual AI mentors (ELI5) to clarify complex architectures.

---

## 🚀 Key Features

*   **AI Curriculum Architect**: Generates a custom day-by-day learning roadmap tailored to any topic and duration, transitioning from core concepts to a production-ready capstone project.
*   **Active Learning Gate (Quiz Engine)**: Dynamically generates 10-question multiple-choice quizzes testing conceptual "Why" and "How" questions. Progress to the next day is locked until the user passes with $\ge 80\%$.
*   **✨ ELI5 (Explain Like I'm 5)**: High-level conceptual breakdowns using intuitive real-world analogies to bypass jargon.
*   **Dynamic Resource Allocation**: Prevents LLM link hallucinations by generating highly targeted YouTube search queries and resolving them dynamically (or via YouTube Data API integration) to provide reliable video tutorials.

---

## 🛠️ Technology Stack

The application follows a strictly decoupled client-server architecture:

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Backend** | Java 17, Spring Boot 3, Spring Security (JWT), Spring Data JPA | Handles business logic, authentication, JWT verification, database access, and external API orchestrations. |
| **Frontend** | React 18, Next.js (App Router), Tailwind CSS, Zustand | Delivers a responsive dark-mode dashboard, interactive quiz interface, and global state management. |
| **Database** | PostgreSQL | Relational storage for user profiles, roadmaps, daily plans, and quiz records. |
| **AI Layer** | Gemini 2.5 Flash API | Powers the curriculum generation, quiz engine, and ELI5 mentor using JSON Schema Mode. |
| **DevOps** | Docker, Docker Compose | Containerized environments for Postgres, Java backend, and Next.js frontend. |

---

## 📂 Repository Structure

The project is organized as a monorepo:

```text
AI-Learning-Platform/
├── backend/                       # Java / Spring Boot 3 Engine
│   ├── src/main/java/             # Spring Controller, Service, and Repository layers
│   ├── src/main/resources/        # Configurations (application.yml)
│   └── pom.xml                    # Maven dependencies
├── frontend/                      # React / Next.js (App Router) client
│   ├── app/                       # App Router pages and authentication views
│   ├── components/                # Core interactive UI components (QuizEngine, Navbar, etc.)
│   ├── store/                     # Zustand stores for state management
│   └── package.json               # Node.js dependencies
├── docker-compose.yml             # Local multi-container orchestration
├── .env.example                   # Template for environmental variables
└── ai_platform_specification.html # Full master technical specification document
```

---

## 📊 Database Schema (ERD)

The data model is mapped using Spring Data JPA with the following relationship hierarchy:

```mermaid
erDiagram
    USER ||--o{ ROADMAP : "owns"
    ROADMAP ||--o{ DAY_PLAN : "contains"
    DAY_PLAN ||--|| QUIZ_RECORD : "gatekeeps"

    USER {
        Long id PK
        String username
        String email
        String password_hash
        String role
    }

    ROADMAP {
        Long id PK
        String title
        Integer totalDays
        Integer currentDay
        Boolean isCompleted
        Long user_id FK
    }

    DAY_PLAN {
        Long id PK
        Integer dayNumber
        String title
        String learnConcept
        String practicalTask
        String resourceQuery
        Boolean isCompleted
        Long roadmap_id FK
    }

    QUIZ_RECORD {
        Long id PK
        String generatedQuestions "JSON"
        Integer score
        Boolean passed
        Long day_plan_id FK
    }
```

---

## 🔌 AI Prompt Engineering & API Orchestration

The platform integrates with the Gemini 2.5 Flash API by enforcing `responseMimeType: application/json` against specific system instructions:

### 1. System Prompt (All Calls)
> You are a Principal Enterprise Architect and Senior Technical Educator. Your goal is to eliminate "vibe coding" by forcing the user to understand foundational architecture, deployment, and best practices. Never provide basic generic tutorials; focus on production-grade execution. If JSON is requested, strictly adhere to the provided schema with no markdown wrapping.

### 2. Core Roadmap Generation Schema
```json
{
  "days": [
    {
      "dayNumber": 1,
      "title": "Spring Boot IoC & Dependency Injection",
      "learnConcept": "Understand how the ApplicationContext works, bean scopes, and constructor injection under the hood.",
      "practicalTask": "Create a vanilla Java dependency injector using reflection to understand the IoC mechanism manually.",
      "resourceSearchQuery": "Spring Boot IoC Container deep dive explained"
    }
  ]
}
```

### 3. Quiz Audit Schema
```json
{
  "questions": [
    {
      "question": "Why is constructor injection preferred over field injection in Spring Boot?",
      "options": [
        "It speeds up runtime class compilation.",
        "It enforces immutability and makes unit testing easier.",
        "It automatically defaults beans to prototype scope.",
        "Field injection is deprecated and throws compilation errors in Java 17."
      ],
      "correctIndex": 1,
      "explanation": "Constructor injection ensures that required dependencies are not null at instantiation time and facilitates simple mocking during tests."
    }
  ]
}
```

---

## ⚙️ Setup & Installation

### Prerequisites
*   [Docker & Docker Compose](https://www.docker.com/)
*   [Java 17 JDK](https://www.oracle.com/java/technologies/downloads/) (for running backend outside Docker)
*   [Node.js v18+](https://nodejs.org/) (for running frontend outside Docker)

### Environment Configuration
1.  Copy `.env.example` in the root folder to `.env`:
    ```bash
    cp .env.example .env
    ```
2.  Open `.env` and fill in your API credentials:
    *   `GEMINI_API_KEY`: Get a key from [Google AI Studio](https://aistudio.google.com).
    *   `YOUTUBE_API_KEY`: Enable the "YouTube Data API v3" in [Google Cloud Console](https://console.cloud.google.com) and paste your API key here (if utilizing Option B resource resolver).

### Running the Entire Stack via Docker
From the root directory, run:
```bash
docker-compose up --build
```
This spins up:
*   **PostgreSQL** database on port `5432`
*   **Spring Boot Backend** API on `http://localhost:8080`
*   **Next.js Frontend** client on `http://localhost:3000`

### Running Components Locally (Development Mode)

#### 1. Database
Ensure you have a PostgreSQL server running with a database named `ai_platform`.

#### 2. Backend Engine
```bash
cd backend
mvn spring-boot:run
```

#### 3. Frontend Client
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to access the platform.
