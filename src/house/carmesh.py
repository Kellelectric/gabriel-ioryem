# Turn the car model into one small file the page can draw: python carmesh.py <w212.glb> <out.bin>
# The model: "Mercedes E Class W212" by better_peter, CC BY 4.0. Interior removed, simplified, shadowed corners baked in.
import bpy, sys, math, struct, random, json, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[-2]); bpy.context.view_layer.update()
#        class ratio     classes: 0 paint, 1 glass, 2 bright metal, 3 dark trim, 4 lamps, 5 tyre, 6 alloy
KEEP = dict(mat_body=(0, .17), mat_glass=(1, .6), mat_chrome=(2, .22), mat_plastic=(3, .13), mat_rubber=(3, .1), mat_bottom=(3, .06), mat_lights=(4, .3), mat_tires=(5, .22), mat_wheels=(6, .11))
IMG = {}
def tex(m):
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color']
    if not b.links or b.links[0].from_node.type != 'TEX_IMAGE': return None
    i = b.links[0].from_node.image
    if i.name not in IMG: IMG[i.name] = np.array(i.pixels[:], np.float32).reshape(i.size[1], i.size[0], 4)
    return IMG[i.name]
V = {}; out = []; tri = []; solid_v = []; solid_f = []
for o in [o for o in bpy.data.objects if o.type == 'MESH']:
    name = o.material_slots[0].material.name
    if name not in KEEP or 'Steering' in o.name: continue
    cls, ratio = KEEP[name]; mod = o.modifiers.new('d', 'DECIMATE'); mod.ratio = ratio; mod.use_collapse_triangulate = True
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); me.calc_loop_triangles(); M = o.matrix_world; N = M.to_3x3().inverted().transposed(); uv = me.uv_layers.active; T = tex(o.material_slots[0].material)
    P = [M@v.co for v in me.vertices]; wheel = 0
    if 'Wheel' in o.name: c = sum(P, Vector())/len(P); wheel = 1 if c.y > 0 else 2
    base = len(solid_v); solid_v += P; cn = me.corner_normals
    for t in me.loop_triangles:
        solid_f.append([base+i for i in t.vertices]); ids = []
        for vi, li in zip(t.vertices, t.loops):
            n = (N@cn[li].vector).normalized(); col = (.5, .5, .5)
            if T is not None and uv: u = uv.data[li].uv; col = T[int((u[1] % 1)*(T.shape[0]-1)), int((u[0] % 1)*(T.shape[1]-1)), :3]
            k = (o.name, vi, *[round(x*5) for x in n])
            if k not in V: V[k] = len(out); out.append((P[vi], n, cls, wheel, col))
            ids.append(V[k])
        tri.append(ids)
# how much open sky each point sees, with the road underneath
bvh = BVHTree.FromPolygons(solid_v, solid_f); R = random.Random(3); ao = {}
dirs = []
for i in range(48): z = 1-2*(i+.5)/48; a = i*2.39996; s = math.sqrt(1-z*z); dirs.append(Vector((s*math.cos(a), s*math.sin(a), z)))
def open_sky(p, n):
    k = tuple(round(x, 2) for x in p)+tuple(round(x*3) for x in n)
    if k in ao: return ao[k]
    q = p+n*.012; a = b = 0
    for d in dirs:
        w = d.dot(n)
        if w <= .05: continue
        b += w; h = bvh.ray_cast(q, d, 3)
        if h[0] is None: a += w*(1 if d.z > 0 else .35*min(1, max(0, p.z)/.5+.15))
    ao[k] = a/b if b else 1; return ao[k]
buf = bytearray()
for p, n, cls, wheel, col in out:
    A = open_sky(p, n); buf += struct.pack('<3hBB3bB3BB', *[max(-32767, min(32767, round(x*10000))) for x in (p.y, p.z, p.x)], round(A*255), cls, *[round(x*127) for x in (n.y, n.z, n.x)], wheel, *[round(min(1, max(0, float(c)))*255) for c in col], 0)
# neighbouring triangles together, so the file packs well
tri = np.array(tri, np.uint32); print('verts', len(out), 'tris', len(tri), 'classes', np.bincount([v[2] for v in out]).tolist()); assert len(out) < 65536
h = struct.pack('<II', len(out), len(tri)*3); open(sys.argv[-1], 'wb').write(h+bytes(buf)+tri.astype('<u2').tobytes()); print(len(h)+len(buf)+tri.size*2)
for w in (1, 2): q = [v[0] for v in out if v[3] == w]; print('wheel', w, round((min(p.y for p in q)+max(p.y for p in q))/2, 3), round((min(p.z for p in q)+max(p.z for p in q))/2, 3))
