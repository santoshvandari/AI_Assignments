from langchain.tools import tool
from simpleeval import simple_eval
from config import logger


@tool(description="Calculator Tool - Safely evaluate mathematical expressions.")
def calculator(expression: str) -> str:
    """
    A safe calculator to evaluate mathematical expressions.
    Input should be a string like '2 + 2' or '(50 * 0.15) / 2'.
    """
    try:
        # simple_eval is much safer than the native eval()
        result = simple_eval(expression)
        return f"Calculation Result: {result}"
    except Exception as e:
        logger.error(f"Error in calculator: {str(e)}")
        return f"Could not calculate: {str(e)}. Please ensure the expression is valid."
