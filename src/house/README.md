# The house on the homepage

The opening night is a computer model, rendered in Blender 5.3 with Cycles. It is not a client's home, and the page says so.
The trees, furniture, materials and skies come from [Poly Haven](https://polyhaven.com) (CC0). The house, street, generator, solar panels and palms are built by `build.py`. The two cars are other people's work and must stay credited on the pages that show them: "Mercedes E Class W212" by better_peter (https://sketchfab.com/3d-models/119c5e10733142b197aa53b86f6aeb04) and "Audi e-Tron GT" by gbarzu (https://sketchfab.com/3d-models/a48a8c4ac4474c47b8ddf5bba754db40), both CC BY 4.0. Their files are not kept here.

```bash
python -m venv env && env/bin/pip install bpy==5.3.1 numpy pillow opencv-python-headless OpenEXR oidn
env/bin/python get.py                        # about 750 MB of models and materials
env/bin/python build.py                      # writes scene.blend
env/bin/python render.py 0 tall 1 96         # chapter 0 to 5, tall or wide, scale, samples
env/bin/python finish.py 0 tall ../../assets/house
env/bin/python render.py 0 tall 1.4 72       # the sharp phone pictures: finish.py then writes r0.avif
```

## The flight between the stops

```bash
env/bin/python fly.py tall 800 20 fr 0:16:2-14-2 1:16:2-14-2 2:16:2-14-2 3:20:2-18-2 4:16:2-14-2 2:16:7-15-2 3:20:1-5-2 4:16:1-15-2   # odd frames where the camera moves fastest; wide: 1280, into frw
env/bin/python ffly.py tall fr fo 800 60          # finishes one frame per run; repeat until none is left (wide: 1272, the size actually rendered)
env/bin/python ffly.py tall fr fo 800 60 0-0      # the two ends of each flight (0-0, 0-1 ... 4-1), from the chapter pictures
env/bin/python pack.py tall fo ../../assets/house 40   # fly-t0.bin to fly-t4.bin
env/bin/python carmesh.py w212.glb car.bin && gzip -9nc car.bin > ../../assets/house/car.bin  # the passing car
```

Each `.bin` file starts with the length of a small JSON header, then holds every frame followed by its depth. The shader rebuilds the view between two frames from their depth, so the camera path in `cameraAt()` (`assets/house.js`) and in `fly.py` must stay the same.


## The problem pictures, the planner and the cards

```bash
bash actall.sh                                                   # every moment in the problem pictures (acts.py draws only the part that moves)
env/bin/python actfin.py breaker finished ../../assets/calls     # also pump, battery, diesel, dim, build. "finished" holds the still pictures from cfin.py
PLAN=plan env/bin/python render.py 2 wide 1 96 && env/bin/python planfin.py ../../assets/plan   # the planner's house: dark, lamps, television
env/bin/python cdeep.py ../../assets/cards                       # depth for the study cards, cut like crop.py
```

## The travelling pictures (study pages and the steps on the homepage)

```bash
env/bin/python screens.py ../..                                  # what the screens, the phone and the paper show
env/bin/python parts.py starter 1.33 140                         # also watch; VIEW=phone or VIEW=paper with desk. It prints where each part sits in the picture
env/bin/python partfin.py starter ../../assets/tour              # also watch, phone, paper, and "heat ../../assets/tour .581,.635" from the breaker scene
env/bin/python reading.py ../..                                  # the clamp meter with a reading on its screen
```

Every light belongs to a group (sky, street, own, rooms, gen, flash), so one render gives every state of a chapter: `finish.py` sets how bright each group is and saves the pictures and the depth map.

Work on a copy outside the repository: the downloads and `scene.blend` are large. After changing a picture, add or raise a `?v=` in `files()` in `assets/house.js` and in `index.html`, because pictures are kept for 30 days.
