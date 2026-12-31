import html from './proposal.html'
import { timingSafeEqual } from 'node:crypto'
const protect={'cache-control':'no-store, private','x-robots-tag':'noindex, nofollow, noarchive','referrer-policy':'no-referrer','x-frame-options':'DENY','x-content-type-options':'nosniff'}
function reply(text,status=200,headers={}){return new Response(text,{status,headers:{...protect,...headers}})}
const allowed=new Set(['/','/index.html','/sans.ttf','/tour.mp4','/kitchen.webp','/5.jpg','/7.jpg','/11.jpg'])
function authorized(request,password){
 const actual=new TextEncoder().encode(request.headers.get('authorization')||'')
 const required=new TextEncoder().encode('Basic '+btoa('javier:'+password))
 return actual.length===required.length && timingSafeEqual(actual,required)
}
export default {async fetch(request,env){
 const u=new URL(request.url),path=u.pathname
 if(u.protocol!=='https:')return reply('HTTPS required',400)
 const publicFile=allowed.has(path)&&env.PUBLIC_HOME==='yes'
 if(!publicFile){
  if(!env.PROPOSAL_PASSWORD)return reply('Private preview unavailable',503)
  if(!authorized(request,env.PROPOSAL_PASSWORD))return reply('Invitation required',401,{'www-authenticate':'Basic realm="FRAYRE private presentation"'})
 }
 if(allowed.has(path)||path==='/proposal/sign.png'){
  const a=await env.ASSETS.fetch(request)
  if(publicFile)return a
  const res=new Response(a.body,a)
  for(const [key,value] of Object.entries(protect))res.headers.set(key,value)
  return res
 }
 if(path==='/proposal/return')return reply('Thank you, Javier. Please check your Stripe confirmation before making another payment. Questions? Call Michael at (512) 937-2696.',200,{'content-type':'text/plain; charset=utf-8'})
 const ready=env.ENABLE_CHECKOUT==='yes'&&!!env.STRIPE_SECRET_KEY
 if(path==='/proposal')return reply(null,302,{location:'/proposal/'})
 if(path==='/proposal/'||path==='/proposal/index.html'){
  const content=ready?html.replaceAll('<button disabled>','<button>').replace(/<p id="pending">.*?<\/p>/,''):html
  return reply(content,200,{'content-type':'text/html; charset=utf-8'})
 }
 if(!['/proposal/pay/build','/proposal/pay/care'].includes(path))return reply('Not found',404)
 if(request.method!=='POST'||request.headers.get('origin')!==u.origin)return reply('Invalid request',403)
 if(!ready)return reply('Checkout unavailable',503)
 const monthly=path.endsWith('/care')
 const params=new URLSearchParams({
  mode:monthly?'subscription':'payment',
  'line_items[0][price_data][currency]':'usd',
  'line_items[0][price_data][unit_amount]':monthly?'14900':'250000',
  'line_items[0][price_data][product_data][name]':monthly?'FRAYRE | Website care and domain use':'FRAYRE | Brand and website development',
  'line_items[0][quantity]':'1',
  success_url:u.origin+'/proposal/return',
  cancel_url:u.origin+'/proposal/#investment'
 })
 if(monthly)params.set('line_items[0][price_data][recurring][interval]','month')
 try{
  const res=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',headers:{Authorization:'Bearer '+env.STRIPE_SECRET_KEY,'Idempotency-Key':'frayre-'+(monthly?'care':'build')+'-'+Math.floor(Date.now()/1800000)},body:params})
  if(res.ok){
   const session=await res.json()
   if(new URL(session.url).origin==='https://checkout.stripe.com')return reply(null,303,{location:session.url})
  }
 }catch{}
 return reply('Stripe checkout could not open. Please contact Michael at (512) 937-2696 before trying again.',502)
}}
