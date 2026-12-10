# Shorts kit: you are the director
Write `story.js` (nothing else). The kit in lib/ draws everything. Never read or edit lib/, addons/ or three.module.js.
After writing, run `node render.mjs check` and fix every ERROR. Then stop.

## story.js format
```js
export default {
  look: "stick",                // "block" (toy bricks), "toon" (glossy 3D), "stick" (stickman), "retro" (inked cartoon)
  highlight: ["GOLD"],          // caption words shown in yellow
  cast: {                       // every person in the video
    guard: { shirt: "#3b7dd8", pants: "#2b3a5a", hair: "messy", hairColor: "#5a3a22", skin: "#f1c27d", hat: "helmet" },
  },
  shots: [                      // 7 to 9 shots
    {
      say: "This castle guard had one simple job: stay awake.",        // narrator line, 7 to 12 words (one full sentence). Captions are made from it.
      place: "castle", time: "night",
      actors: { guard: { at: [0, 0], do: "sleep", face: "sleep", holds: "spear" } },
      props: [{ type: "chest", at: [3, -2] }],
      cam: "full guard", move: "push",
    },
  ],
};
```
## Words you may use (any other word is an error)
- place: studio street snow park bedroom living hallway castle pool desert space city black. For a liquid metal pool: place "pool", placeOptions: { metal: true, color: "#c5ccd6" }.
- time: day sunset night storm dark (bedroom, living and hallway are lit rooms when time is left out). A shot without place keeps the place of the shot before
- do: stand walk run sneak sit wave point reach knock shrug cheer jump dance talk scared angry cry think hold sleep shakehead fall dive float lie dead hide (crouch in fear)
- face: neutral smile grin laugh happy love sad cry sob shock scared worried angry rage smirk smug evil determined suspicious bored embarrassed sleep dead yell. Two faces change during the shot: face: ["smile", "shock"]
- hair: messy sidepart long ponytail curly bun bob swoop buzz pigtails wavy braid. hat: helmet crown. top: tee hoodie shirt jacket suit dress. build: "fat". beard: "#colour". glasses: true. lashes: true (women).
- props and holds: door bed couch lamp clock flowers bus truck tv table chair phone cash briefcase letter sportscar policecar horse cup house fire tree mailbox fridge car crown sword spear chest coins phonebooth
- cam: "close NAME", "medium NAME", "full NAME", "low NAME" (looks up, powerful), "high NAME", "two NAME NAME", "over NAME NAME", "wide NAME", "huge NAME" (tiny person, big place), "eyes NAME"
- move: push pull slam orbit rise fly pullfar still
- extras on a shot: shake: true, shakeAt: [0.3, 0.9] (hits, in seconds), flash: true, peephole: true, splash: 0.4 (pool ripple starts at this second)
## Positions
at: [x, z]. The camera is on the +z side and looks toward -z. People stand about 5 tall. Keep people between x -6 and 6, 3 to 4 apart when they talk. to: [x, z] makes them move there. look: another name, or "front", "left", "right", "back". Without look they face the camera. height / toHeight lift them in the air (a fall is height: 12, toHeight: 0). spin: 360 flips them.
Stand 3.5 or more in front of a phonebooth, not inside it. Ready spots: diving board in the pool = at [0, -14] height 8.2, pool centre = [0, 0]. Castle gate = [0, -5]. Bedroom door = [4.5, -7]. Bedroom bed = [-6.5, -3]. Couch = [0, -5].
## Directing rules
0. First decide the story in 3 sentences: problem, surprise, twist. Every narrator line must continue the line before it, so a listener with closed eyes understands it. The whole video is 20 to 25 seconds.
1. First shot hooks: strange question or shocking picture, people already moving.
2. Change the camera size every shot (wide, close, two, low...). Never the same cam twice in a row. A close-up on every emotion.
3. Everybody on screen does something and has a fitting face. Never "stand" + "smile" for the main person twice.
4. The picture shows exactly what the line says: if the line says he runs, do: "run" with a to. A thing that is stolen must be visible before and gone after. Each shot answers the last one and opens a new question. The last shot is a twist.
5. Two people talking: each one has look: the other name.
