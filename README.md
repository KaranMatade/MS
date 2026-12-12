# Miraj & Shahnaz · Dawat-e-Nikah

An interactive wedding invitation built with React and Vite. The opening seal and curtains lead to a scratch-off date, countdown, calendar downloads, venue directions and RSVP.

## Run locally

Use Node.js and npm.

```sh
npm ci
npm run dev
```

Open `/index.dev.html` on the local server. Append `?guest=Ayesha` to personalize the invitation or `?open=1` to skip the opening.

## Build and share

- `npm run build` creates `dist/` for static hosting and refreshes the checked-in `index.html` and `assets/`. The root website can be served under a subpath such as `/MS/`.
- `npm run standalone` creates `Miraj-Shahnaz.html` for opening directly on a device. Maps and external sharing still require internet access.

Edit wedding details in `src/data/weddingConfig.js` and preview metadata in `index.dev.html`. When changing the wedding date, also update the calendar grid, date text and calendar links in `src/components/CalendarSection.jsx` and `src/utils/helpers.js`.

The calendar uses an all-day event. Saved RSVPs remain in the guest's browser. Guests can choose a family chat on WhatsApp to send their response.
