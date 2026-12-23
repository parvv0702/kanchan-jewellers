# Kanchan Jewellers

Website for Kanchan Jewellers, a jewellery shop in Kopar Khairane, Navi Mumbai.

Live site: https://parvv0702.github.io/kanchan-jewellers/

Plain HTML, CSS and JavaScript. There is nothing to build: open `index.html` through any web server.

## Pages

- `index.html`: first screen, kinds of jewellery, gold rate, customer reels, Instagram, how to find the shop
- `collections.html`: every piece, with filters, a closer look, and a tray to send on WhatsApp
- `about.html`: the shop and its sections
- `contact.html`: WhatsApp form, phone numbers and address

## What the shop will want to change

- **Gold rate:** the `GOLD_RATE` line at the top of `script.js`. Change the date and the three numbers. The page tells visitors when the rate is more than a day old.
- **WhatsApp number:** `WHATSAPP_NUMBER` in `script.js`, and the `wa.me` links in the pages.
- **Customer reels:** in `index.html`, copy one `<li class="reel">`, put the reel's code from its Instagram link in `data-reel`, and add a cover picture to `images/reels`.
- **A new piece:** in `collections.html`, copy one `<li class="piece">` and change the photo, name and type.

## The hanging mangalsutra

`js/strand.source.js` is the readable version. It uses [three.js](https://threejs.org) (MIT licence).
To rebuild `js/strand.js` after a change:

    npm install three@0.188.0 esbuild
    npx esbuild js/strand.source.js --bundle --minify --format=esm --outfile=js/strand.js

## Credits

Photos, reels and logo: Kanchan Jewellers. Fonts: Rozha One and Anek Latin (SIL Open Font Licence). WhatsApp and Instagram icons: Simple Icons.
