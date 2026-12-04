#!/usr/bin/env python3
import json
import pathlib
import sys

renderer_path, bridge_path, output_path = map(pathlib.Path, sys.argv[1:])
renderer = renderer_path.read_text(encoding="utf-8")
if not renderer.startswith("export class PDCurses {"):
    raise SystemExit("Expected PDCurses class export at the start of the renderer")
renderer = renderer.replace("export class PDCurses {", "class PDCurses {", 1)
postset = "pdc_state.create = function() {\n" + renderer + "\nreturn new PDCurses();\n};"
bridge = bridge_path.read_text(encoding="utf-8")
if bridge.count("__PDC_RENDERER_POSTSET__") != 1:
    raise SystemExit("Expected one renderer postset placeholder")
output_path.parent.mkdir(parents=True, exist_ok=True)
output_path.write_text(bridge.replace("__PDC_RENDERER_POSTSET__", json.dumps(postset)),
                       encoding="utf-8")
