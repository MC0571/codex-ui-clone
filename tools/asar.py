#!/usr/bin/env python3
"""Minimal ASAR reader/extractor (Chromium asar format)."""
import argparse, json, os, struct, sys

class Asar:
    def __init__(self, path):
        self.path = path
        with open(path, 'rb') as f:
            self._u32 = struct.unpack('<I', f.read(4))[0]  # must be 4
            header_pickle_size, _, json_len = struct.unpack('<3I', f.read(12))
            f.seek(16)
            self.header = json.loads(f.read(json_len).decode('utf-8'))
            self.data_start = 8 + header_pickle_size

    def get(self, inner_path):
        node = self.header
        for part in inner_path.strip('/').split('/'):
            node = node['files'][part]
        return node

    def read(self, inner_path):
        node = self.get(inner_path)
        if 'files' in node:
            raise IsADirectoryError(inner_path)
        offset = int(node['offset'])
        size = node['size']
        with open(self.path, 'rb') as f:
            f.seek(self.data_start + offset)
            return f.read(size)

    def extract(self, inner_path, outdir):
        node = self.get(inner_path)
        def rec(n, rel):
            target = os.path.join(outdir, rel)
            if 'files' in n:
                os.makedirs(target, exist_ok=True)
                for k, v in n['files'].items():
                    rec(v, os.path.join(rel, k))
            else:
                os.makedirs(os.path.dirname(target), exist_ok=True)
                with open(self.path, 'rb') as f:
                    f.seek(self.data_start + int(n['offset']))
                    data = f.read(n['size'])
                with open(target, 'wb') as o:
                    o.write(data)
        rec(node, '')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('asar')
    ap.add_argument('inner', nargs='?')
    ap.add_argument('-o', '--out')
    ap.add_argument('--list', action='store_true')
    args = ap.parse_args()
    a = Asar(args.asar)
    if args.list:
        node = a.get(args.inner) if args.inner else a.header
        if 'files' not in node:
            print(node)
        else:
            for k, v in node['files'].items():
                print(('DIR ' if 'files' in v else f"{v.get('size','?'):>10} "), k)
    elif args.out:
        a.extract(args.inner or '/', args.out)
    else:
        sys.stdout.buffer.write(a.read(args.inner))

if __name__ == '__main__':
    main()
