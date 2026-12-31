const privacy={'Cache-Control':'private, no-store, max-age=0','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'}
function respond(body,status=200,extras={}){return new Response(body,{status,headers:{...privacy,...extras}})}
export default {async fetch(request,env){
 const url=new URL(request.url),path=url.pathname,method=request.method
 if(!['GET','HEAD'].includes(method))return respond(null,405)
 const key=path.endsWith('/')?path+'index.html':path
 const entry=files[key]||files[path+'/index.html']
 if(!entry)return respond(null,404)
 const [type,data]=entry
 if(!files[key])return respond(null,302,{Location:path+'/'})
 const len=Math.floor(data.length*3/4)-(data.endsWith('==')?2:data.endsWith('=')?1:0)
 const h={'Content-Type':type,'Content-Length':String(len),'Accept-Ranges':'bytes'}
 if(key==='/index.html')h['X-Robots-Tag']='index, follow'
 if(method==='HEAD')return respond(null,200,h)
 const range=(request.headers.get('Range')||'').match(/^bytes=(\d+)-(\d*)$/)
 let from=0,to=len-1
 if(range){from=Number(range[1]);if(range[2])to=Math.min(to,Number(range[2]))
 if(from>to)return respond(null,416,{'Content-Range':'bytes */'+len})
 h['Content-Range']='bytes '+from+'-'+to+'/'+len;h['Content-Length']=String(to-from+1)}
 const start=Math.floor(from/3)
 const chunk=atob(data.slice(start*4,Math.ceil((to+1)/3)*4))
 const bytes=new Uint8Array(to-from+1)
 for(let i=0;i<bytes.length;i++)bytes[i]=chunk.charCodeAt(i+from%3)
 return respond(bytes,range?206:200,h)
}}
