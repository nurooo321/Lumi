
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
MASCOT = ROOT / "public" / "mascot"

CANVAS = (1254, 1254)

# Kıyafetlerin yerleşeceği alan
MAX_WIDTH = 680
MAX_HEIGHT = 530
TOP_POSITION = 690

SOURCES = {
    "girl": [
        "hoodie-pink",
        "tee-mint",
        "overall-lilac",
        "dress-rose",
        "sweater-sky",
    ],
    "boy": [
        "hoodie-pink",
    ],
}

for gender, items in SOURCES.items():
    source_dir = MASCOT / "clothes" / gender
    output_dir = MASCOT / "layers" / gender
    output_dir.mkdir(parents=True, exist_ok=True)

    for item in items:
        source = source_dir / f"{item}.png"

        if not source.exists():
            print(f"EKSİK: {source}")
            continue

        image = Image.open(source).convert("RGBA")

        bbox = image.getchannel("A").getbbox()

        if not bbox:
            print(f"BOŞ GÖRSEL: {source}")
            continue

        image = image.crop(bbox)

        # Hem genişliğe hem yüksekliğe sığdır
        scale = min(
            MAX_WIDTH / image.width,
            MAX_HEIGHT / image.height
        )

        new_width = round(image.width * scale)
        new_height = round(image.height * scale)

        image = image.resize(
            (new_width, new_height),
            Image.Resampling.LANCZOS
        )

        canvas = Image.new(
            "RGBA",
            CANVAS,
            (0, 0, 0, 0)
        )

        x = (CANVAS[0] - new_width) // 2
        y = TOP_POSITION

        canvas.alpha_composite(image, (x, y))

        destination = output_dir / f"{item}.png"
        canvas.save(destination)

        print(
            f"OLUŞTURULDU: {destination.name} "
            f"({new_width}x{new_height})"
        )

print("İşlem tamamlandı.")
