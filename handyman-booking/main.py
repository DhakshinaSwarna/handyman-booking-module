from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.booking_routes import router
from database import Base, engine
from models import customer, booking, booking_status_log

app = FastAPI(title="Booking Module")

# ---------------- CORS CONFIG ----------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create tables
Base.metadata.create_all(bind=engine)

app.include_router(router)
