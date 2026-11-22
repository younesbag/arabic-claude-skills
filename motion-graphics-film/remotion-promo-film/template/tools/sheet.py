# python tools/sheet.py <dir> <out.jpg> [cols] [width]
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
w = int(sys.argv[4]) if len(sys.argv) > 4 else 480
files = sorted(glob.glob(os.path.join(d, '*.png')))
ims = [Image.open(f).convert('RGB') for f in files]
h = int(w * ims[0].height / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (w + 6), rows * (h + 6)), (20, 20, 20))
dr = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(zip(files, ims)):
    x, y = (i % cols) * (w + 6), (i // cols) * (h + 6)
    sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y))
    fr = int(os.path.basename(f)[1:6])
    # stamp bottom-right, so it never covers labels/content at the top-left of a frame
    dr.rectangle([x + w - 112, y + h - 24, x + w, y + h], fill=(0, 0, 0))
    dr.text((x + w - 108, y + h - 20), f"{fr} {fr/60:.2f}s", fill=(255, 255, 0))
sheet.save(out, quality=90)
print(out, sheet.size)
