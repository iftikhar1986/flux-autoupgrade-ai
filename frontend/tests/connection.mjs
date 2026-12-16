import assert from 'node:assert/strict'
import fs from 'node:fs'
import routes from '../lib/routes.json' with {type:'json'}
import api from '../design/api.json' with {type:'json'}
const backend=fs.existsSync('../backend')?'../backend':'../flux-api'
assert.deepEqual(api,JSON.parse(fs.readFileSync(backend+'/contracts.json')))
const url=process.env.BASE_URL||'http://127.0.0.1:3091'
for(let i=1;i<=56;i++){
 const page=await fetch(url+routes[i])
 assert.equal(page.status,200)
 const screen='UI'+String(i).padStart(2,'0')
 assert.ok((await page.text()).replaceAll('<!-- -->','').includes(screen+' · Training database'),screen)
 assert.ok(api.some(a=>a.screen===screen))
}
console.log('PASS all screens and matching contract')
const call=(path,init)=>fetch(url+'/api/v1'+path,init)
const headers={'Content-Type':'application/json',Origin:url}
const login=await call('/dev/login',{method:'POST',headers,body:JSON.stringify({role:'S',secret:fs.readFileSync(backend+'/.training-keys/S','utf8').trim()})})
assert.equal(login.status,200)
const {token,csrf}=await login.json()
Object.assign(headers,{Authorization:'Bearer '+token,'X-CSRF-Token':csrf,'Idempotency-Key':crypto.randomUUID()})
const displayName='Test '+Date.now()
const saved=await call(api[31].path,{method:'POST',headers,body:JSON.stringify({displayName})})
assert.equal(saved.status,201)
assert.ok((await (await call(api[30].path,{headers})).text()).includes(displayName))
headers['Idempotency-Key']=crypto.randomUUID()
assert.ok((await call(api[1].path,{method:'DELETE',headers})).ok)
assert.equal((await call(api[30].path,{headers})).status,401)
console.log('PASS proxy login, save, retrieve, revoke')
