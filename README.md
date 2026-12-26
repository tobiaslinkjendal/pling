# Pling

A pastel piano for kids. Notes fall from above and land on the key to press.

## Online

https://tobiaslinkjendal.github.io/pling/

Every push to `main` runs the tests and publishes the `public` folder to GitHub Pages. On a tablet, open the link, then Share > **Add to Home Screen**. It then opens full screen and works offline.

## Try it on this computer

Double-click `public/index.html`, or run `node serve.mjs`, which also prints an address for a tablet on the same Wi-Fi.

## How it works

- **Listen**: the song plays itself. Turn the sound off to play along on a real piano.
- **My turn**: the song waits until the right key is pressed. Wrong keys do no harm. Playing every note earns a star.
- **Microphone button**: Pling listens to a real piano and moves on when it hears the right note, in any octave. Works best with a plain piano sound, one key at a time, with the tablet close to the speaker. The sound is analysed on the device and never recorded or sent anywhere. Needs the online version (https) on a tablet.
- **Turtle and rabbit**: 30% to 120% speed.
- **Strips under the buttons**: the parts of the song. Tap one to jump there; the loop button repeats it.
- **Aa**: letters on or off.
- **Free play**: no song, just the piano.
- **Settings**: English or Norwegian, B or H, connect a digital piano by USB (Chrome or Edge), and print colour labels for a real piano.
- Computer keyboard: `A S D F…` are white keys, the row above has the black ones, `Space` plays and pauses.

Stars and settings stay on the device. No accounts, no tracking, no ads.

## Add a song

Add an entry to `public/js/songs.js` (the notation is explained at the top) and a picture with the same id to `public/js/art.js`. Run `npm test` to check that the rhythm adds up. The home screen is laid out for 14 songs, two octaves of seven.

The Grandstander font is used under the SIL Open Font License (`public/fonts/LICENSE.txt`).
