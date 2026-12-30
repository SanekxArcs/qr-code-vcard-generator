# QR Code Generator

Turn a contact, link, key or any text into a QR code to print or save: <https://qr-code.o-d.dev>

- **Private.** Everything happens in the browser. The text is not sent or saved, and the Content Security Policy blocks requests to other servers.
- **Works offline.** Install it on a phone or computer and use it without a network.
- **Made for printing.** The code fills the page, with an optional label above it and the text below it.
- **Up to 2953 bytes.** The strongest error correction that fits is picked automatically.

## Development

```sh
npm install
npm start       # http://localhost:3000, without the service worker
npm run build   # production build in build/, with the service worker
```

Built with React, Tailwind CSS, [qrcode.react](https://github.com/zpao/qrcode.react) and Workbox.

A new version is downloaded in the background and starts only after the user presses **Update**, so the page never reloads while you are typing.
Icons are from [Lucide](https://lucide.dev), fonts are Noto Sans and Geist Mono (OFL, licences in `src/assets`).

Made by [Sanekx Arcs](https://github.com/SanekxArcs)
