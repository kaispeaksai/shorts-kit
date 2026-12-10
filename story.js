export default {
  look: "toon",
  highlight: ["MERCURY", "CORK", "POISON"],
  cast: {
    man: { shirt: "#3b7dd8", pants: "#2b3a5a", hair: "messy", hairColor: "#5a3a22", skin: "#f1c27d" },
  },
  shots: [
    {
      say: "What if you jumped into a pool of mercury?",
      place: "pool", placeOptions: { metal: true, color: "#c5ccd6" }, time: "day",
      actors: { man: { at: [0, -14], height: 8.2, do: "think", face: "suspicious" } },
      cam: "low man", move: "rise",
    },
    {
      say: "Mercury is thirteen times heavier than water.",
      actors: { man: { at: [0, -14], height: 8.2, do: "dive", to: [0, 0] } },
      cam: "high man", move: "fly",
    },
    {
      say: "The metal throws a huge silver splash.",
      shake: true, shakeAt: [0.3, 0.9], splash: 0.4,
      actors: { man: { at: [0, 0], do: "scared", face: "shock" } },
      cam: "close man", move: "slam",
    },
    {
      say: "He floats on top, like a cork.",
      actors: { man: { at: [0, 0], do: "float", face: "smug" } },
      cam: "huge man", move: "orbit",
    },
    {
      say: "But he cannot even push his arm under.",
      actors: { man: { at: [0, 0], do: "reach", face: "worried" } },
      cam: "medium man", move: "push",
    },
    {
      say: "Even worse, the mercury fumes are poisonous.",
      actors: { man: { at: [0, 0], do: "scared", face: "scared" } },
      cam: "eyes man", move: "pull",
    },
    {
      say: "So he climbs out of the metal pool fast.",
      actors: { man: { at: [0, 0], to: [0, -14], do: "run", face: "scared" } },
      cam: "full man", move: "pullfar",
    },
    {
      say: "One jump, one miracle, and one narrow escape.",
      actors: { man: { at: [0, -14], do: "wave", face: "smile" } },
      cam: "wide man", move: "still",
    },
  ],
};