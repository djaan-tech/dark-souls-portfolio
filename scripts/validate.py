#!/usr/bin/env python3
"""Validate project structure and required cinematic cues."""
from pathlib import Path
import json
import tomllib
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]

def check(condition, message):
    if not condition:
        raise ValueError(message)

def validate():
    agents = []
    for path in (ROOT / '.codex/agents').glob('*.toml'):
        a = tomllib.loads(path.read_text(encoding='utf-8'))
        check(all(isinstance(a.get(k), str) and a[k] for k in ('name','description','developer_instructions')), str(path))
        agents.append(a['name'])
    check(sorted(agents) == sorted(['planner','architect','developer','motion_engineer','reviewer','git_manager','project_manager']), 'Perfiles incorrectos')
    tomllib.loads((ROOT / '.codex/config.toml').read_text(encoding='utf-8'))
    configs = {p.stem:json.loads(p.read_text(encoding='utf-8')) for p in (ROOT / 'config').glob('*.json')}
    check(len(configs['milestones']) == 6, 'Milestones incompletos')
    keys = [x['key'] for x in configs['backlog']]
    check(len(keys) == len(set(keys)), 'IDs de backlog repetidos')
    milestones = {x['title'] for x in configs['milestones']}
    labels = {x['name'] for x in configs['labels']}
    from repo import valid_branch
    for i in configs['backlog']:
        check(i['milestone'] in milestones and set(i['labels']) <= labels and valid_branch(i['branch']), f'Issue inválida: {i["key"]}')
    t = configs['timeline']['transitions']
    check(t['T01']['revealDirection'] == 'top-to-bottom' and t['T01']['knightDirection'] == 'left-to-right', 'T01: revelar desde arriba y entrar desde la izquierda')
    impacts = t['T02']['impactTimes']
    check(len(impacts) == 3 and 0 < impacts[0] < impacts[1] < impacts[2] <= t['T02']['reveal'][0] < t['T02']['reveal'][1] <= t['T02']['duration'], 'T02: tres golpes antes de la revelación')
    check(t['T05']['target'] == 'HOGUERA_ARCHIVOS' and t['T06']['target'] == 'HERO' and t['T07']['target'] == 'BLOG', 'Destinos de viaje o lectura incorrectos')
    check(t['inventory']['pauseMainClock'] and t['zoneTitle']['pauseWithInventory'], 'Pausa global requerida')
    svg = list((ROOT / 'secciones').rglob('*.svg'))
    check(len(svg) >= 17, 'Faltan SVG originales')
    for f in svg:
        ET.parse(f)
    for folder in (ROOT / 'secciones').iterdir():
        if folder.is_dir():
            for name in ['ESPECIFICACION.md','storyboard.svg','wireframe.svg']:
                check((folder / name).is_file(), f'Falta {folder.name}/{name}')
    print(f'OK: {len(agents)} perfiles TOML, {len(configs)} JSON, {len(svg)} SVG, backlog y reglas base. No valida animaciones ejecutables.')

if __name__ == '__main__':
    validate()
