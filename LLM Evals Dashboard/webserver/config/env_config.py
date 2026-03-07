import os
from dotenv import load_dotenv

load_dotenv()


class EnvConfigurationError(Exception):
    """Custom exception for environment configuration errors."""

    pass


def get_optional_env(key: str, default: str = "") -> str:
    """
    Get an optional environment variable with a default value.

    Args:
        key: The environment variable name
        default: The default value to return if the variable is not set

    Returns:
        The environment variable value or the default if not set
    """
    return os.getenv(key, default)


def get_required_env(key: str) -> str:
    """
    Get a required environment variable.

    Args:
        key: The environment variable name

    Returns:
        The environment variable value

    Raises:
        ConfigurationError: If the environment variable is not set
    """
    value = os.getenv(key)
    if value is None:
        raise EnvConfigurationError(f"{key} environment variable is not set")
    return value


class Settings:
    """Application settings loaded from environment variables."""

    def __init__(self):
        self.OPENAI_API_KEY = get_required_env("OPENAI_API_KEY")
        self.DATABASE_URL = get_optional_env(
            "DATABASE_URL", "sqlite+aiosqlite:///./test.db"
        )
        self.MAX_PARALLEL_EVALS = int(get_optional_env("MAX_PARALLEL_EVALS", "3"))


# Create a single instance to be imported throughout the application
try:
    settings = Settings()
except EnvConfigurationError as e:
    # Re-raise with more context
    raise EnvConfigurationError(
        f"Failed to load configuration: {e}\n"
        "Please ensure all required environment variables are set in your .env file."
    ) from e
