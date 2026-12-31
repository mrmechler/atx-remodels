import worker from './dist/server/index.js'

import assert from 'node:assert/strict'
import {readFileSync,readdirSync,statSync} from 'node:fs'
const origin='https://atxremodels.com'
const env={}
const hit=(p,headers={})=>worker.fetch(new Request(origin+p,{headers}),env)
assert.equal((await hit('/_invite')).status,404)
assert.match((await hit('/proposal/')).headers.get('x-robots-tag'),/noindex/)
assert.match((await hit('/proposal/')).headers.get('cache-control'),/no-store/)
assert.equal((await hit('/proposal.html')).headers.get('location'),'/proposal/')
for (const route of ['/','/bathrooms/','/commercial/','/exteriors/','/kitchens/','/whole-homes/']){
 const response=await hit(route)
 assert.equal(response.status,200)
 assert.equal(response.headers.get('x-robots-tag'),'index, follow')
 assert.ok((await response.text()).includes('rel="canonical" href="'+origin+route+'"'))
}
assert.match(await (await hit('/robots.txt')).text(),/Sitemap: https:\/\/atxremodels\.com\/sitemap\.xml/)
const sitemap=await (await hit('/sitemap.xml')).text()
assert.equal((sitemap.match(/<loc>/g)||[]).length,6)
assert.doesNotMatch(sitemap,/proposal/)

for(const f of readdirSync('src/pages',{recursive:true})){
 if(!statSync('src/pages/'+f).isFile())continue
 const bytes=await (await hit('/'+f)).arrayBuffer()
 assert.deepEqual(Buffer.from(bytes),readFileSync('src/pages/'+f))
}
assert.equal((await hit('/proposal')).status,302)

assert.match(await (await hit('/')).text(),/Reimagine the place/)
assert.equal((await hit('/tour.mp4',{Range:'bytes=356-497'})).status,206)
const html=await (await hit('/proposal/')).text()
assert.equal(html.split('href="https://buy.stripe.com/28E7sNeGC67QarqcjHb7y01"').length,2)
assert.match(html,/2,649 due today/)
assert.ok(html.includes('Then $149 monthly.'))
assert.match(html,/Brand Identity &amp; Website Development/)
assert.match(html,/Digital Presence &amp; Management/)
assert.doesNotMatch(html,/ATXRemodels\.com|class="strategy"|Private preview|Ownership &amp; next steps/)
assert.match(html,/A new standard for <span class="hero-logo/)
assert.match(html,/https:\/\/mechler\.co" aria-label="Mechler home"/)
const homepage=await (await hit('/')).text()
assert.doesNotMatch(homepage,/Hero, service concepts and workshop imagery are illustrative/)
assert.match(homepage,/Texas Real Estate Commission Information About Brokerage Services/)
assert.match(homepage,/Texas Real Estate Commission Consumer Protection Notice/)
assert.match(homepage,/id="connect"[^>]*>Message Mechler<\/button><div class="disclosures"[^>]*>/)
assert.match(homepage,/font-size:10pt/)
assert.match(homepage,/aspect-ratio:315 \/ 63/)
assert.doesNotMatch(html,/button type="button" disabled/)
assert.doesNotMatch(html,/brand[0-3]\.webp/)
assert.equal((html.match(/class="mock-mark" src="\.\.\/frayre-white-logo\.webp"/g)||[]).length,5)
assert.match(html,/url\(brand-scenes\.webp\)/)
assert.match(html,/zoom-stage.*replaceChildren/s)
console.log('Verified public pages, media, Stripe destination and billing text')
