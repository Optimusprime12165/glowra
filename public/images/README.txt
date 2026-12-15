GLOWRA — IMAGE ASSET GUIDE
==========================

Add your licensed/owned image files in THIS folder: public/images/
Use the exact filenames below. The React app reads these paths from src/assets.js.

1) model-hero.jpg
   REQUIRED: Main female model portrait for the full-screen hero.
   FIND IN PINTEREST:
   https://www.pinterest.com/search/pins/?q=beauty%20editorial%20portrait%20woman%20glowing%20skin%20minimal%20background
   VISUAL DIRECTION: Front-facing or 3/4 portrait, natural/glowy skin, shoulders visible,
   soft neutral or pale background, uncluttered composition.
   FILE: JPG, portrait 4:5, ideally 1600 x 2000 px or larger.
   PLACEMENT: Hero center image, behind the circular skin-analysis markers.
   CODE: src/sections.jsx -> Hero() -> <Img src={IMG.hero} ... />
   CROP: Keep the face near the upper-middle; leave some breathing room around the head.

2) model-arch.jpg
   REQUIRED: Second model photograph for the skincare method/story section.
   FIND IN PINTEREST:
   https://www.pinterest.com/search/pins/?q=beauty%20skincare%20editorial%20woman%20hands%20on%20face%20portrait
   VISUAL DIRECTION: Close portrait with hands gently touching cheeks/face, calm expression,
   natural makeup, soft daylight, warm/neutral tones. Prefer a different pose from hero.
   FILE: JPG, portrait 3:4, ideally 1200 x 1600 px or larger.
   PLACEMENT: Tall arch-shaped image in the “Skin Intelligence / Method” section.
   CODE: src/sections.jsx -> Method() -> <Img src={IMG.arch} ... />
   CROP: Keep face and hands inside the center area; avoid hands being cut off by the arch.

3) product-wash.png
   REQUIRED: Gentle face wash / cleanser product photograph.
   FIND IN PINTEREST:
   https://www.pinterest.com/search/pins/?q=minimal%20luxury%20skincare%20cleanser%20bottle%20product%20photography
   VISUAL DIRECTION: One cleanser bottle or tube, front-facing label, isolated on a clean
   cream/white/pale-pink background. A transparent-background cutout is ideal.
   FILE: PNG preferred, square or portrait (1:1 or 4:5), ideally 1200 px or larger.
   PLACEMENT: First product row (“Gentle Face Wash”) in the product ritual shelf.
   CODE: src/sections.jsx -> Products() -> product row where p.id === 'wash'.

4) product-serum.png
   REQUIRED: Face serum product photograph, preferably dropper bottle.
   FIND IN PINTEREST:
   https://www.pinterest.com/search/pins/?q=luxury%20vitamin%20c%20face%20serum%20dropper%20bottle%20product%20photography
   VISUAL DIRECTION: Single glass serum/dropper bottle, warm amber/rose/clear glass,
   front-facing label, soft studio light, clean neutral background or transparent cutout.
   FILE: PNG preferred, square or portrait (1:1 or 4:5), ideally 1200 px or larger.
   PLACEMENT: Second product row (“Glow Face Serum”) in the product ritual shelf.
   CODE: src/sections.jsx -> Products() -> product row where p.id === 'serum'.

5) product-scrub.png
   REQUIRED: Face scrub jar/tub product photograph.
   FIND IN PINTEREST:
   https://www.pinterest.com/search/pins/?q=minimal%20skincare%20face%20scrub%20jar%20product%20photography
   VISUAL DIRECTION: Single cosmetic jar/tub with lid, front-facing label, soft natural
   shadows, neutral cream/peach background or transparent cutout.
   FILE: PNG preferred, square or portrait (1:1 or 4:5), ideally 1200 px or larger.
   PLACEMENT: Third product row (“Soft Face Scrub”) in the product ritual shelf.
   CODE: src/sections.jsx -> Products() -> product row where p.id === 'scrub'.

IMPORTANT IMPLEMENTATION NOTES
------------------------------
- These five files are the only external image slots currently referenced by the app.
- The interactive 3D product scene in src/Glow3D.jsx is generated with Three.js geometry;
  it does NOT currently require a separate image file.
- The circular skin-analysis rings in the hero are CSS/HTML overlays, not image assets.
- Do not rename the files unless you also update src/assets.js.
- Prefer images you own, have licensed, or have permission to use. Pinterest is an
  inspiration/discovery source; Pins are not automatically free for commercial reuse.
- Avoid downloading low-resolution previews or images with watermarks, text overlays,
  collage layouts, or another brand's prominent logo.
- If using your own product photography, keep packaging/labels accurate and unobstructed.

QUICK CHECKLIST
---------------
[ ] public/images/model-hero.jpg
[ ] public/images/model-arch.jpg
[ ] public/images/product-wash.png
[ ] public/images/product-serum.png
[ ] public/images/product-scrub.png
