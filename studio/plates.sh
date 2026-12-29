#!/bin/sh
set -eu
c++ -std=c++17 -O3 studio/exposure.cpp -o studio/exposure
./studio/exposure
convert lane.ppm -quality 93 dist/lane.webp
convert veil.ppm -quality 93 dist/veil.webp
rm lane.ppm veil.ppm studio/exposure
