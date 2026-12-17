#!/bin/zsh
# Re-capture the live Wix site and rebuild this static copy.
# Run from anywhere: zsh tools/update.sh   (needs Google Chrome installed)
set -e
ROOT=${0:A:h:h}; WORK=$(mktemp -d); mkdir $WORK/dump
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for p in home book-online donation-thank-you-page blog event-list about-us copy-of-activities about-5 contact-8 \
  service-page/fri-oct-10-recite-discuss-a-poem service-page/sat-nov-8-a-theatrical-reading \
  event-details/a-theatrical-reading-a-dinner event-details/a-chance-to-recite-discuss-a-poem; do
  url="https://www.readingbooksinitiative.com/${p/home/}"
  "$CHROME" --headless=new --disable-gpu --user-data-dir=$WORK/prof --window-size=1440,8000 \
    --virtual-time-budget=15000 --dump-dom "$url" > "$WORK/dump/${p//\//_}.html" 2>/dev/null
  echo "captured $url"
done
cd $ROOT/tools && perl convert.pl $WORK/dump $WORK/out
rm -rf $ROOT/assets $ROOT/css $ROOT/js && cp -R $WORK/out/. $ROOT/
perl $ROOT/tools/post-fix.pl $ROOT
echo "done"
