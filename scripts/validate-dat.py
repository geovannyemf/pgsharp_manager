#!/usr/bin/env python3
"""
Validador de archivos .dat de PGSharp
Compara estructura y contenido entre original y exportado
"""

import sys
import json

def find_bytes(haystack, needle_str):
    """Buscar una cadena en bytes"""
    needle = needle_str.encode('utf-8')
    results = []
    pos = 0
    while True:
        idx = haystack.find(needle, pos)
        if idx == -1: break
        results.append(idx)
        pos = idx + 1
    return results

def extract_json(data, key_pos, key_len):
    """Extraer JSON de una sección del .dat"""
    after_start = key_pos + key_len
    window = data[after_start:after_start+50]
    bracket_pos = -1

    for i, b in enumerate(window):
        if b == ord('[') or b == ord('{'):
            bracket_pos = i
            break

    if bracket_pos == -1: return None

    json_start = after_start + bracket_pos
    json_bytes = data[json_start:]
    depth = 0
    in_str = False
    escaped = False
    open_char = chr(json_bytes[0])
    close_char = ']' if open_char == '[' else '}'

    for i, b in enumerate(json_bytes):
        c = chr(b)
        if escaped: escaped = False; continue
        if c == '\\' and in_str: escaped = True; continue
        if c == '"': in_str = not in_str; continue
        if in_str: continue
        if c == open_char: depth += 1
        elif c == close_char:
            depth -= 1
            if depth == 0:
                try:
                    return json.loads(json_bytes[:i+1].decode('utf-8', 'replace'))
                except:
                    return None
    return None

def validate_dat(original_path, exported_path):
    """Validar un archivo .dat exportado contra el original"""

    print("=" * 70)
    print("VALIDADOR DE ARCHIVOS .DAT")
    print("=" * 70)
    print()

    # Leer archivos
    try:
        original = open(original_path, 'rb').read()
        exported = open(exported_path, 'rb').read()
    except FileNotFoundError as e:
        print(f"ERROR: Archivo no encontrado: {e}")
        sys.exit(1)

    print(f"Original:  {len(original):,} bytes")
    print(f"Exported:  {len(exported):,} bytes")
    diff_bytes = len(exported) - len(original)
    diff_pct = (diff_bytes / len(original) * 100) if len(original) > 0 else 0

    if diff_bytes == 0:
        print(f"Tamaño:    OK (idéntico)")
    elif diff_bytes > 0:
        print(f"Tamaño:    WARNING ({diff_bytes:+,} bytes, {diff_pct:+.1f}%)")
    else:
        print(f"Tamaño:    ERROR ({diff_bytes:+,} bytes, {diff_pct:+.1f}%)")

    print()
    print("-" * 70)
    print("VALIDACION DE SECCIONES")
    print("-" * 70)

    # Validar cada sección
    sections = [
        ('hlfeedsraid', 'raids', 11),
        ('hlfavor', 'favs', 7),
        ('hlfeedsquest', 'quests', 13),
        ('hlfeeds', 'feeds', 7),
    ]

    all_valid = True
    results = {}

    for key_str, field_name, expected_key_len in sections:
        print(f"\n[{field_name.upper()}] Key: {key_str}")

        # Buscar en original
        orig_hits = find_bytes(original, key_str)
        if not orig_hits:
            print(f"  Original:  NOT FOUND ❌")
            results[field_name] = None
            all_valid = False
            continue

        orig_pos = orig_hits[0]
        orig_json = extract_json(original, orig_pos, expected_key_len)
        orig_count = len(orig_json) if orig_json else 0

        # Buscar en exported
        exp_hits = find_bytes(exported, key_str)

        # Filtrar hits que sean parte de keys más largas (para hlfeeds)
        if key_str == 'hlfeeds':
            raid_pos = find_bytes(exported, 'hlfeedsraid')
            quest_pos = find_bytes(exported, 'hlfeedsquest')
            exp_hits = [h for h in exp_hits if h not in raid_pos and h not in quest_pos]

        if not exp_hits:
            print(f"  Exported:  NOT FOUND ❌")
            results[field_name] = None
            all_valid = False
            continue

        exp_pos = exp_hits[0]
        exp_json = extract_json(exported, exp_pos, expected_key_len)
        exp_count = len(exp_json) if exp_json else 0

        print(f"  Original:  byte {orig_pos:6} | {orig_count:2} elementos")
        print(f"  Exported:  byte {exp_pos:6} | {exp_count:2} elementos", end="")

        if orig_count != exp_count:
            print(" ❌")
            results[field_name] = False
            all_valid = False
        else:
            print(" ✓")
            results[field_name] = True

            # Comparar contenido
            if orig_json and exp_json:
                # Comparar estructura (no valores, solo keys y tipos)
                if len(orig_json) > 0 and len(exp_json) > 0:
                    orig_keys = set(orig_json[0].keys())
                    exp_keys = set(exp_json[0].keys())
                    if orig_keys != exp_keys:
                        print(f"    WARNING: Estructura diferente en primer elemento")
                        print(f"      Original keys: {orig_keys}")
                        print(f"      Exported keys: {exp_keys}")
                        results[field_name] = False
                        all_valid = False

    print()
    print("-" * 70)
    print("VALIDACION BINARIA")
    print("-" * 70)

    if original == exported:
        print("Archivos idénticos (byte a byte): ✓")
        print("\nNote: Si no editaste nada en la app, exportado y original deben ser idénticos.")
    else:
        # Primera diferencia
        for i in range(min(len(original), len(exported))):
            if original[i] != exported[i]:
                print(f"Primera diferencia en byte {i}:")
                print(f"  Original: 0x{original[i]:02x}")
                print(f"  Exported: 0x{exported[i]:02x}")

                # Contexto
                start = max(0, i - 20)
                end = min(len(original), i + 20)
                print(f"  Context original: {original[start:end].hex()}")
                print(f"  Context exported: {exported[start:end].hex()}")
                break
        else:
            if len(original) != len(exported):
                min_len = min(len(original), len(exported))
                print(f"Archivos idénticos hasta byte {min_len}")
                if len(exported) > len(original):
                    print(f"Exported tiene {len(exported) - min_len} bytes extras")
                else:
                    print(f"Original tiene {len(original) - min_len} bytes extras")

    print()
    print("-" * 70)
    print("RESUMEN")
    print("-" * 70)

    valid_count = sum(1 for v in results.values() if v is True)
    missing_count = sum(1 for v in results.values() if v is None)
    invalid_count = sum(1 for v in results.values() if v is False)

    print(f"Secciones válidas:   {valid_count}/4 ✓")
    print(f"Secciones faltantes: {missing_count}/4")
    print(f"Secciones inválidas: {invalid_count}/4")

    print()
    if all_valid:
        print("✅ VALIDACION EXITOSA")
        print("El archivo exportado es válido y puede importarse en PGSharp")
        return 0
    else:
        print("❌ VALIDACION FALLIDA")
        print("El archivo exportado tiene problemas y NO debe importarse")
        return 1

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print("Uso: python3 validate-dat.py <original.dat> <exported.dat>")
        print()
        print("Ejemplo:")
        print("  python3 validate-dat.py public/PVP311004.dat public/PGSharp_export.dat")
        sys.exit(1)

    exit_code = validate_dat(sys.argv[1], sys.argv[2])
    sys.exit(exit_code)
