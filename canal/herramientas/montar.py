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


MAX_PLANO = 4.0      # s: ningún plano puede durar más (se parte en varios)
COLA_FINAL = 0.25    # s de silencio tras la última palabra (bucle "sin respiración", <=0,3)
# movimiento del 2.º trozo cuando un plano largo se parte: distinto del primero
SEGUNDO_MOV = {"zoom_in": "pan_right", "zoom_out": "pan_left", "pan_left": "zoom_in", "pan_right": "zoom_out",
               "pan_up": "zoom_out", "pan_down": "zoom_in", "shake": "zoom_out", "parallax": "zoom_out"}


def fin_voz(voz, palabras):
    """Instante en que deja de sonar la voz (silencedetect), con la última palabra como respaldo."""
    total = duracion(voz)
    log = subprocess.run(["ffmpeg", "-i", voz, "-af", "silencedetect=n=-40dB:d=0.15", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    ini = [float(l.split("silence_start:")[1]) for l in log.splitlines() if "silence_start:" in l]
    fins = [float(l.split("silence_end:")[1].split("|")[0]) for l in log.splitlines() if "silence_end:" in l]
    ultima = palabras[-1]["fin"] if palabras else total
    if ini and (len(fins) < len(ini) or fins[-1] >= total - 0.1):  # el último silencio llega al final
        return min(ini[-1], ultima)
    return min(total, ultima)


def movimiento(tipo, frames, recorte=0.0):
    """Expresiones zoompan (sobre imagen escalada al doble). `recorte` acerca el encuadre base."""
    d = max(frames - 1, 1)
    r = recorte
    z_in, z_out = f"{1+r:.3f}+0.18*on/{d}", f"{1.18+r:.3f}-0.18*on/{d}"
    cx, cy = "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"
    return {
        "zoom_in": (z_in, cx, cy),
        "zoom_out": (z_out, cx, cy),
        "pan_left": (f"{1.15+r:.3f}", f"(iw-iw/zoom)*(1-on/{d})", cy),
        "pan_right": (f"{1.15+r:.3f}", f"(iw-iw/zoom)*on/{d}", cy),
        "pan_up": (f"{1.15+r:.3f}", cx, f"(ih-ih/zoom)*(1-on/{d})"),
        "pan_down": (f"{1.15+r:.3f}", cx, f"(ih-ih/zoom)*on/{d}"),
        "shake": (f"1.12+0.04*on/{d}", f"{cx}+18*sin(on*1.9)", f"{cy}+14*cos(on*2.3)"),
    }.get(tipo, (z_in, cx, cy))


def clip_imagen(img, salida, frames, mov, trans_in, trans_out, recorte=0.0):
    frames = max(frames, 2); seg = frames / FPS
    z, x, y = movimiento(mov, frames, recorte)
    vf = (f"scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
          f"zoompan=z='{z}':x='{x}':y='{y}':d={frames}:s={W}x{H}:fps={FPS},setsar=1")
    if trans_in == "flash":
        vf += ",fade=t=in:st=0:d=0.18:color=white"
    if trans_out == "fundido":
        vf += f",fade=t=out:st={max(seg-0.5,0):.2f}:d=0.5"
    sh(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", img, "-vf", vf, "-frames:v", str(frames),
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", salida])


def clip_parallax(fondo, frente, salida, frames, trans_in, trans_out):
    """Fondo con paneo lento + sujeto (fondo verde quitado) con zoom más rápido."""
    frames = max(frames, 2); seg = frames / FPS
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
Style: Gancho,Anton,150,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,9,4,8,60,60,260,1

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
    for gi, g in enumerate(grupos):
        sig_ini = grupos[gi + 1][0]["inicio"] if gi + 1 < len(grupos) else None
        for k, p in enumerate(g):
            fin = g[k + 1]["inicio"] if k + 1 < len(g) else p["fin"] + 0.12
            if sig_ini is not None:
                fin = min(fin, sig_ini)  # nunca dos eventos a la vez (libass los apilaría)
            partes = []
            for j, q in enumerate(g):
                txt = q["palabra"].upper()
                # amarillo SOLO para la palabra clave; la que suena se marca con tamaño
                color = "{\\c&H00E5FF&}" if q["clave"] else ""
                if j == k:
                    partes.append(color + "{\\fscx118\\fscy118}" + txt + "{\\c&HFFFFFF&\\fscx100\\fscy100}")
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
    voz_fin = fin_voz(voz, palabras)
    total = voz_fin + COLA_FINAL  # cola corta: la última frase enlaza con la primera (bucle)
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

    # planos de más de MAX_PLANO s: se parten en trozos iguales (misma imagen, otro movimiento y recorte)
    max_f = int(MAX_PLANO * FPS)
    planos = []
    for e, a, b in tramos:
        fa, fb = int(round(a * FPS)), int(round(b * FPS))
        partes = -(-(fb - fa) // max_f)  # techo
        cortes = [fa + (fb - fa) * k // partes for k in range(partes + 1)]
        for k in range(partes):
            planos.append((e, k, cortes[k], cortes[k + 1]))

    tmp = os.path.join(carpeta, f"_clips_{version}"); os.makedirs(tmp, exist_ok=True)
    lista = []
    for i, (e, parte, fa, fb) in enumerate(planos):
        seg = fb - fa  # frames por límites acumulados: sin deriva
        out = os.path.join(tmp, f"{i:03d}.mp4")
        n = e["n"]
        # sin fundido a negro al final: el último fotograma debe enlazar con el primero (bucle)
        trans_out = ""
        fondo = os.path.join(carpeta, "img", f"escena_{n}_fondo.png")
        frente = os.path.join(carpeta, "img", f"escena_{n}_frente.png")
        img = os.path.join(carpeta, "img", f"escena_{n}.png")
        if not os.path.exists(img):
            img = fondo
        mov = e.get("movimiento", "zoom_in")
        if parte == 0 and mov == "parallax" and os.path.exists(fondo) and os.path.exists(frente):
            clip_parallax(fondo, frente, out, seg, e.get("transicion"), trans_out)
        elif parte == 0:
            clip_imagen(img, out, seg, mov, e.get("transicion"), trans_out)
        else:
            # trozo extra: sin flash/shake (solo en el giro), otro movimiento y encuadre más cerrado
            mov2 = SEGUNDO_MOV.get(mov, "pan_left") if parte % 2 else mov.replace("shake", "zoom_in")
            clip_imagen(img, out, seg, mov2, "corte", trans_out, recorte=0.12)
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

    # música: una pista al azar del mood (si hay) con ducking bajo la voz
    musicas = sorted(glob.glob(os.path.join(RECURSOS, "musica", esc.get("musica_mood", ""), "*.mp3")))
    salida = os.path.join(carpeta, f"final_{version}.mp4")
    vf = f"ass={ass}:fontsdir={FUENTES}"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", voz]
    fc, mezcla, idx = f"[0:v]{vf}[v];", ["[vz]"], 2
    if musicas:
        # base -14 dB; el ducking (ratio 8) la baja ~10 dB más mientras habla: ~-24 dB bajo la voz
        cmd += ["-stream_loop", "-1", "-i", random.choice(musicas)]
        fc += (f"[1:a]asplit[vs][vsc];[vs]apad[vz];[{idx}:a]volume=-14dB[m];"
               f"[m][vsc]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=300[md];")
        mezcla.append("[md]"); idx += 1
    else:
        fc += "[1:a]apad[vz];"
    # sfx: whoosh en cada cambio de plano, impacto en los giros (flash/shake), si existen
    sfx = lambda nombre: sorted(glob.glob(os.path.join(RECURSOS, "sfx", f"*{nombre}*")))
    eventos = []
    for i, (e, parte, fa, fb) in enumerate(planos):
        a = fa / FPS
        giro = parte == 0 and (e.get("transicion") == "flash" or e.get("movimiento") == "shake")
        if giro and sfx("impacto"):
            eventos.append((random.choice(sfx("impacto")), a, -6))
        elif i > 0 and sfx("whoosh"):
            eventos.append((random.choice(sfx("whoosh")), max(a - 0.15, 0), -14))
    for k, (f, t, db) in enumerate(eventos):
        cmd += ["-i", f]
        ms = int(t * 1000)
        fc += f"[{idx}:a]volume={db}dB,adelay={ms}|{ms}[s{k}];"
        mezcla.append(f"[s{k}]"); idx += 1
    if len(mezcla) > 1:
        fc += f"{''.join(mezcla)}amix=inputs={len(mezcla)}:duration=first:normalize=0[a]"
    else:
        fc += "[vz]anull[a]"
    cmd += ["-filter_complex", fc, "-map", "[v]", "-map", "[a]"]
    cmd += ["-t", f"{total:.2f}", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
            "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", salida]
    sh(cmd)
    for l in lista: os.remove(l)
    largo = max((fb - fa) / FPS for _, _, fa, fb in planos)
    print(f"OK {salida} duracion={duracion(salida):.2f}s escenas={len(tramos)} planos={len(planos)} "
          f"plano_max={largo:.2f}s voz_fin={voz_fin:.2f}s cola={total - voz_fin:.2f}s")


if __name__ == "__main__":
    main()
