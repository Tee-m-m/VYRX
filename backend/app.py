import io

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from PIL import Image, ImageOps
from transformers import pipeline

app = FastAPI (title="VYRX Window Depth API")

#browsers on other domains can call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

#Loaded once at startup, not per request.
depth_pipe = pipeline(
    "depth-estimation",
    model="depth-anything/Depth-Anything-V2-Small-hf",
)

MAX_SIDE = 1024 #downscale big photos to keep inference fast


@app.get("/")
def health():
    return {"status": "ok"} #server confirmation


@app.post("/depth")
async def estimate_depth(file: UploadFile = File(...)):
    try:
        img = Image.open(io.BytesIO(await file.read()))
        img = ImageOps.exif_transpose(img).convert("RGB")  #fix phone rotation - 3 channel RGB
    except Exception:
        raise HTTPException(status_code = 400, detail = "Could not read image!")


    img.thumbnail((MAX_SIDE, MAX_SIDE))
    depth_img = depth_pipe(img)["depth"] #grayscale PIL image

    buf = io.BytesIO()
    depth_img.save(buf, format="PNG")
    return Response(content=buf.getvalue(), media_type="image/png")