# NEKTRIX

A responsive, browser-based Minecraft Bedrock add-on marketplace. Open `index.html` in a browser to run it; no build step is required.

## Features

- Indonesian/English interface with Indonesian as the default.
- Search and category filters for add-ons, add-on packs, resource packs, and behavior packs.
- Add-on detail views and five-second download handoff.
- Creator panel with add, edit, and delete tools; creator-created projects are saved in the current browser using local storage.
- Gallery images and icons, external video embeds, or local video uploads (up to 15 MB).
- Responsive desktop, tablet, and mobile layouts.

## Creator access

Open **Panel Kreator** or **Tambah add-on** and enter `UN-RVN-666`.

**Important:** this is a front-end demo. The access code is present in client-side JavaScript and is not secure authentication. Data is stored only in the visitor's browser, not shared with other users or persisted to a server. For a public production marketplace, add server-side authentication, an API/database, and managed file storage.

## Configure the WhatsApp Channel

In `index.html`, replace the `https://whatsapp.com/channel/` placeholder with the public URL of your channel.

## Language behavior

The interface switches between Indonesian and English. Seeded sample addon descriptions are localized; user-submitted descriptions are shown as entered by the creator. Automatic translation of arbitrary descriptions requires a translation service and API integration.
