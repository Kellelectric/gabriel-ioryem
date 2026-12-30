import os,sys; H_=os.path.dirname(os.path.abspath(__file__)); s=open(H_+'/cards.py').read(); sys.argv=['x','car','1','40']; exec(s[:s.rindex("{'pumps'")])
DARKG = plain('darkg', (.01, .012, .014), .05, 0, 1); HEAD = emit('head', (.85, .93, 1), 1.2); TAILL = emit('tail', (1, .05, .03), .5)
car(0, 0, plain('cp', (.62, .62, .62), .25, .1, 1), ry=math.pi/2)
sky('belfast_sunset_puresky', 1.1, 120); light('AREA', -2, 9, 1, 700, '', (1, .95, .9), 9, (-2, .5, 0))
cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); S.collection.objects.link(co); S.camera = co; cd.type = 'ORTHO'; cd.ortho_scale = 5.2; bpy.context.view_layer.update()
xs = [ (o.matrix_world@Vector(b)) for o in col.objects if o.type == 'MESH' for b in o.bound_box]; cx = (min(p.x for p in xs)+max(p.x for p in xs))/2; print('EXT', min(p.x for p in xs), max(p.x for p in xs), min(p.y for p in xs), max(p.y for p in xs), min(p.z for p in xs), max(p.z for p in xs))
co.location = (cx, -30, .02+.86); co.rotation_euler = (math.pi/2, 0, 0)
r = S.render; r.engine = 'CYCLES'; r.film_transparent = True; r.resolution_x = 1040; r.resolution_y = 344; S.cycles.device = 'CPU'; S.cycles.samples = 48; S.cycles.use_denoising = False; S.view_settings.view_transform = 'AgX' if True else ''
r.image_settings.media_type = 'IMAGE' if hasattr(r.image_settings, 'media_type') else None; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = H_+'/car.png'; bpy.ops.render.render(write_still=True)
