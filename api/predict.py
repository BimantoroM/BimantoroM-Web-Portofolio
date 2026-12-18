import os
import traceback
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd

app = FastAPI()

ALLOWED_ORIGINS = [
    "https://bimantoromastra.vercel.app",
    "https://bimantoromastra-h46byz08x-bima-3c16.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "artifacts", "model_pipeline.joblib")
)
_model = None

def get_model():
    global _model
    if _model is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")
        _model = joblib.load(MODEL_PATH)
    return _model

class HouseInput(BaseModel):
    land_area: float
    building_area: float
    bedrooms: int
    bathrooms: int
    neighborhood: str
    central_ac: int

def run_prediction(data: HouseInput):
    try:
        model = get_model()
        df = pd.DataFrame([data.model_dump()])
        pred = model.predict(df)[0]
        return {"predicted_price": float(pred)}
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail={
                "error": str(exc),
                "type": type(exc).__name__,
                "model_path": MODEL_PATH,
                "trace": traceback.format_exc().splitlines()[-5:],
            },
        )

@app.get("/api/predict")
@app.get("/predict")
def health():
    return {"status": "ok", "model_exists": os.path.exists(MODEL_PATH), "model_path": MODEL_PATH}

@app.post("/api/predict")
@app.post("/predict")
def predict(data: HouseInput):
    return run_prediction(data)