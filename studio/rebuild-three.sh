#!/bin/sh
# From the repository root run  sh studio/rebuild-three.sh dist
# Node 18+, npm, and a POSIX shell are needed only for this vendor rebuild.
set -eu

output=${1:-dist}
mkdir -p "$output"
output=$(cd "$output" && pwd)
work=$(mktemp -d "${TMPDIR:-/tmp}/ld-three.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
trap 'exit 1' INT TERM HUP
cd "$work"
printf '%s\n' '{"private":true}' >package.json
npm install --prefer-offline --ignore-scripts --no-audit --no-fund --include=optional \
  --no-save --package-lock=false three@0.180.0 esbuild@0.25.12

# r180 normally writes window.__THREE__. Omit this duplicate-load marker
# in the temporary dependency so the page gets only window.LD_THREE.
node <<'NODE'
const fs = require('node:fs')
const path = 'node_modules/three/build/three.core.js'
const original = fs.readFileSync(path, 'utf8')
const marker = "if ( typeof window !== 'undefined' ) {\n\n\tif ( window.__THREE__ )"
if (!original.includes(marker)) throw new Error('Unexpected Three.js build')
fs.writeFileSync(path,original.replace(marker, "if ( false ) {\n\n\tif ( window.__THREE__ )"))
NODE

names='WebGLRenderer, Scene, PerspectiveCamera, Vector3, Vector2, Matrix4,
Quaternion, Euler, Group, BufferGeometry, BufferAttribute, Float32BufferAttribute,
Points, Mesh, PlaneGeometry, ShaderMaterial, Color, DataTexture, CanvasTexture,
LinearFilter, NearestFilter, NormalBlending, AdditiveBlending, DoubleSide,
RGBAFormat, UnsignedByteType, SRGBColorSpace, NoColorSpace, DynamicDrawUsage,
MathUtils, CatmullRomCurve3, Raycaster, Spherical, REVISION, Clock, Texture'
printf 'import { %s } from "three";\nwindow.LD_THREE = { %s };\n' "$names" "$names" |
  node_modules/.bin/esbuild --format=iife --platform=browser --target=es2020 \
    --bundle --minify --legal-comments=none --outfile=three.min.js \
    --banner:js='/*! three.js r180 | MIT | Copyright 2010-2025 three.js authors | three-LICENSE.txt */'
cp node_modules/three/LICENSE three-LICENSE.txt
NAMES="$names" node <<'NODE'
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { createHash } = require('node:crypto')
const { runInNewContext } = require('node:vm')
const sandbox = {window:{}, AbortController}
runInNewContext(readFileSync('three.min.js', 'utf8'), sandbox)
assert.deepEqual(Object.keys(sandbox), ['window','AbortController'])
assert.deepEqual(Object.keys(sandbox.window), ['LD_THREE'])
const api = sandbox.window.LD_THREE
assert.equal(api.REVISION, '180')
assert.deepEqual(Object.keys(api).sort(), process.env.NAMES.split(/,\s*/).sort())
for (const [name,expected] of [
  ['three.min.js','96c209d23442227c4c15ebe016edd0929150510a9ce39ab950a55046d9db8b0d'],
  ['three-LICENSE.txt','bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601']
]) {
  const sha = createHash('sha256').update(readFileSync(name)).digest('hex')
  console.log(sha, name)
  assert.equal(sha, expected)
}
NODE
cp three.min.js three-LICENSE.txt "$output/"
