---
name: Gabriel Ioryem
description: One night without power on an Abuja street, then daylight. One light source, in the company colours.
colors:
  night: "#0e2621"
  ink: "#0e1712"
  dusk: "#184a40"
  lamp: "#f5b700"
  lamp-ink: "#0e1712"
  wall: "#9c998b"
  petrol: "#13322c"
  paper: "#ecece6"
  mist: "#e3e6e4"
  card: "#f9f9f6"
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
    fontFamily: Inter
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.6
rounded:
  control: 999px
  panel: 24px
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
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  night-page:
    backgroundColor: "{colors.petrol}"
    textColor: "{colors.day}"
---

# Design

## Overview

The site is built on one moment every client in Abuja knows: the light goes. The homepage opens on a street at dusk. The street is a computer model rendered to look like a photograph, and the page says it is a model. The visitor can cut the power and see one house stay on. Scrolling then runs through a single night, and each problem that night is one of Gabriel's disciplines at work. After sunrise the page is about the person, the work and the visitor's own backup.

## Colors

The palette is Kell Electricals' own, so this site and the company site read as one business. Sections take turns down every page: green, then paper or mist, then green again, in roughly equal amounts, as on the company website. The paper tones are #ecece6 and #e3e6e4, never plain white. White is kept for the choices inside the form. The company yellow means power is on. It marks lit windows, chosen appliances, the main button and the clients' section.

## Typography

Archivo, wide and firm, for headings, prices and the clock. Inter for reading, buttons and forms, as on the company website.

## Layout

Text sits left, the scene sits right. On phones the scene is above and the text below. Backgrounds run full width and content sits in a 1240 px column. In a study the heading sits left and its text right, and pictures, tours and the closing invitation run edge to edge between the parts.

## Elevation & Depth

Depth comes from light and from the change of ground between sections. Only the form has a soft shadow.

## Shapes

Buttons, navigation links and choices are pills. Photographs and panels have 24 px corners.

## Components

- Switch: the main button. The one that cuts the power shows a rocker that moves.
- Problems: the open question lights its own picture across the whole section, under a night gradient that keeps the words readable.
- Slices: ten narrow windows onto the studies. The one you point at opens. On phones they swipe.
- Before and after: one photograph slides over another. It is a range input, so it also works from the keyboard.
- Wire: one line runs through the steps and lights up as you scroll.
- Closer look: every study has a second camera (the `c` pictures in `src/house/hero.sh`) used for one full-width picture.
- Planner: each appliance is a pill that lights up yellow when chosen, beside a house that shows where its power goes.
- Fees: hairline rows with the price on the right, then one yellow panel for the solar packages. Prices always match the company website.
- Form: four short steps with a progress line, and a green panel that builds the summary. All steps show when scripts are off.
- Header, phone menu and footer live in `assets/shell.css` and are the same on every page.

## Motion

One idea: the power coming on. `assets/motion.css` and `assets/motion.js` hold all of it, and the page is complete without them.

- Cable: on wide screens one line runs down the left edge with the reader, lights a point at every heading and powers the message form at the end.
- Lamps: pictures start slightly dim and brighten once, smoothly. Nothing on the site flashes or flickers: on a phone it reads as a fault.
- Stories (`assets/acts.js`): each picture beside "What people call me about" acts out its problem once when it opens, then rests. Moving parts are real frames from `src/house/acts.py`, drawn over the still picture. Lights sink and swell over at least half a second.
- Planner (`assets/plan.js`): every choice gets a wire from the battery to its place in the house, and the lamps and television come on in the picture. On phones the house stays in view while you choose.
- Travelling pictures (`assets/tour.js`): in a study, the view moves to the part you open and current runs along the real conductors, cables or pipes in the picture. On the homepage the same view follows the steps as you read them. A marker lands on the part, waits and leaves. Never replace these with boxes and arrows.
- Cards (`assets/deck.js`): study cards have depth, lean as they pass and light up once. One renderer draws them all.
- Prices never count up, because every figure on the way would be a wrong price.
- Lists: the problems and the studies move on by themselves. They go round once and rest. They wait while pointed at or focused, and a choice stops them. There is no Pause button: the owner finds it generic.
- Opening: if the visitor does nothing for a few seconds the grid goes off once and comes back.
- Between pages: the picture you tap grows into the study it opens (`assets/cross.js`). Browsers without support simply open the page.
- Green sections on the homepage and the bands in studies open like a shutter as they come up.
- Studies (`assets/inner.js`): the steps light one by one, drawings assemble and carry current, and the travelling picture goes round once by itself. The yellow panel switches on at the end.
- Calculators: the answer moves when it changes, and "Ask me about these numbers" takes them to the form. They stay in the visitor's browser until they send the message.
- Night map (`assets/map.js`): a cable runs from the office in Gwarinpa and lights each place worked in. Positions are the districts, never a client's address, and every job on it must also be in the page. New jobs need a line in `PLACES`. All nine places are lit about two seconds after it comes into view; only the job card moves on by itself.
- Speed: pictures are fetched about three screens ahead (`ahead` in the kit) and phones get the smaller version. Fonts and pictures are kept for 30 days, so a changed picture needs a new file name or a new `?v=`.
- Sign: every page except the CV ends on the name in lights, once.
- Shared helpers live in `assets/motion-kit.js`. Nothing is hidden on paper.
- With reduced motion none of this runs.

## Do's and Don'ts

- Do keep the scene labelled as an illustration.
- Do keep "Since 2010" and "15+ years" as the only experience claims.
- Do use only real job photographs in Work we've done, with the place and year, and never edit what they show.
- Don't add small capital labels above headings or a second accent colour.
- Don't retouch the portrait's face, body or pose. Only the backdrop and the colour of the top were changed.

## Inner pages

Studies open with a full-width photographic picture of a computer model. It starts in the dark and its power comes on, with the title set over its dark side. On phones the picture sits above the title. The index is a run of pictures in rounded frames, with two sizes taking turns and the title on each picture. Pictures are always described as computer models. No small labels above headings and no numbered cards.

Every page has a living picture, and each one shows something about its subject: floors lighting up, a storm passing over a protected house, an electric car on charge. On the calculators page the objects are the answer: the meter, the lamp, the panels and the batteries follow the numbers.
