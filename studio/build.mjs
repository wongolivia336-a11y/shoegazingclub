for(const pkg of ['blob','functions'])console.log(pkg,JSON.parse(readFileSync('node_modules/@vercel/'+pkg+'/package.json','utf8')).version)
import {readdirSync,readFileSync} from 'node:fs'
import {Script} from 'node:vm'
import {execFileSync} from 'node:child_process'
for(const item of readdirSync('dist').filter(n=>n.endsWith('.js')))new Script(readFileSync('dist/'+item,'utf8'),{filename:item})
for(const file of ['test-flight','test-dust','test-samples','test-routes','check-archive'])execFileSync(process.execPath,['studio/'+file+'.cjs'],{stdio:'inherit'})
await import('./check-club.mjs')
await import('./check-ui.mjs')

if(process.env.VERCEL_ENV==='preview' && process.env.VERCEL_GIT_COMMIT_REF==='v8-listening-club')await import('./check-public.mjs')
