# TravelScale
A LangGraph agent for Travel Planner.

## Folder Structure

```text
TravelScale/
├── app.py                  # FastAPI application entry point
├── backend.py              # LangGraph agent workflow and PostgreSQL checkpointer
├── requirements.txt        # Python dependencies
├── .env                    # Environment variables (not tracked in git)
├── LICENSE
├── README.md
├── Template/
│   └── index.html          # Jinja2 frontend template
├── Tools/
│   ├── __init__.py
│   ├── flight_tool.py      # Flight lookup tool (AviationStack / airportsdata / pycountry)
│   └── tavily_tool.py      # Web search tool (Tavily)
├── static/
│   ├── script.js           # Frontend client script
│   └── style.css           # Frontend stylesheet
└── travel/                 # Local Python virtual environment (ignored by git)
```

## Prerequisites

- Python 3.11+ (Conda or `venv`)
- A running PostgreSQL database (for `langgraph-checkpoint-postgres`)
- API keys for OpenAI, Tavily, and AviationStack (plus optional LangSmith tracing)

## Setup & Installation

### Option 1: Using Conda

```bash
conda create -n travel python=3.11 -y
conda activate travel
pip install -r requirements.txt
```

### Option 2: Using Python `venv` (Windows PowerShell)

```powershell
python -m venv travel
.\travel\Scripts\Activate.ps1
pip install -r requirements.txt
```



## How to Run

Start the FastAPI development server from the `TravelScale` root directory (once the FastAPI `app` instance is defined in `app.py`):

```bash
uvicorn app:app --reload
```

Or run Uvicorn via Python directly:

```bash
python -m uvicorn app:app --reload
```

