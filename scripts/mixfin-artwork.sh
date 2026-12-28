#!/usr/bin/env bash
# MPL-2.0. Optional maintainer export, run from the project root.
set -euo pipefail
out=assets/mixfin
render() {
    inkscape "$1" --export-width="$2" --export-filename=- --export-type=png |
        convert png:- -define webp:lossless=true "$out/$3.webp"
}
for size in 36 64 110 170; do
    render assets/luna.svg "$size" "mark-$size"
done
render "$out/wordmark.svg" 1179 wordmark
for size in 240 480; do
    convert "$out/wordmark.webp" -resize "${size}x" -background none -gravity center \
        -extent "${size}x$((size / 3))" -define webp:lossless=true "$out/banner-$size.webp"
done
inkscape "$out/tide.svg" --export-filename=- --export-type=png |
    convert png:- -quality 96 "$out/tide.webp"
