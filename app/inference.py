# app/inference.py

import os
import torch
import torchvision.transforms as transforms
from PIL import Image
from app.gradcam import generate_gradcam
import cv2
import numpy as np
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

BASE_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.join(BASE_DIR, "models", "best_model.pth")


def load_model():
    import torchvision.models as models
    import torch.nn as nn

    model = models.resnet18(weights=None)

    # ✅ EXACT MATCH (FINAL FIX)
    model.fc = nn.Sequential(
        nn.Linear(model.fc.in_features, 128),  # fc.0
        nn.ReLU(),                             # fc.1
        nn.Dropout(p=0.5),                     # fc.2 (NO weights → matches your file)
        nn.Linear(128, 1)                      # fc.3
    )

    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(f"❌ Model not found at {MODEL_PATH}")

    state_dict = torch.load(MODEL_PATH, map_location=device)
    model.load_state_dict(state_dict)

    model.to(device)
    model.eval()

    print("✅ Model loaded successfully!")

    return model


model = load_model()


transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
])

def predict_with_heatmap(image: Image.Image):
        image_tensor = transform(image).unsqueeze(0).to(device)

        prediction, prob = predict_image(image)

    # 🔥 target layer (IMPORTANT)
        target_layer = model.layer4[-1]

        cam = generate_gradcam(model, image_tensor, target_layer)

    # convert to heatmap
        heatmap = cv2.applyColorMap(np.uint8(255 * cam), cv2.COLORMAP_JET)

        return prediction, prob, heatmap

def predict_image(image: Image.Image, threshold=0.5):
    try:
        image = image.convert("RGB")
        image = transform(image).unsqueeze(0).to(device)

        with torch.no_grad():
            output = model(image)
            prob = torch.sigmoid(output).item()

        prediction = "Positive" if prob > threshold else "Negative"

        return prediction, float(prob)

    except Exception as e:
        print(f"❌ Prediction error: {e}")
        return "Error", 0.0
    
    