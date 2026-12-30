# Downloads the models, materials and skies (Poly Haven, CC0) that build.py uses.
import json,urllib.request,os
from concurrent.futures import ThreadPoolExecutor
def j(n): return json.load(urllib.request.urlopen(urllib.request.Request('https://api.polyhaven.com/files/'+n,headers={'User-Agent':'scene-build'}),timeout=30))
def dl(u,p):
  if '..' in p or os.path.exists(p): return
  os.makedirs(os.path.dirname(p),exist_ok=True)
  open(p,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'scene-build'}),timeout=110).read())
jobs=[]
M='jacaranda_tree tree_small_02 island_tree_01 shrub_04 shrub_01 grass_medium_01 grass_bermuda_01 pachira_aquatica_01 potted_plant_02 potted_plant_04 potted_plant_01 fern_02 sofa_02 coffee_table_round_01 modern_coffee_table_01 dining_table dining_chair_02 modern_ceiling_lamp_01 mid_century_lounge_chair modern_wooden_cabinet utility_box_01 power_box_01 outdoor_table_chair_set_01 modular_electricity_poles calathea_orbifolia_01 anthurium_botany_01 planter_pot_clay covered_car street_lamp_01 security_light grass_medium_02'.split()
def model(n):
  b=j(n)['blend']['1k']['blend']; r=[(b['url'],f'a/{n}/{n}.blend')]+[(v['url'],f'a/{n}/{k}') for k,v in b['include'].items()]; return r
T='plastered_wall_04 painted_plaster_wall concrete_pavers_02 concrete_pavers asphalt_02 clay_roof_tiles_02 oak_wood_planks concrete_wall_006 leafy_grass red_laterite_soil_stones grey_roof_tiles_02 rough_plaster_03 stacked_stone_wall granite_tile'.split()
def tex(n):
  d=j(n); r=[]
  for k,s in(('Diffuse','diff'),('nor_gl','nor'),('Rough','rough'),('Displacement','disp')):
    if k in d: q=d[k]['2k']; e='jpg' if 'jpg' in q else 'png'; r.append((q[e]['url'],f't/{n}_{s}.{e}'))
  return r
H='evening_road_01_puresky belfast_sunset_puresky qwantani_moonrise_puresky overcast_soil_puresky kloppenheim_06_puresky qwantani_sunrise_puresky'.split()
def hd(n): return [(j(n)['hdri']['4k']['hdr']['url'],f'h/{n}.hdr')]
with ThreadPoolExecutor(12) as p:
  for l in list(p.map(model,M))+list(p.map(tex,T))+list(p.map(hd,H)): jobs+=l
  list(p.map(lambda a:dl(*a),jobs))
print(len(jobs))
