#!/usr/bin/env python3
"""Monta el Short final 1080x1920 a partir de escenas.json, img/, voz y palabras.

Uso: python3 montar.py <carpeta_video> <corto|largo>
Salida: <carpeta_video>/final_<version>.mp4
"""
import json, os, random, subprocess, sys, glob

AQUI = os.path.dirname(os.path.abspath(__file__))
RECURSOS = os.path.join(AQUI, "..", "recursos")
FUENTES = os.path.join(RECURSOS, "fuentes")
W, H, FPS = 1080, 1920, 30


def sh(cmd):
    subprocess.run(cmd, check=True)


def duracion(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", f]).decode())


def movimiento(tipo, frames):
    """Expresiones zoompan (sobre imagen escalada al doble)."""
    d = max(frames - 1, 1)
    z_in, z_out = f"1+0.18*on/{d}", f"1.18-0.18*on/{d}"
    cx, cy = "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"
    return {
        "zoom_in": (z_in, cx, cy),
        "zoom_out": (z_out, cx, cy),
        "pan_left": ("1.15", f"(iw-iw/zoom)*(1-on/{d})", cy),
        "pan_right": ("1.15", f"(iw-iw/zoom)*on/{d}", cy),
        "pan_up": ("1.15", cx, f"(ih-ih/zoom)*(1-on/{d})"),
        "pan_down": ("1.15", cx, f"(ih-ih/zoom)*on/{d}"),
        "shake": (f"1.12+0.04*on/{d}", f"{cx}+18*sin(on*1.9)", f"{cy}+14*cos(on*2.3)"),
    }.get(tipo, (z_in, cx, cy))


def clip_imagen(img, salida, seg, mov, trans_in, trans_out):
    frames = max(int(round(seg * FPS)), 2)
    z, x, y = movimiento(mov, frames)
    vf = (f"scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
          f"zoompan=z='{z}':x='{x}':y='{y}':d={frames}:s={W}x{H}:fps={FPS},setsar=1")
    if trans_in == "flash":
        vf += ",fade=t=in:st=0:d=0.18:color=white"
    if trans_out == "fundido":
        vf += f",fade=t=out:st={max(seg-0.5,0):.2f}:d=0.5"
    sh(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", img, "-vf", vf, "-frames:v", str(frames),
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", salida])


def clip_parallax(fondo, frente, salida, seg, trans_in, trans_out):
    """Fondo con paneo lento + sujeto (fondo verde quitado) con zoom más rápido."""
    frames = max(int(round(seg * FPS)), 2)
    d = frames - 1
    fc = (f"[0:v]scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
          f"zoompan=z='1.12':x='(iw-iw/zoom)*on/{d}':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS}[bg];"
          f"[1:v]scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
          f"zoompan=z='1+0.22*on/{d}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS},"
          f"colorkey=0x00FF00:0.35:0.12[fg];[bg][fg]overlay=0:0,setsar=1")
    if trans_in == "flash":
        fc += ",fade=t=in:st=0:d=0.18:color=white"
    if trans_out == "fundido":
        fc += f",fade=t=out:st={max(seg-0.5,0):.2f}:d=0.5"
    sh(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", fondo, "-loop", "1", "-i", frente,
        "-filter_complex", fc, "-frames:v", str(frames), "-c:v", "libx264", "-preset", "veryfast",
        "-crf", "18", "-pix_fmt", "yuv420p", salida])


def ts(t):
    h, r = divmod(max(t, 0), 3600); m, s = divmod(r, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def subtitulos_ass(palabras, gancho, ruta):
    cab = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Anton,112,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,7,3,2,60,60,520,1
Style: Gancho,Anton,118,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,9,4,8,60,60,260,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lineas = []
    if gancho:
        lineas.append(f"Dialogue: 1,{ts(0)},{ts(1.8)},Gancho,,0,0,0,,{{\\fad(0,200)}}{gancho.upper()}")
    # grupos de hasta 3 palabras, cortando en fin de frase o puntuación
    grupos, g = [], []
    for i, p in enumerate(palabras):
        g.append(p)
        sig = palabras[i + 1] if i + 1 < len(palabras) else None
        if len(g) == 3 or not sig or sig["frase"] != p["frase"] or p["palabra"][-1] in ".,;:!?…":
            grupos.append(g); g = []
    for g in grupos:
        for k, p in enumerate(g):
            fin = g[k + 1]["inicio"] if k + 1 < len(g) else p["fin"] + 0.12
            partes = []
            for j, q in enumerate(g):
                txt = q["palabra"].upper()
                if j == k:
                    partes.append("{\\c&H00E5FF&\\fscx112\\fscy112}" + txt + "{\\c&HFFFFFF&\\fscx100\\fscy100}")
                elif q["clave"]:
                    partes.append("{\\c&H00E5FF&}" + txt + "{\\c&HFFFFFF&}")
                else:
                    partes.append(txt)
            lineas.append(f"Dialogue: 0,{ts(p['inicio'])},{ts(fin)},Sub,,0,0,0,,{' '.join(partes)}")
    open(ruta, "w", encoding="utf-8").write(cab + "\n".join(lineas) + "\n")


def main():
    carpeta, version = sys.argv[1], sys.argv[2]
    esc = json.load(open(os.path.join(carpeta, "escenas.json"), encoding="utf-8"))
    palabras = json.load(open(os.path.join(carpeta, f"palabras_{version}.json"), encoding="utf-8"))
    voz = os.path.join(carpeta, f"voz_{version}.mp3")
    total = duracion(voz) + 0.4
    escenas = [e for e in esc["escenas"] if version == "largo" or not e.get("solo_largo")]

    # inicio de cada frase según la voz
    ini_frase = {}
    for p in palabras:
        ini_frase.setdefault(p["frase"], p["inicio"])
    # reparte: escenas de la misma frase se dividen su tramo
    por_frase = {}
    for e in escenas:
        f = e.get("frase_largo", e["frase"]) if version == "largo" else e["frase"]
        por_frase.setdefault(f, []).append(e)
    frases = sorted(por_frase)
    tramos = []
    for i, f in enumerate(frases):
        a = 0.0 if i == 0 else ini_frase.get(f, 0)
        b = ini_frase.get(frases[i + 1], total) if i + 1 < len(frases) else total
        lst = por_frase[f]
        for k, e in enumerate(lst):
            tramos.append((e, a + (b - a) * k / len(lst), a + (b - a) * (k + 1) / len(lst)))

    tmp = os.path.join(carpeta, "_clips"); os.makedirs(tmp, exist_ok=True)
    lista = []
    for i, (e, a, b) in enumerate(tramos):
        seg = b - a
        out = os.path.join(tmp, f"{i:03d}.mp4")
        n = e["n"]
        trans_out = "fundido" if i == len(tramos) - 1 and e.get("transicion") == "fundido" else ""
        fondo = os.path.join(carpeta, "img", f"escena_{n}_fondo.png")
        frente = os.path.join(carpeta, "img", f"escena_{n}_frente.png")
        if e.get("movimiento") == "parallax" and os.path.exists(fondo) and os.path.exists(frente):
            clip_parallax(fondo, frente, out, seg, e.get("transicion"), trans_out)
        else:
            img = os.path.join(carpeta, "img", f"escena_{n}.png")
            if not os.path.exists(img):
                img = fondo
            clip_imagen(img, out, seg, e.get("movimiento", "zoom_in"), e.get("transicion"), trans_out)
        lista.append(out)
    concat = os.path.join(tmp, "lista.txt")
    open(concat, "w").write("".join(f"file '{os.path.abspath(l)}'\n" for l in lista))
    video = os.path.join(tmp, "video.mp4")
    sh(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", concat, "-c", "copy", video])

    campo = "texto_pantalla_largo" if version == "largo" else "texto_pantalla"
    gancho = next((e.get(campo) or e.get("texto_pantalla") for e in escenas
                   if e.get(campo) or e.get("texto_pantalla")), "")
    ass = os.path.join(tmp, "subs.ass")
    subtitulos_ass(palabras, gancho, ass)

    # música: primera pista del mood (si hay) con ducking bajo la voz
    musicas = sorted(glob.glob(os.path.join(RECURSOS, "musica", esc.get("musica_mood", ""), "*.mp3")))
    salida = os.path.join(carpeta, f"final_{version}.mp4")
    vf = f"ass={ass}:fontsdir={FUENTES}"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", voz]
    if musicas:
        cmd += ["-stream_loop", "-1", "-i", random.choice(musicas),
                "-filter_complex",
                f"[0:v]{vf}[v];[2:a]volume=0.35[m];[m][1:a]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[md];"
                f"[1:a][md]amix=inputs=2:duration=first:normalize=0[a]",
                "-map", "[v]", "-map", "[a]"]
    else:
        cmd += ["-filter_complex", f"[0:v]{vf}[v]", "-map", "[v]", "-map", "1:a"]
    cmd += ["-t", f"{total:.2f}", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
            "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", salida]
    sh(cmd)
    for l in lista: os.remove(l)
    print(f"OK {salida} duracion={duracion(salida):.1f}s escenas={len(tramos)}")


if __name__ == "__main__":
    main()
