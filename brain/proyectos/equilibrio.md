# Equilibrio (simulación 2026-12-16, ★2, nivel de carta 1)
Herramienta: tools/torneo.js (duelos 1v1 todos contra todos y equipos de 4 al azar con el mismo coste total, 12-14) + tools/torneo_resumen.py.
- Media nuevos vs antiguos por coste ≈ 50 % en equipos: los antiguos NO van por detrás en fuerza; el problema son casos sueltos.
- Demasiado fuertes (equipos/duelos): Barwinn 70/83 %, Duno 70/94, Barny 69/33, Sevora 72/94, Clomny 62/100, Kairo 61/92, Jaspe 66/70.
- Demasiado débiles: Wyrex 19/0 %, Paira 33/66, Feirón 34/39, Nelu 40/16, Pomona 39/22, Intian 40/55, Fix 40/9, Bushi 40/30.
- Sevora: las notas decían recarga 1,2 s, pero en el código está en 1 s.
- Aplicados los ajustes (decisión 76). Resultado en equipos (antes → después): Barwinn 70→58, Duno 70→64, Sevora 72→57, Clomny 62→55, Kairo 61→51, Paira 33→52, Pomona 39→47, Fix 40→48, Intian 40→46, Bushi 40→42.
- Siguen fuera de rango: Barny 71 % (la cura no era la causa), Wyrex 27 %, Feirón 34 %, Nelu 40 %, Duno algo alto (64 %).
- 2.º ajuste (decisión 77): Feirón 34→41 %, Nelu 40→42, Duno 64→63, Wyrex 27→28 (casi sin efecto: su problema es de diseño, no de números). Barny 68 % sin tocar por decisión del usuario.
- 2026-12-16 (v4, 2100 batallas de equipos, con Batisko, Clomny 40 y Nelu recarga 1,3): Batisko 57,5 % (bien, parte alta). Nelu 47,6. Clomny 67,4 (alto otra vez tras volver a 40). Barny 70, Jaspe 70, Duno 66, Barwinn 61,5. Bajos: Wyrex 30, Bushi 36,5, Feirón 39, Dirk 39, Mory 40.
- 2026-12-16 (v5, Clomny 37; 1400 equipos + 1122 duelos 1v1 a ★2). Equipos %: Barwinn 68, Duno 67, Barny 67, Jaspe 65, Ogul 60, Batisko 60, Kairo 59, Lodon 58, Crowan 57, Bolab 56, Peipo 53, Aly/Nelu/Sevora 52, Rogue/Jess/Ayew 51, Clomny/Mauna 50, Paira 47, Kogi 46, Intian 45, Pomona/Rix 44, Fix/Blob 43, Orión 42, Artur/Umbra/Bushi 40, Mory 39, Feirón 38, Dirk 37, Wyrex 32.
- 2026-12-16 (Sise, 1800 equipos ×3 pruebas): diseño 58/60/90 → 83,6 %; 45/40/60 → 69,2 %; 40/35/52 → 62,5 % (aplicado). Duelos ★2 con el diseño original: 75 %.
- 2026-12-16 (Sise, prueba a petición, sin aplicar): daño original 58/60/90 con muda al 20 % a ★2 → 84,0 %; sin muda → 74,1 % (equipos, 1800). Lo publicado sigue siendo 40/35/52 con muda: 62,5 %.
