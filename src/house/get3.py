import json,urllib.request,os
from concurrent.futures import ThreadPoolExecutor
def j(n): return json.load(urllib.request.urlopen(urllib.request.Request('https://api.polyhaven.com/files/'+n,headers={'User-Agent':'scene-build'}),timeout=30))
def dl(u,p):
  if '..' in p or os.path.exists(p): return
  os.makedirs(os.path.dirname(p),exist_ok=True)
  urllib.request.urlretrieve(u,p+'.t') if False else open(p,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'scene-build'}),timeout=110).read())
jobs=[]
M='metal_jerrycan metal_jerrycan_green plastic_jerrycan cement_bag wooden_ladder_02 metal_toolbox measuring_tape_01 trowel_01 wooden_bucket_01 throw_pillows_01 desk_lamp_arm_01'.split()
def model(n):
  b=j(n)['blend']['1k']['blend']; r=[(b['url'],f'a/{n}/{n}.blend')]+[(v['url'],f'a/{n}/{k}') for k,v in b['include'].items()]; return r
T='concrete_block_wall concrete_block_wall_02 concrete_floor_worn_02 rough_concrete grey_plaster_02 large_floor_tiles_02'.split()
def tex(n):
  d=j(n); r=[]
  for k,s in(('Diffuse','diff'),('nor_gl','nor'),('Rough','rough'),('Displacement','disp')):
    if k in d: q=d[k]['2k']; e='jpg' if 'jpg' in q else 'png'; r.append((q[e]['url'],f't/{n}_{s}.{e}'))
  return r
H=[]
def hd(n): return [(j(n)['hdri']['4k']['hdr']['url'],f'h/{n}.hdr')]
with ThreadPoolExecutor(12) as p:
  for l in list(p.map(model,M))+list(p.map(tex,T))+list(p.map(hd,H)): jobs+=l
  list(p.map(lambda a:dl(*a),jobs))
print(len(jobs))
