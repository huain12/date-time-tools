# Date & Time Tools Hub

Free online date and time tools, live at https://huain12.github.io/date-time-tools/

## Tools
- [Add or Subtract Days](https://huain12.github.io/date-time-tools/tools/add-subtract-days.html) — calendar-aware days/weeks/months/years
- [Business Days Calculator](https://huain12.github.io/date-time-tools/tools/business-days-calculator.html) — selectable weekends + holidays
- [Days Until Date](https://huain12.github.io/date-time-tools/tools/days-until-date.html)
- [Date Difference Calculator](https://huain12.github.io/date-time-tools/tools/date-difference-calculator.html)
- [Time Zone Converter](https://huain12.github.io/date-time-tools/tools/time-zone-converter.html) — named zones, DST-aware
- [Unix Timestamp Converter](https://huain12.github.io/date-time-tools/tools/unix-timestamp-converter.html) — seconds/milliseconds both ways
- [Countdown Timer](https://huain12.github.io/date-time-tools/tools/countdown-timer.html)
- [Online Stopwatch](https://huain12.github.io/date-time-tools/tools/stopwatch.html) — with laps
- [ISO Week Number Finder](https://huain12.github.io/date-time-tools/tools/iso-week-number.html)
- [Time Duration Calculator](https://huain12.github.io/date-time-tools/tools/time-duration-calculator.html) — multiple shifts, overnight, breaks

Pure HTML/CSS/vanilla JS. All calculations run locally in the browser; nothing is uploaded.

## Deployment (GitHub Pages)
1. Create a public repo named `date-time-tools`.
2. Add `.github/workflows/extract.yml` (unzips an uploaded zip into the repo root and commits).
3. Upload `date-time-tools.zip` to the repo root; the workflow extracts it.
4. Settings → Pages → Deploy from branch `main`, folder `/ (root)`.
5. Site goes live at https://huain12.github.io/date-time-tools/

## Google Search Console
1. Add a URL-prefix property for https://huain12.github.io/date-time-tools/ (account huain324@gmail.com).
2. Verify with the HTML file Google provides: create that file in the repo root with its exact content, wait for Pages, click Verify.
3. Sitemaps → submit `sitemap.xml`. Initial "Couldn't fetch" usually clears on Google's next read; check the file loads live first.

## Bing Webmaster Tools
1. Add site → Import from Google Search Console (after GSC verification) and select only this property.
2. Confirm the imported sitemap shows status Processing with 0 errors.

## Adsterra
Ads are configured centrally in `ads-config.js` (10 iframe-isolated banner slots per page + Popunder + Social Bar, existing publisher codes). Set `enabled:false` there to disable everything at once. Slots are labelled "Advertisement" and kept separate from tool buttons.
