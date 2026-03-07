from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from typing import AsyncGenerator

from config.env_config import settings
from .models import Base


class DatabaseManager:
    """Manages database connection and session lifecycle."""

    def __init__(self, database_url: str):
        self.engine = create_async_engine(
            database_url,
            future=True,
            pool_pre_ping=True,
        )
        self.async_session_maker = async_sessionmaker(
            self.engine,
            class_=AsyncSession,
            expire_on_commit=False,
        )

    async def init_db(self):
        """Initialize the database schema."""
        async with self.engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

    async def close_db(self):
        """Close the database connection."""
        await self.engine.dispose()

    async def get_session(self) -> AsyncGenerator[AsyncSession, None]:
        """Get a database session for dependency injection."""
        async with self.async_session_maker() as session:
            try:
                yield session
            finally:
                await session.close()


# Create a global database manager instance
db_manager = DatabaseManager(settings.DATABASE_URL)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency for getting database session."""
    async with db_manager.async_session_maker() as session:
        try:
            yield session
        finally:
            await session.close()
