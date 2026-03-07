from langchain.tools import tool
import json
from pathlib import Path
from config import logger


DATA_PATH = Path(__file__).resolve().parent.parent / "database" / "data.json"


@tool(
    description="Local Search Tools - Search company info, policies, and tool access details from local documents."
)
def local_search(query: str) -> str:
    """
    Searches the local 'data.json' file for company information,
    policies, and tool access details. Use this for any internal questions.
    """
    try:
        with DATA_PATH.open("r", encoding="utf-8") as f:
            data = json.load(f)

        query = query.lower()
        results = []

        # Simple recursive search through the JSON values
        def search_dict(d):
            for k, v in d.items():
                if isinstance(v, dict):
                    search_dict(v)
                elif isinstance(v, str) and query in v.lower() or query in k.lower():
                    results.append(f"{k}: {v}")

        search_dict(data)

        if not results:
            return "No matching information found in local documents."

        return "\n".join(results)
    except Exception as e:
        logger.error(f"Error accessing local docs: {str(e)}")
        return f"Error accessing local docs: {str(e)}"
