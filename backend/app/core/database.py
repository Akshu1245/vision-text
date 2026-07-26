import logging
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy import create_engine

from app.core.config import settings

logger = logging.getLogger("vision_text")

# Base Declarative Model
Base = declarative_base()

# Async Database Engine
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,
    future=True,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)

# Async Session Factory
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    FastAPI Dependency that provides an Async Database Session.
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception as exc:
            await session.rollback()
            logger.error(f"Database session rollback due to exception: {exc}")
            raise
        finally:
            await session.close()


async def init_db() -> None:
    """
    Initialize database tables asynchronously.
    """
    try:
        async with engine.begin() as conn:
            # Import models to ensure registered on Base.metadata
            import app.models  # noqa
            await conn.run_sync(Base.metadata.create_all)
            logger.info("Database tables initialized successfully.")
    except Exception as e:
        logger.warning(f"Could not connect to MySQL server at {settings.DB_HOST}:{settings.DB_PORT}. Database setup error: {e}")
        logger.info("Ensuring database driver or server connection retry handles runtime calls gracefully.")
