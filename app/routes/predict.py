from fastapi import APIRouter, UploadFile, File
from PIL import Image
import io
import cv2
import base64

from app.inference import predict_with_heatmap

router = APIRouter()

@router.post("/predict")
async def predict(file: UploadFile = File(...)):
    image_bytes = await file.read()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

    prediction, prob, heatmap = predict_with_heatmap(image)

    _, buffer = cv2.imencode('.png', heatmap)
    heatmap_base64 = base64.b64encode(buffer).decode()

    return {
        "prediction": prediction,
        "confidence": prob,
        "heatmap": heatmap_base64
    }