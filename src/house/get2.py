s=open('get.py').read(); a=s.index("M='jac"); b=s.index("def model"); s=s[:a]+"M='security_camera_01 security_camera_02 modular_industrial_pipes_01 modular_pipes mounted_fluorescent_lights hanging_industrial_lamp korean_fire_extinguisher_01 metal_tool_chest retro_multimeter exterior_aircon_unit utility_box_02 modular_electric_cables wall_clock screwdriver pliers metal_office_desk concrete_road_barrier_02'.split()\n"+s[b:]
import re
s=re.sub(r"^T='.*$","T='concrete_floor_painted garage_floor concrete_floor_worn_001 box_profile_metal_sheet blue_metal_plate painted_concrete laminate_floor_02'.split()",s,flags=re.M); s=re.sub(r"^H='.*$","H='boiler_room auto_service'.split()",s,flags=re.M).replace("['4k']['hdr']","['2k']['hdr']")
exec(s)
