import { archive } from '../server/archive.mjs'
import { makeClub } from '../server/club.mjs'
const prefix=process.env.VERCEL_ENV==='production'?'long-distance/v8':'long-distance/test-v8'
const handle=makeClub(archive(prefix))
export default {fetch:handle}
