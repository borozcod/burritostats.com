# Segment Effort Calculator

A small static page that helps runners work out how many efforts (and how many miles or km) they still need to reach a segment goal, like passing the runner ahead of them.

- `/`: set up a segment (name, length, mi/km, loop or out & back). This makes a shareable link like `/?d=1.25&u=mi&t=loop&n=Park%20Loop`.
- The segment link: enter your efforts and the target. Values are saved on your device. You can also print a QR code of the link.

There's no build and no dependencies: `index.html`, `app.js`, `style.css`, and a vendored `qrcode.js` (qrcode-generator, MIT).

Run locally: `python3 -m http.server 3000`. Tests: `node test.js`.

## License

MIT, see [LICENSE](LICENSE). `qrcode.js` is by Kazuhiko Arase and keeps its own MIT notice.
