---
name: Gabriel Ioryem
description: One night without power on an Abuja street, then daylight. One light source, one typeface.
colors:
  night: "#0e2621"
  ink: "#0e1712"
  dusk: "#184a40"
  lamp: "#f5b700"
  lamp-ink: "#0e1712"
  wall: "#9c998b"
  day: "#f5f5f2"
  link: "#1c5f50"
typography:
  display:
    fontFamily: Archivo
    fontSize: 122px
    fontWeight: 640
    lineHeight: 0.92
    letterSpacing: -0.035em
  heading:
    fontFamily: Archivo
    fontSize: 42px
    fontWeight: 640
    lineHeight: 0.98
    letterSpacing: -0.025em
  body:
    fontFamily: Archivo
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.6
rounded:
  control: 10px
  form: 16px
spacing:
  gutter: 76px
  section: 180px
components:
  switch:
    backgroundColor: "{colors.lamp}"
    textColor: "{colors.lamp-ink}"
    rounded: "{rounded.control}"
    height: 58px
  page:
    backgroundColor: "{colors.day}"
    textColor: "{colors.ink}"
  night-page:
    backgroundColor: "{colors.night}"
    textColor: "{colors.day}"
---

# Design

## Overview

The site is built on one moment every client in Abuja knows: the light goes. The homepage opens on a street at dusk. The visitor can cut the power and see one house stay on. Scrolling then runs through a single night, and each problem that night is one of Gabriel's disciplines at work. After sunrise the page is about the person, the work and the visitor's own backup.

## Colors

The palette is Kell Electricals' own, so this site and the company site read as one business. Deep green is the ground at night and off-white is the ground by day. The company yellow means power is on. It marks lit windows, chosen appliances, the main button and the clients' section.

## Typography

Archivo everywhere. Its width axis does the work a second typeface would: wide and firm for headings, narrow and light for places and the clock.

## Layout

Text sits left, the scene sits right. On phones the scene is above and the text below. Sections are full width with no cards. In a study the heading sits left and its text right, and pictures, labs and the closing invitation run edge to edge between the parts.

## Elevation & Depth

Depth comes from light. The form glows on the green ground. There are no grey drop shadows on the homepage.

## Shapes

Controls have small corners. Photographs have none: the portrait blends into a section painted in the studio wall's own colour.

## Components

- Switch: the main button. The one that cuts the power shows a rocker that moves.
- Problems: the open question lights its own picture across the whole section, under a night gradient that keeps the words readable.
- Slices: ten narrow windows onto the studies. The one you point at opens. On phones they swipe.
- Before and after: one photograph slides over another. It is a range input, so it also works from the keyboard.
- Wire: one line runs through the steps and lights up as you scroll.
- Closer look: every study has a second camera (CLOSE in `assets/scenes.js`) used for one full-width picture.
- Words as switches: in the planner, appliance names light up when chosen.

## Do's and Don'ts

- Do keep the scene labelled as an illustration.
- Do keep "Since 2010" and "15+ years" as the only experience claims.
- Do use only real job photographs in Work we've done, with the place and year, and never edit what they show.
- Don't add small capital labels above headings, card grids or a second accent colour.
- Don't retouch the portrait's face.

## Inner pages

Studies open with a full-width picture taken inside the same 3D street, with the title set over its dark side. On phones the picture sits above the title. The index is a run of pictures with two sizes taking turns, not a grid of equal cards. Pictures are always described as drawn. No small labels above headings and no numbered cards.

Every page has a live scene, and each one shows something about its subject: a breaker that keeps tripping, a camera that sweeps the gate, a motor that turns, charge moving along a cable. On the calculators page the objects are the answer: the meter, the lamp, the panels and the batteries follow the numbers.
