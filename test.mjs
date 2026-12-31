import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
let code=readFileSync('worker.mjs','utf8').replace("import html from './proposal.html'",'const html='+JSON.stringify(readFileSync('proposal.html','utf8')))
let worker=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default
const origin='https://atxremodels.com'
const env={PROPOSAL_PASSWORD:'local-test',ASSETS:{fetch:()=>new Response('asset')}}
const go=(path,auth=true,method='GET',site=origin)=>worker.fetch(new Request(origin+path,{method,headers:{origin:site,authorization:auth?'Basic '+btoa('javier:local-test'):''}}),env)
for(const p of ['/','/proposal','/proposal/','/proposal/index.html','/proposal/pay/build','/proposal/pay/care'])assert.equal((await go(p,false)).status,401)
assert.equal((await go('/proposal')).status,302)
assert.match(await (await go('/proposal/')).text(),/button disabled/)
assert.equal((await go('/proposal/pay/build',true,'POST')).status,503)
env.PUBLIC_HOME='yes'
assert.equal((await go('/',false)).status,200)
assert.equal((await go('/proposal/',false)).status,401)
env.STRIPE_SECRET_KEY='mock'
env.ENABLE_CHECKOUT='yes'
assert.doesNotMatch(await (await go('/proposal/')).text(),/button disabled|pending activation/)
for(const [p,price,mode] of [['build','250000','payment'],['care','14900','subscription']]){
 let params
 globalThis.fetch=async(url,opts)=>{params=opts.body;return Response.json({url:'https://checkout.stripe.com/mock'})}
 let path='/proposal/pay/'+p
 assert.equal((await go(path,true,'POST','https://other.test')).status,403)
 assert.equal((await go(path,true,'POST')).status,303)
 assert.equal(params.get('mode'),mode)
 assert.equal(params.get('line_items[0][price_data][unit_amount]'),price)
 assert.equal(params.get('line_items[0][price_data][recurring][interval]'),p==='care'?'month':null)
}
console.log('Access, disabled checkout, origin, redirect, amounts and billing modes passed with mock Stripe.')
