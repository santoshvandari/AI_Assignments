from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from config import logger
from database.connect_db import db_manager
from router import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handle startup and shutdown"""
    # Startup
    logger.info("Initializing database...")
    await db_manager.init_db()
    logger.info("Database initialized successfully")
    yield
    # Shutdown
    logger.info("Closing database connection...")
    await db_manager.close_db()
    logger.info("Database connection closed")


app = FastAPI(
    title="LLM Evals Dashboard",
    version="1.0",
    description="Simple API for running and evaluating LLM prompts",
    lifespan=lifespan,
    prefix="/api/",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all API routes
app.include_router(router)


@app.get("/")
async def root():
    """Health check and API info"""
    return {"status": "ok", "message": "LLM Evals Dashboard API", "docs": "/docs"}
