"""Join the Salle des États snapshot to checked Louvre records and the active model.

Run after registers. Supply a directory of Louvre JSON responses, one per ARK.
This audit remains outside public and never changes the positions in the visitor site.
"""
from argparse import ArgumentParser
from collections import Counter
import csv
from datetime import date
import json
from pathlib import Path
from tempfile import NamedTemporaryFile
from verify_portable import read_register


def section(text):
    if 'Vestibule Salle des Etats' in text:
        return '前厅'
    if '(Salle des Etats)' in text:
        return '主厅'
    if 'Salle 711' in text:
        return '仅有厅号'
    if text == 'non exposé':
        return '未展出'
    return '其他位置'


def report(folder, checked):
    source = [r for r in read_register('reports/Louvre-archive.csv') if r['模型图区'] == '1_142']
    works = {r['档案'].split('/')[-1]: r for r in read_register('reports/Louvre-art.csv')}
    pending = {r['ARK'] for r in read_register('reports/Louvre-pending.csv')}
    if len(source) != 44 or len({r['ARK'] for r in source}) != len(source):
        raise ValueError('Expected the 44 different records of the June 2025 export')
    rows = []
    for row in source:
        key = row['ARK']
        current = json.loads((folder / (key + '.json')).read_bytes())
        if current['arkId'] != key:
            raise ValueError('Mismatched Louvre record ' + key)
        before, now = row['馆方具体位置'], current['currentLocation']
        model = works.get(key)
        visible = key not in pending
        if visible and not (model and model['关联厅'] == '711'):
            raise ValueError('No matching model for ' + key)
        rows.append([
            key, row['馆藏编号'], row['法文题名'], row['作者或归属'],
            section(before), section(now), before, now, current['modified '], checked,
            '一致' if before == now else '有变', len(current['image']),
            '单件定位' if visible else '精选图录' if model else '馆藏档案',
            model['作品'] if model else '', '?art=' + model['编号'] if visible else '',
            '?ark=' + key, row['馆方链接'], 'https://collections.louvre.fr/en/ark:/53355/' + key + '.json',
        ])
    path = Path('reports/Louvre-711-audit.csv')
    with NamedTemporaryFile(mode='w', encoding='utf-8-sig', newline='', dir=path.parent, delete=False) as out:
        writer = csv.writer(out, quoting=csv.QUOTE_ALL)
        writer.writerow(['ARK', '馆藏编号', '法文题名', '作者或归属', '2025 年 6 月分区', '复查分区',
                         '历史位置原文', '复查位置原文', '馆方修订日期', '核对日期', '位置原文比对',
                         '复查馆图数', '模型收录方式', '精选名称', '展品参数', '档案参数', '馆方条目', '馆方 JSON'])
        for values in rows:
            writer.writerow("'" + v if isinstance(v, str) and v.lstrip().startswith(('=', '+', '-', '@')) else v
                            for v in values)
    Path(out.name).replace(path)
    print('Room 711', Counter(row[5] for row in rows), Counter(row[12] for row in rows))


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--checked', type=date.fromisoformat, required=True)
    args = parser.parse_args()
    report(args.folder, args.checked.isoformat())
