import os
import re
import numpy as np
import torch
import matplotlib.pyplot as plt
import cv2

from PIL import Image
from torchvision import transforms
from scipy.ndimage import gaussian_filter

from ml.model import get_model

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"


# ---------------- EXTRACT COORDS ----------------
def extract_coords(filename):
    match = re.search(r"x(\d+)_y(\d+)", filename)
    return int(match.group(1)), int(match.group(2))


# ---------------- LOAD MODEL ----------------
def load_model():
    model = get_model().to(DEVICE)
    model.load_state_dict(torch.load("outputs/models/best_model.pth"))
    model.eval()
    return model


# ---------------- TRANSFORM ----------------
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor()
])


# ---------------- GENERATE HEATMAP ----------------
def generate_heatmap(patient_folder):
    model = load_model()

    heatmap = {}

    for label in ["0", "1"]:
        folder = os.path.join(patient_folder, label)

        if not os.path.exists(folder):
            continue

        for file in os.listdir(folder):
            img_path = os.path.join(folder, file)

            try:
                x, y = extract_coords(file)

                img = Image.open(img_path).convert("RGB")
                img = transform(img).unsqueeze(0).to(DEVICE)

                with torch.no_grad():
                    prob = torch.sigmoid(model(img)).item()

                heatmap[(x, y)] = prob

            except Exception as e:
                print("Skipped:", file, "| Error:", e)

    return heatmap


# ---------------- BUILD GRID ----------------
def build_grid(heatmap):
    xs = [c[0] for c in heatmap]
    ys = [c[1] for c in heatmap]

    min_x, min_y = min(xs), min(ys)
    max_x, max_y = max(xs), max(ys)

    grid = np.zeros((max_y - min_y + 1, max_x - min_x + 1))

    for (x, y), v in heatmap.items():
        grid[y - min_y, x - min_x] = v

    return grid


# ---------------- VISUALIZE OVERLAY ----------------
def visualize_overlay(heatmap, patient_folder):
    if len(heatmap) == 0:
        print("❌ Empty heatmap")
        return

    grid = build_grid(heatmap)

    # 🔥 Smooth
    grid = np.power(grid, 0.3)
    grid = gaussian_filter(grid, sigma=5)

    # 🔥 Resize for visualization
    heatmap_resized = cv2.resize(grid, (512, 512), interpolation=cv2.INTER_CUBIC)
    heatmap_resized = heatmap_resized / (heatmap_resized.max() + 1e-8)

    # 🔥 Convert to color map
    heatmap_color = cv2.applyColorMap(
        np.uint8(255 * heatmap_resized),
        cv2.COLORMAP_JET
    )

    # ---------------- LOAD SAMPLE IMAGE ----------------
    sample_img_path = None

    for label in ["0", "1"]:
        folder = os.path.join(patient_folder, label)
        if os.path.exists(folder):
            files = os.listdir(folder)
            if len(files) > 0:
                sample_img_path = os.path.join(folder, files[0])
                break

    if sample_img_path is None:
        print("❌ No image found")
        return

    base_img = cv2.imread(sample_img_path)
    base_img = cv2.resize(base_img, (512, 512))

    # 🔥 Overlay
    overlay = cv2.addWeighted(base_img, 0.6, heatmap_color, 0.4, 0)

    # ---------------- SHOW ----------------
    plt.figure(figsize=(10, 5))

    plt.subplot(1, 2, 1)
    plt.title("Heatmap")
    plt.imshow(cv2.cvtColor(heatmap_color, cv2.COLOR_BGR2RGB))
    plt.axis("off")

    plt.subplot(1, 2, 2)
    plt.title("Overlay")
    plt.imshow(cv2.cvtColor(overlay, cv2.COLOR_BGR2RGB))
    plt.axis("off")

    plt.show()


# ---------------- MAIN ----------------
if __name__ == "__main__":
    patient_path = r"D:\April\idc-ai-system\ml\data\8867"

    heatmap = generate_heatmap(patient_path)
    visualize_overlay(heatmap, patient_path)