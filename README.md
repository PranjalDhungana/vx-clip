# VX Clip for Firefox

Download [VX-Clip.zip](./VX-Clip.zip) using GitHub’s download button. In Firefox 140 or later, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select the ZIP. Repeat after restarting Firefox because this build is unsigned.

Click **VX** in the toolbar to pause or resume. While enabled with Firefox in front, VX Clip checks clipboard text every 100 ms. It converts standalone X and Twitter links to vxtwitter.com and removes tracking parameters. Clipboard text stays local. Only the toggle setting is saved. Quit any separate VX Clip Mac app to avoid double processing.

Run tests with `node test-firefox.cjs`. Rebuild with `(cd firefox && zip ../VX-Clip.zip manifest.json background.js clean.js vx.svg)`.
