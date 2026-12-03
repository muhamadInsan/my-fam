from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from .config import settings
from .database import engine, Base, SessionLocal
from .seed import seed_database
from .routers import products, vouchers, orders, auth, content, master_data

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables and seed dummy data
    print("[Startup] Initializing Database Schema...")
    Base.metadata.create_all(bind=engine)
    products.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    product_columns = {column["name"] for column in inspect(engine).get_columns("products")}
    migrate_product_types = (
        "product_type" not in product_columns
        or "product_type_label" not in product_columns
    )
    if "video_url" not in product_columns:
        with engine.begin() as connection:
            connection.execute(text("ALTER TABLE products ADD COLUMN video_url VARCHAR"))
    if "images_json" not in product_columns:
        with engine.begin() as connection:
            connection.execute(text("ALTER TABLE products ADD COLUMN images_json TEXT"))
    if "product_type" not in product_columns:
        with engine.begin() as connection:
            connection.execute(text(
                "ALTER TABLE products ADD COLUMN product_type VARCHAR NOT NULL DEFAULT 'buku-cerita'"
            ))
    if "product_type_label" not in product_columns:
        with engine.begin() as connection:
            connection.execute(text(
                "ALTER TABLE products ADD COLUMN product_type_label VARCHAR NOT NULL DEFAULT 'Buku Cerita'"
            ))
    if migrate_product_types:
        with engine.begin() as connection:
            connection.execute(text(
                "UPDATE products SET product_type = CASE "
                "WHEN format = 'bundling' THEN 'paket-bundling' "
                "WHEN format = 'wipe' THEN 'buku-aktivitas' "
                "WHEN format IN ('komik', 'ensiklopedia') THEN 'buku-pengetahuan' "
                "ELSE 'buku-cerita' END, "
                "product_type_label = CASE "
                "WHEN format = 'bundling' THEN 'Paket Bundling' "
                "WHEN format = 'wipe' THEN 'Buku Aktivitas' "
                "WHEN format IN ('komik', 'ensiklopedia') THEN 'Buku Pengetahuan' "
                "ELSE 'Buku Cerita' END"
            ))
    order_columns = {column["name"] for column in inspect(engine).get_columns("orders")}
    payment_columns = {
        "payment_status": "VARCHAR NOT NULL DEFAULT 'pending'",
        "midtrans_transaction_id": "VARCHAR",
        "midtrans_snap_token": "VARCHAR",
        "payment_redirect_url": "TEXT",
        "payment_type": "VARCHAR",
        "payment_expires_at": "TIMESTAMP",
        "payment_updated_at": "TIMESTAMP",
        "user_id": "INTEGER REFERENCES users(id)",
    }
    with engine.begin() as connection:
        for column, sql_type in payment_columns.items():
            if column not in order_columns:
                connection.execute(text(f"ALTER TABLE orders ADD COLUMN {column} {sql_type}"))
        connection.execute(text(
            "UPDATE orders SET payment_status = 'paid' "
            "WHERE payment_status = 'pending' AND status = 'Sedang Dikemas'"
        ))
        connection.execute(text(
            "CREATE INDEX IF NOT EXISTS ix_orders_user_id ON orders (user_id)"
        ))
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
app.include_router(master_data.router, prefix=settings.API_V1_STR)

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
