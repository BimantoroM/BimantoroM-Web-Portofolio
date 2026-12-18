import os
import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://bimantoromastra.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "artifacts", "model_pipeline.joblib")
model = joblib.load(MODEL_PATH)

class HouseInput(BaseModel):
    land_area: float
    building_area: float
    bedrooms: int
    bathrooms: int
    neighborhood: str
    central_ac: int

@app.post("/api/predict")
def predict(data: HouseInput):
    df = pd.DataFrame([data.model_dump()])
    pred = model.predict(df)[0]
    return {"predicted_price": float(pred)}
