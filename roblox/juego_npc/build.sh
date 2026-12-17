#!/usr/bin/env bash
# Genera entregables/ModoNPC.rbxl: scripts (Rojo) + museo y plaza (Lune).
# Necesita rojo (7.x) y lune (0.10.x) en el PATH.
set -e
cd "$(dirname "$0")"
rojo build -o /tmp/modonpc_base.rbxl
lune run build/construir.luau /tmp/modonpc_base.rbxl ../../entregables/ModoNPC.rbxl
