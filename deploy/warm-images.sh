#!/usr/bin/env bash
# Crawls the sitemap, collects every next/image URL from each page's srcsets and requests it
# once per format through nginx, filling both nginx's and Next's persistent image caches.
set -uo pipefail
BASE=https://codelava.top
R=(--resolve codelava.top:443:127.0.0.1 -s --max-time 120)
pages=$(curl "${R[@]}" "$BASE/sitemap.xml" | grep -o '<loc>[^<]*</loc>' | sed 's/<[^>]*>//g')
urls=$(for p in $pages; do curl "${R[@]}" "$p"; done \
  | grep -o '/_next/image?url=[^" ,]*' | sed 's/&amp;/\&/g' | sort -u)
n=0
for u in $urls; do
  for accept in "image/avif,image/webp,*/*" "image/webp,*/*"; do
    curl "${R[@]}" -o /dev/null -H "Accept: $accept" "$BASE$u"
  done
  n=$((n + 1))
done
echo "warmed $n images across $(echo "$pages" | wc -w) pages"
