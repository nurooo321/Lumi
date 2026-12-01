
from PIL import Image, ImageDraw
from pathlib import Path

SIZE = 1254

ROOT = Path("public/mascot/accessories")

def create_bow(folder, color):
    image = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    draw.polygon(
        [(780, 290), (650, 205), (625, 315), (770, 335)],
        fill=color,
        outline="#B96F91",
        width=10
    )
    draw.polygon(
        [(780, 290), (910, 205), (935, 315), (790, 335)],
        fill=color,
        outline="#B96F91",
        width=10
    )
    draw.ellipse(
        (745, 260, 815, 330),
        fill="#D96F9A",
        outline="#B96F91",
        width=8
    )

    image.save(folder / "bow.png")

def create_flower(folder):
    image = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    cx, cy = 780, 290

    for x, y in [(0, -45), (45, 0), (0, 45), (-45, 0), (32, -32), (-32, -32)]:
        draw.ellipse(
            (cx+x-30, cy+y-30, cx+x+30, cy+y+30),
            fill="#F5A6C5",
            outline="#C87599",
            width=5
        )

    draw.ellipse(
        (cx-23, cy-23, cx+23, cy+23),
        fill="#F5D36F",
        outline="#C49B35",
        width=4
    )

    image.save(folder / "flower.png")

def create_clips(folder):
    image = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    draw.rounded_rectangle(
        (745, 250, 820, 330),
        radius=25,
        fill="#F4A6C1",
        outline="#B96F91",
        width=8
    )

    draw.ellipse(
        (765, 270, 800, 305),
        fill="#FFFFFF"
    )

    image.save(folder / "clips.png")

for gender in ["girl", "boy"]:
    folder = ROOT / gender
    folder.mkdir(parents=True, exist_ok=True)

    create_bow(folder, "#EF91B5")
    create_flower(folder)
    create_clips(folder)

print("Saç aksesuarları oluşturuldu.")
