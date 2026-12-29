'use strict'
importScripts('sample.js')
self.onmessage=({data})=>{
 const plate=sampleSilverPlate(data.pixels,data.options)
 self.postMessage(plate,[plate.tones.buffer,plate.positions.buffer])
}
