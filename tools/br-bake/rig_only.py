"""Keeps nothing but the skeleton of a glTF figure: names, parents and rest pose of its bones.
   python3 rig_only.py <in.glb> <out.glb>"""
import json, struct, sys

b = open(sys.argv[1], 'rb').read()
n = struct.unpack_from('<I', b, 12)[0]
j = json.loads(b[20:20 + n])
for x in j['nodes']:
    x.pop('mesh', None)
    x.pop('skin', None)
out = {'asset': {'version': '2.0', 'generator': 'rig_only.py'}, 'scene': j.get('scene', 0), 'scenes': j['scenes'], 'nodes': j['nodes']}
t = json.dumps(out, separators=(',', ':')).encode()
t += b' ' * (-len(t) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<4sII', b'glTF', 2, 20 + len(t)) + struct.pack('<I4s', len(t), b'JSON') + t)
print(len(b), '->', 20 + len(t))
