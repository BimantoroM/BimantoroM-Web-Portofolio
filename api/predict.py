import os
import traceback
import numpy as np
import pandas as pd
import joblib
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

ALLOWED_ORIGINS = [
    "https://bimantoromastra.vercel.app",
    "https://bimantoromastra-git-feat-house-price-demo-bima-3c16.vercel.app",
    "https://bimantoromastra-99pkt5k8v-bima-3c16.vercel.app",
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

EXPECTED_COLUMNS = [
    'MSSubClass', 'MSZoning', 'LotFrontage', 'LotArea', 'Street', 'Alley',
    'LotShape', 'LandContour', 'Utilities', 'LotConfig', 'LandSlope',
    'Neighborhood', 'Condition1', 'Condition2', 'BldgType', 'HouseStyle',
    'OverallQual', 'OverallCond', 'YearBuilt', 'YearRemodAdd', 'RoofStyle',
    'RoofMatl', 'Exterior1st', 'Exterior2nd', 'MasVnrType', 'MasVnrArea',
    'ExterQual', 'ExterCond', 'Foundation', 'BsmtQual', 'BsmtCond',
    'BsmtExposure', 'BsmtFinType1', 'BsmtFinSF1', 'BsmtFinType2', 'BsmtFinSF2',
    'BsmtUnfSF', 'TotalBsmtSF', 'Heating', 'HeatingQC', 'CentralAir',
    'Electrical', '1stFlrSF', '2ndFlrSF', 'LowQualFinSF', 'GrLivArea',
    'BsmtFullBath', 'BsmtHalfBath', 'FullBath', 'HalfBath', 'BedroomAbvGr',
    'KitchenAbvGr', 'KitchenQual', 'TotRmsAbvGrd', 'Functional', 'Fireplaces',
    'FireplaceQu', 'GarageType', 'GarageYrBlt', 'GarageFinish', 'GarageCars',
    'GarageArea', 'GarageQual', 'GarageCond', 'PavedDrive', 'WoodDeckSF',
    'OpenPorchSF', 'EnclosedPorch', '3SsnPorch', 'ScreenPorch', 'PoolArea',
    'PoolQC', 'Fence', 'MiscFeature', 'MiscVal', 'MoSold', 'YrSold',
    'SaleType', 'SaleCondition'
]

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

def build_feature_df(data: HouseInput) -> pd.DataFrame:
    row = {col: np.nan for col in EXPECTED_COLUMNS}
    # Mapping 6 input utama ke kolom Ames Housing
    row["LotArea"] = data.land_area
    row["GrLivArea"] = data.building_area
    row["1stFlrSF"] = data.building_area
    row["BedroomAbvGr"] = data.bedrooms
    row["FullBath"] = data.bathrooms
    row["Neighborhood"] = data.neighborhood
    row["CentralAir"] = "Y" if data.central_ac == 1 else "N"
    # Beberapa default wajar agar hasil prediksi tetap masuk akal
    row["OverallQual"] = 6
    row["OverallCond"] = 5
    row["YearBuilt"] = 2005
    row["YearRemodAdd"] = 2005
    row["GarageCars"] = 2
    row["TotRmsAbvGrd"] = max(data.bedrooms + data.bathrooms + 1, 4)
    return pd.DataFrame([row], columns=EXPECTED_COLUMNS)

def run_prediction(data: HouseInput):
    try:
        model = get_model()
        df = build_feature_df(data)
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