import torch
import torch.nn.functional as F
import numpy as np
import cv2
from PIL import Image
from torchvision import transforms

from ml.model import get_model

# ---------------- CONFIG ----------------
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
THRESHOLD = 0.7  # 🔥 IMPORTANT FIX

# ---------------- LOAD MODEL ----------------
model = get_model().to(DEVICE)
model.load_state_dict(torch.load("outputs/models/best_model.pth", map_location=DEVICE))
model.eval()

# ---------------- TRANSFORM ----------------
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
])

# ---------------- PREDICT + HEATMAP ----------------
def predict_with_heatmap(image: Image.Image):
    """
    Input: PIL Image
    Output: prediction (str), probability (float), heatmap (numpy array)
    """

    # Preprocess
    img_tensor = transform(image).unsqueeze(0).to(DEVICE)

    # Forward pass
    with torch.no_grad():
        output = model(img_tensor)
        prob = torch.sigmoid(output).item()

    if prob >= THRESHOLD:
        prediction = "Positive"
    else:
        prediction = "Negative"

    # ---------------- SIMPLE HEATMAP ----------------
    # (same logic you were using, cleaned)
    img_np = np.array(image.resize((224, 224)))
    heatmap = cv2.applyColorMap(
        cv2.normalize(img_np.mean(axis=2), None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8),
        cv2.COLORMAP_JET
    )

    return prediction, prob, heatmap

