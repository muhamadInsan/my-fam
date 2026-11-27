from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from .config import settings
from .database import engine, Base, SessionLocal
from .seed import seed_database
from .routers import products, vouchers, orders, auth, content

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables and seed dummy data
    print("[Startup] Initializing Database Schema...")
    Base.metadata.create_all(bind=engine)
    products.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    product_columns = {column["name"] for column in inspect(engine).get_columns("products")}
    if "video_url" not in product_columns:
        with engine.begin() as connection:
            connection.execute(text("ALTER TABLE products ADD COLUMN video_url VARCHAR"))
    if "images_json" not in product_columns:
        with engine.begin() as connection:
            connection.execute(text("ALTER TABLE products ADD COLUMN images_json TEXT"))
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield
    print("[Shutdown] Cleaning up resources...")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Backend REST API untuk website edukasi anak My Fam dengan FastAPI 0.165.0 dan PostgreSQL",
    lifespan=lifespan
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routers
app.include_router(products.router, prefix=settings.API_V1_STR)
app.include_router(vouchers.router, prefix=settings.API_V1_STR)
app.include_router(orders.router, prefix=settings.API_V1_STR)
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(content.router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "fastapi_version": "0.165.0",
        "docs_url": "/docs",
        "status": "healthy"
    }

@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "database": "connected",
        "fastapi": "0.165.0"
    }
