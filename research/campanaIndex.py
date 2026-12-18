"""Rebuild a searchable offline directory from the five companion studies."""
from pathlib import Path
import argparse
import json
from campana import CASES, START, ROOT, verify

COVERS = {655: 'cl010259731', 654: 'cl010261519', 653: 'cl010250647',
          652: 'cl010261508', 651: 'cl010274654'}


def build(folder):
    rooms, works, seen = [], [], set()
    for number, ark in COVERS.items():
        path = folder / f'Louvre-{number}-study.html'
        verify(number, path)
        data = json.loads(path.read_bytes().split(START, 1)[1].split(b'</script>', 1)[0])
        cover, = [entry for entry in data['items'] if entry['ark'] == ark]
        photo = cover['images'][0]
        rooms.append(dict(n=number, count=len(data['items']), title=cover['title'],
                          image=photo['data'], credit=photo['credit'], url=photo['source']))
        for item in data['items']:
            assert item['ark'] not in seen
            seen.add(item['ark'])
            works.append(dict(n=number, **{k: item[k] for k in ('inv', 'ark', 'title', 'fr', 'case')}))
    assert len(works) == 128 and COVERS.keys() == CASES.keys()
    content = json.dumps(dict(rooms=rooms, works=works), separators=(',', ':'), ensure_ascii=False)
    source = (ROOT / 'campana-index.html.in').read_text(encoding='utf-8')
    assert source.count('__DIRECTORY__') == 1
    return source.replace('__DIRECTORY__', content.replace('<', r'\u003c')).encode('utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--folder', type=Path, default=Path('.'))
    parser.add_argument('--create', action='store_true')
    opts = parser.parse_args()
    page = build(opts.folder)
    target = opts.folder / 'Louvre-Campana.html'
    if opts.create:
        with target.open('xb') as output:
            output.write(page)
    assert target.read_bytes() == page
    print('Campana directory verified, five galleries and 128 unique records.')

