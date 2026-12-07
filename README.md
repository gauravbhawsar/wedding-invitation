# Gaurav & Rutuja Wedding Invitation

A responsive, static wedding invitation website.

## Preview locally
1. Extract `wedding-invitation-site.zip`.
2. Open `index.html` in Chrome, Safari, Firefox, or Edge.
3. Tap the envelope to reveal the invitation.
4. Use the floating music-note button to pause or resume background audio.

## Background music setup
The website has a native HTML audio element and does **not** display or embed a YouTube video player. To play `Mangal Rang` in the background, place an MP3 file that you are authorized to use at:

`assets/mangal-rang.mp3`

The invitation tries to start audio when the guest taps the envelope. That tap is important because browsers generally block sound autoplay before user interaction. Guests can also use the floating music-note button to pause or resume playback.

The commercial song is not included in this ZIP. Add your own licensed/authorized audio file at the path above. Once the file is present, no code changes are needed.

## Publish
Upload the complete extracted `wedding-invitation-site` folder to Netlify Drop or another static website host. Keep `index.html`, `app.js`, `site-config.js`, `styles.css`, and the `assets` folder together.

## Included
- English invitation for Gaurav & Rutuja
- Five event cards with larger square, rounded illustrations
- Animated envelope, scroll reveals, and subtle motion throughout the invitation
- Event dates, times, and individual Add to Calendar (.ics) downloads
- Venue details and map
- Floating background-music toggle with native audio support

## Edit details
Update `site-config.js` to change names, dates, timings, venue, event copy, images, or the background audio file path.

## Latest visual update
- Added a devotional Lord Ganesha illustration above “With the blessings of Lord Ganesha” in the main invitation.
- The idol has a subtle, reduced-motion-aware floating animation.
- Each function description now aligns with the date/time text column across desktop and mobile layouts.
