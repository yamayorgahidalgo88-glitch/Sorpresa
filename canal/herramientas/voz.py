#!/usr/bin/env python3
"""Genera la locución de un guion y los tiempos de cada palabra.

Uso: python3 voz.py guion.md <corto|largo> carpeta_salida [--velocidad 1.08]
Salida: voz_<version>.mp3 (normalizado a -14 LUFS) y palabras_<version>.json

Motor: Piper (local, CPU) con la voz es_ES-davefx-medium (se descarga sola).
Cada frase se sintetiza aparte; los tiempos de palabra se reparten por longitud dentro de la frase.
Antes de monetizar, revisar licencia de la voz o pasar a Azure/ElevenLabs (ver README).
"""
import argparse, json, os, re, subprocess, wave, urllib.request
from piper import PiperVoice, SynthesisConfig

AQUI = os.path.dirname(os.path.abspath(__file__))
VOZ = "es_ES-davefx-medium"
URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_ES/davefx/medium/"
PAUSA = 0.25  # segundos entre frases
LIMPIA = ".,;:¡!¿?\"'()…—-"
# Solo afecta a la síntesis (los subtítulos conservan la grafía original)
PRONUNCIA = {"Calais": "Calé", "Glasgow": "Glásgou"}


def pronunciar(f):
    for k, v in PRONUNCIA.items():
        f = re.sub(rf"\b{k}\b", v, f)
    return f


def modelo():
    d = os.path.join(AQUI, "voces"); os.makedirs(d, exist_ok=True)
    for ext in (".onnx", ".onnx.json"):
        p = os.path.join(d, VOZ + ext)
        if not os.path.exists(p):
            urllib.request.urlretrieve(URL + VOZ + ext, p)
    return os.path.join(d, VOZ + ".onnx")


def leer_frases(guion, version):
    texto = open(guion, encoding="utf-8").read()
    titulo = "# Guion corto" if version == "corto" else "# Guion largo"
    bloque = re.split(r"\n# ", texto.split(titulo, 1)[1], maxsplit=1)[0]
    return [m.group(1).strip() for m in re.finditer(r"^\s*\d+\.\s+(.+)$", bloque, re.M)]


def main():
    a = argparse.ArgumentParser()
    a.add_argument("guion"); a.add_argument("version", choices=["corto", "largo"]); a.add_argument("salida")
    a.add_argument("--velocidad", type=float, default=1.08)
    x = a.parse_args()
    os.makedirs(x.salida, exist_ok=True)
    voz = PiperVoice.load(modelo())
    cfg = SynthesisConfig(length_scale=1 / x.velocidad)
    frases = leer_frases(x.guion, x.version)
    tmp = os.path.join(x.salida, "_tmp"); os.makedirs(tmp, exist_ok=True)
    palabras, t, lista = [], 0.0, []
    for n, f in enumerate(frases, 1):
        wav = os.path.join(tmp, f"{n:02d}.wav")
        with wave.open(wav, "wb") as w:
            voz.synthesize_wav(pronunciar(f.replace("*", "")), w, syn_config=cfg)
        with wave.open(wav) as w:
            dur = w.getnframes() / w.getframerate()
        lista.append(wav)
        # reparto por letras (+1 por palabra) dentro de la frase
        claves = {c.lower().strip(LIMPIA) for g in re.findall(r"\*([^*]+)\*", f) for c in g.split()}
        ws = f.replace("*", "").split()
        pesos = [len(w) + 1 for w in ws]; total = sum(pesos); ini = t + 0.05; util = dur - 0.15
        for w, p in zip(ws, pesos):
            d = util * p / total
            palabras.append({"palabra": w, "inicio": round(ini, 3), "fin": round(ini + d, 3),
                             "clave": w.lower().strip(LIMPIA) in claves, "frase": n})
            ini += d
        t += dur + PAUSA
    # concatena con pausas y normaliza
    filtro = "".join(f"[{i}:a]apad=pad_dur={PAUSA}[a{i}];" for i in range(len(lista)))
    filtro += "".join(f"[a{i}]" for i in range(len(lista))) + f"concat=n={len(lista)}:v=0:a=1,alimiter=limit=0.5:level=false[o]"
    final = os.path.join(x.salida, f"voz_{x.version}.mp3")
    junto = os.path.join(tmp, "junto.wav")
    cmd = ["ffmpeg", "-y", "-loglevel", "error"] + sum((["-i", l] for l in lista), []) + \
          ["-filter_complex", filtro, "-map", "[o]", junto]
    subprocess.run(cmd, check=True)
    # normalización -14 LUFS en dos pasadas (una sola pasada se queda ~2 dB corta en voz)
    ln = "loudnorm=I=-14:TP=-1.5:LRA=11"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", junto, "-af", ln + ":print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True, check=True).stderr
    m = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
    ln += (f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
           f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", junto, "-af", ln, "-ar", "44100", "-b:a", "192k", final],
                   check=True)
    os.remove(junto)
    for l in lista: os.remove(l)
    os.rmdir(tmp)
    json.dump(palabras, open(os.path.join(x.salida, f"palabras_{x.version}.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print(f"OK {final} duracion={t:.1f}s frases={len(frases)} palabras={len(palabras)}")


if __name__ == "__main__":
    main()
