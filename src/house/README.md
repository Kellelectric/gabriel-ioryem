# The house on the homepage

The opening night is a computer model, rendered in Blender 5.3 with Cycles. It is not a client's home, and the page says so.
The trees, furniture, materials and skies come from [Poly Haven](https://polyhaven.com) (CC0). The house, street, generator, solar panels and palms are built by `build.py`.

```bash
python -m venv env && env/bin/pip install bpy==5.3.1 numpy pillow opencv-python-headless OpenEXR oidn
env/bin/python get.py                        # about 750 MB of models and materials
env/bin/python build.py                      # writes scene.blend
env/bin/python render.py 0 tall 1 96         # chapter 0 to 5, tall or wide, scale, samples
env/bin/python finish.py 0 tall ../../assets/house
env/bin/python render.py 0 tall 1.4 72       # the sharp phone pictures: finish.py then writes r0.avif
```

Every light belongs to a group (sky, street, own, rooms, gen, flash), so one render gives every state of a chapter: `finish.py` sets how bright each group is and saves the pictures and the depth map.

Work on a copy outside the repository: the downloads and `scene.blend` are large. After changing a picture, add or raise a `?v=` in `files()` in `assets/house.js` and in `index.html`, because pictures are kept for 30 days.
