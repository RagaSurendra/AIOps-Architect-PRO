# AIOps Architect PRO

A Next-Generation AIOps Dashboard Prototype powered by React and Google Gemini.

## Features

- **Real-time Monitoring**: Visualization of Service Topology, Traffic, and Latency.
- **AI Assistant**: Integrated Sidebar with Chat, Voice, and Multi-modal inputs.
- **Auto-Remediation**: AI analyzes logs and proposes "Approval Cards" for fixing issues (Scale Up, Restart, Rollback).
- **Modern UI**: Dark mode, Glassmorphism, and Responsive design.

## Project Structure

- `src/`: React Frontend
  - `components/`: UI Components (Dashboard, AIAssistant, Charts)
  - `services/`: API layers (GeminiService, MockData)
- `backend/`: FastAPI Python Backend Stub (for orchestration)
- `service-python/`: Mock Microservice for generating logs

## Setup

1. **Frontend**:
   - This project uses React + Vite.
   - Run `npm install` (ensure you have `recharts`, `lucide-react`, `@google/genai`, `clsx` installed).
   - Run `npm run dev`.

2. **Backend (Optional for Prototype)**:
   - `cd backend`
   - `pip install -r requirements.txt`
   - `python main.py`

3. **AI Integration**:
   - Obtain a Gemini API Key from Google AI Studio.
   - Enter it in the AI Panel Settings or set `process.env.API_KEY`.

## Usage

- **Scenario**: The Payment Service is showing critical latency.
- **Action**: Open the AI Assistant. It will analyze the context.
- **Fix**: The AI will propose scaling the service. Click "Approve" to simulate the fix.
