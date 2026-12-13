# TravelScale · TripMate AI

An AI travel planner built with a LangGraph multi-agent workflow and a FastAPI web app. Describe a trip in plain words, for example *"7-day trip from Mumbai to Tokyo in April, mid-range budget"*, and TripMate returns live flight information, hotel suggestions, a day-by-day itinerary and an estimated budget.

## How it works

Each request runs through four agents in sequence:

```text
START → Flight agent → Hotel agent → Itinerary agent → Final agent → END
```

| Agent | What it does | Source |
|-------|--------------|--------|
| Flight agent | Works out the route from the request and fetches live flights | AviationStack API |
| Hotel agent | Searches the web for hotel recommendations | Tavily search |
| Itinerary agent | Drafts a practical, budget-aware itinerary | OpenAI |
| Final agent | Writes the final answer: summary, flights, hotels, day-by-day plan, budget, tips | OpenAI |

Conversation state is saved in PostgreSQL through the LangGraph checkpointer, so follow-up messages in the same chat continue the same trip.

## Features

- Chat interface with suggested trip ideas and formatted answers
- Flights, Hotels and Itinerary tabs under each answer showing the raw data each agent gathered
- Conversations persist across page reloads; **New trip** starts a fresh one
- Works on desktop and mobile

## Folder structure

```text
TravelScale/
├── app.py                  # FastAPI app: serves the UI and the /api/travel endpoint
├── backend.py              # LangGraph agent workflow and PostgreSQL checkpointer
├── requirements.txt        # Python dependencies
├── Dockerfile              # Container image for deployment
├── .dockerignore
├── .env                    # Environment variables (not tracked in git)
├── Template/
│   └── index.html          # Page template
├── static/
│   ├── script.js           # Frontend logic
│   └── style.css           # Frontend styles
├── Tools/
│   ├── flight_tool.py      # Flight lookup (AviationStack, airportsdata, pycountry)
│   └── tavily_tool.py      # Web search (Tavily)
└── travel/                 # Local Python virtual environment (not tracked in git)
```

## Prerequisites

- Python 3.11 or newer
- A PostgreSQL database (for example, a free Render PostgreSQL instance)
- API keys for OpenAI, Tavily and AviationStack (LangSmith is optional, for tracing)

## Environment variables

Create a `.env` file in the project root:

```env
OPENAI_API_KEY=your-openai-key
OPENAI_MODEL=gpt-4o-mini
TAVILY_API_KEY=your-tavily-key
AVIATIONSTACK_API_KEY=your-aviationstack-key
DATABASE_URL=postgresql://user:password@host:5432/dbname
DEFAULT_ORIGIN_IATA=BOM

# Optional: LangSmith tracing
LANGSMITH_TRACING=true
LANGSMITH_ENDPOINT=https://api.smith.langchain.com
LANGSMITH_API_KEY=your-langsmith-key
LANGSMITH_PROJECT=Travel
```

| Variable | Required | Notes |
|----------|----------|-------|
| `OPENAI_API_KEY` | Yes | Used by the itinerary and final agents |
| `OPENAI_MODEL` | No | Defaults to `gpt-4o-mini` |
| `TAVILY_API_KEY` | Yes | Hotel search |
| `AVIATIONSTACK_API_KEY` | Yes | Live flight data |
| `DATABASE_URL` | Yes | PostgreSQL connection string; `sslmode=require` is added automatically. When running locally, use your database's **external** URL |
| `DEFAULT_ORIGIN_IATA` | No | Departure airport used when a request names only a destination. Defaults to `DAC` |

Never commit `.env`. Keep your keys in it locally and in your host's environment settings when deployed.

## Setup

**Windows (PowerShell):**

```powershell
python -m venv travel
.\travel\Scripts\Activate.ps1
pip install -r requirements.txt
```

**macOS / Linux:**

```bash
python -m venv travel
source travel/bin/activate
pip install -r requirements.txt
```

## Run locally

```bash
python app.py
```

Then open http://127.0.0.1:8000. For auto-reload during development, run `uvicorn app:app --reload` instead.

## API

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Web UI |
| `POST` | `/api/travel` | Plan a trip |
| `GET` | `/health` | Health check |

Example request:

```bash
curl -X POST http://127.0.0.1:8000/api/travel \
  -H "Content-Type: application/json" \
  -d '{"message": "5-day trip from Mumbai to Tokyo in March", "thread_id": null}'
```

The response includes `answer` (Markdown), `flight_results`, `hotel_results`, `itinerary`, `llm_calls` and a `thread_id`. Send the `thread_id` back with follow-up messages to continue the same conversation.

## Run with Docker

```bash
docker build -t tripmate .
docker run --env-file .env -p 8000:8000 tripmate
```

Then open http://localhost:8000. The image never includes `.env`; keys are passed in when the container starts.

## Deploy to Render

1. Push the code to GitHub.
2. In Render, create a **Web Service** from the repository.
3. Set the commands:
   - **Build command:** `pip install -r requirements.txt`
   - **Start command:** `uvicorn app:app --host 0.0.0.0 --port $PORT`
4. Add the environment variables listed above.
5. Deploy, then check `https://<your-service>.onrender.com/health`.

Put the database and the web service in the same region so you can use the database's internal URL. Alternatively, deploy with the included `Dockerfile` by choosing **Docker** as the runtime.

## Notes

- The flight API returns schedules and status, but usually not ticket prices.
- The app connects to the database at startup, so it exits immediately if `DATABASE_URL` is missing or unreachable.
- A trip takes a little while to plan, because the four agents run one after another.

## License

See [LICENSE](LICENSE).
