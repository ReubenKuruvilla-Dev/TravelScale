from tavily import TavilyClient
import os
from dotenv import load_dotenv

load_dotenv()

client = TavilyClient(
    api_key=os.getenv("TAVILY_API_KEY")
)


def tavily_search(query: str) -> str:
    """Search the web with Tavily and return formatted top results."""
    if not query or not query.strip():
        return "Query cannot be empty."

    response = client.search(
        query=query,
        max_results=5,
    )
    results = response.get("results", [])
    if not results:
        return "No results found."

    formatted_results = []
    for idx, result in enumerate(results, start=1):
        formatted_results.append(
            f"Result {idx}:\n"
            f"  Title: {result.get('title', 'N/A')}\n"
            f"  URL: {result.get('url', 'N/A')}\n"
            f"  Content: {result.get('content', '')}\n"
            f"{'-' * 50}"
        )
    return "\n".join(formatted_results)


