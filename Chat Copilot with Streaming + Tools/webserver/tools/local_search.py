from langchain.tools import tool
import json
import re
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

        normalized_query = query.strip().lower()
        query_tokens = [token for token in re.findall(r"[a-z0-9_]+", normalized_query) if len(token) > 2]

        company_intent = (
            "company" in normalized_query
            and any(word in normalized_query for word in ["info", "information", "about", "details", "overview"])
        )
        if company_intent and isinstance(data.get("company_info"), dict):
            company_lines = [f"{key}: {value}" for key, value in data["company_info"].items()]
            return "Company information:\n" + "\n".join(company_lines)

        flattened_entries: list[tuple[str, str]] = []

        def flatten_dict(d: dict, parent_key: str = "") -> None:
            for key, value in d.items():
                composed_key = f"{parent_key}.{key}" if parent_key else key
                if isinstance(value, dict):
                    flatten_dict(value, composed_key)
                else:
                    flattened_entries.append((composed_key, str(value)))

        flatten_dict(data)

        results = []
        for key, value in flattened_entries:
            haystack = f"{key} {value}".lower()
            full_query_match = normalized_query and normalized_query in haystack
            token_match = bool(query_tokens) and any(token in haystack for token in query_tokens)

            if full_query_match or token_match:
                display_key = key.split(".")[-1]
                results.append(f"{display_key}: {value}")

        if not results:
            return "No matching information found in local documents."

        return "\n".join(results)
    except Exception as e:
        logger.error(f"Error accessing local docs: {str(e)}")
        return f"Error accessing local docs: {str(e)}"
