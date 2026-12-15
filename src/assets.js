// Image slots. Edit RINGS x/y (% of the hero photo) to sit on cheek, forehead and nose.
export const IMG = {
  hero: "/images/model-hero.jpg",
  arch: "/images/model-arch.jpg",
  wash: "/images/product-wash.png",
  serum: "/images/product-serum.png",
  scrub: "/images/product-scrub.png",
};
// side:'l' puts the label on the left of the ring.
export const RINGS = [
  { x: 48, y: 21, l: "Fine lines 8%" },
  { x: 29.5, y: 42, l: "Pores refined", side: "l" },
  { x: 59, y: 51, l: "Dryness 24%" },
];
export const PRODUCTS = [
  {
    id: "wash",
    n: "Gentle Face Wash",
    t: "Cleanse",
    p: 349,
    u: "100 ml",
    ac: "#C97B6E",
    bg: "#F6E7E1",
    d: "A soft gel that lifts oil and sunscreen without leaving skin tight. Rose water and amino acids.",
  },
  {
    id: "serum",
    n: "Glow Face Serum",
    t: "Treat",
    p: 699,
    u: "30 ml",
    ac: "#D18A3A",
    bg: "#F8EBD0",
    d: "Vitamin C and hyaluronic acid in a light drop that evens tone and keeps skin plump.",
  },
  {
    id: "scrub",
    n: "Soft Face Scrub",
    t: "Polish",
    p: 449,
    u: "75 g",
    ac: "#A8664F",
    bg: "#EFE0D6",
    d: "Fine rice granules that smooth rough patches and clear pores, without scratching.",
  },
];
