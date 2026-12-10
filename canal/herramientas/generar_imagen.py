#!/usr/bin/env python3
"""Genera una imagen con FLUX.1 schnell (Space de Hugging Face, API Gradio).

Uso: python3 generar_imagen.py "<prompt>" salida.png [--seed N] [--ancho 768] [--alto 1344]
"""
import argparse, json, os, sys, time
import requests

BASE = "https://black-forest-labs-flux-1-schnell.hf.space/gradio_api"
CA = "/root/.ccr/ca-bundle.crt"
VERIFY = os.environ.get("REQUESTS_CA_BUNDLE") or (CA if os.path.exists(CA) else True)


def generar(prompt, salida, seed=None, ancho=768, alto=1344, pasos=4):
    datos = [prompt, seed or 0, seed is None, ancho, alto, pasos]
    r = requests.post(f"{BASE}/call/infer", json={"data": datos}, timeout=60, verify=VERIFY)
    r.raise_for_status()
    evento = r.json()["event_id"]
    r = requests.get(f"{BASE}/call/infer/{evento}", timeout=300, verify=VERIFY, stream=True)
    r.raise_for_status()
    tipo = None
    for linea in r.iter_lines(decode_unicode=True):
        if linea.startswith("event:"):
            tipo = linea.split(":", 1)[1].strip()
        elif linea.startswith("data:") and tipo in ("complete", "error"):
            carga = linea.split(":", 1)[1].strip()
            if tipo == "error":
                raise RuntimeError(f"La Space devolvió error: {carga}")
            resultado = json.loads(carga)
            img, semilla = resultado[0], resultado[1]
            url = img["url"] if isinstance(img, dict) else img
            png = requests.get(url, timeout=120, verify=VERIFY)
            png.raise_for_status()
            os.makedirs(os.path.dirname(os.path.abspath(salida)), exist_ok=True)
            with open(salida, "wb") as f:
                f.write(png.content)
            return semilla
    raise RuntimeError("La Space no devolvió resultado")


def generar_pollinations(prompt, salida, seed=None, ancho=768, alto=1344):
    """Reserva (solo pruebas): Pollinations, modelo flux. Pide un 8 % más de alto y recorta la marca de agua inferior."""
    from urllib.parse import quote
    from PIL import Image
    import io
    alto_extra = int(alto * 1.08)
    url = (f"https://image.pollinations.ai/prompt/{quote(prompt)}?width={ancho}&height={alto_extra}"
           f"&model=flux&nologo=true&seed={seed or int(time.time()) % 100000}")
    r = requests.get(url, timeout=180, verify=VERIFY)
    r.raise_for_status()
    img = Image.open(io.BytesIO(r.content)).convert("RGB")
    img = img.crop((0, 0, img.width, img.height - (alto_extra - alto))).resize((ancho, alto))
    os.makedirs(os.path.dirname(os.path.abspath(salida)), exist_ok=True)
    img.save(salida)
    return seed


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("prompt"); p.add_argument("salida")
    p.add_argument("--seed", type=int); p.add_argument("--ancho", type=int, default=768)
    p.add_argument("--alto", type=int, default=1344)
    p.add_argument("--motor", choices=["auto", "pollinations"], default="pollinations",
                   help="pollinations (gratis, por defecto) o auto (prueba antes la Space FLUX)")
    a = p.parse_args()
    if a.motor == "pollinations":
        pass
    else:
      try:
        s = generar(a.prompt, a.salida, a.seed, a.ancho, a.alto)
        print(f"OK flux-space {a.salida} semilla={s}")
        sys.exit(0)
      except Exception as e:
        print(f"Space FLUX no disponible ({e}); uso Pollinations", file=sys.stderr)
    for intento in range(3):
        try:
            generar_pollinations(a.prompt, a.salida, a.seed, a.ancho, a.alto)
            print(f"OK pollinations {a.salida}")
            sys.exit(0)
        except Exception as e:
            print(f"Intento {intento + 1} falló: {e}", file=sys.stderr)
            time.sleep(10 * (intento + 1))
    sys.exit(1)
