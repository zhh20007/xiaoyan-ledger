const prefix='xy11-'+self.registration.scope+'-v12-'
const version=prefix+'45f5ed53f7c30f'
const hashes={
  "180.png": "a25fd181faf0c9cc68d25f2fd7cb32ec99fb44991c7a8398b55964d11f58fd0b",
  "192.png": "185689c68483d8535cdc197961c1e4994f32f42d462dbd8e767a1c0df02efb5c",
  "512.png": "872b9868828598b513dfc62a343317be01be2befae38ad5c4b9d3732aba6a9ab",
  "app.js": "6816cd26bb765749cfcb33133c0936e56010e034dcdac70e97b398525427fb89",
  "app.webmanifest": "93b42f1a3fd9795e3d081ee93d6f6f306c317a8556350a9c6c420833aa57bb5e",
  "cats.webp": "a88cfee201f58b48e46dbb81ecc7b95e6ad334285fad509a66a7201c579619f6",
  "companion.js": "a1b476963b445664e9d3c86a6396cda135666d2a2c29cb010415e087bb8d7020",
  "diary.css": "cf3d6590debe6a1ee605a7277e240276ff09e8186208542a88c9402225d67e26",
  "editor.js": "b4aada63e7530098f80e418ace7a07b1ddfdef543db1a2945865d4cc118194dd",
  "icons.js": "22c14e337d4030d7a22559b1ef1bd6efd626a4fa0a46887b5c56e5d9d106c32b",
  "index.html": "3a21cf33e37773b5cfbe6f8130fdbd7d2a7f7d5606bf8771b12329c726f54245",
  "ledger.js": "1062f0564145c25fa58521a48e484267fa09565bbadd128f47805b04056398e6",
  "lib/chi_sim.traineddata.gz": "b8a23f10c7de500891eb458a8adc9cc58ab7f242f08b7d149f5e9aea4ad5db7c",
  "lib/core.js": "775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687",
  "lib/tesseract.esm.min.js": "761b6da7f748869cf5cb028c18cbfa2c1c228e34503cd0da529ba00decbf942c",
  "lib/worker.min.js": "38645599043239c0eb6db08a6504a92dcdc292200535f3e9339cd77c4443b842",
  "lib/zip.js": "129ecdb72c7185d65680b34f6e370fe284fb1b8b6f466657b87b697ba5361af8",
  "mask.png": "e1e80f2098f08eec4c25e203ea65188858ce51f9321d91cea17036bf94037eb4",
  "momo.webp": "ae875f5dd8dd52b94d11761fe367e28ee2ccc8213bdbcc92dca233334958e826",
  "report.js": "904562e267cbcbe815f64250f867578b2ebb24d5121594095706d1075067c881",
  "storage.js": "8b354a437c2fbd51a0247dae15b2f1fbaefcbd8b3cea4e6a875580cfdb293a11",
  "studio.js": "14935d8a3c7bf49d6a675b02a14ffacc2c7b9f318d6428a07d439015fc854122",
  "style.css": "194d6cc29de2350cf77b55002e3428af6669cacc8777cdbd36c86a2e3c53a47b",
  "tools.js": "5e9fbd37251b6fbba3fba18e194c83140003f98c6c8145bee5e2981b04a71e2e",
  "ui.js": "288aab25e8febb21dd51c65769f6dd712723dcd5f15cd96d1eb00d809e9c55e3",
  "./": "3a21cf33e37773b5cfbe6f8130fdbd7d2a7f7d5606bf8771b12329c726f54245"
}
const metadata=new URL('./cache-manifest',self.registration.scope).href
const selected=new URL('./active-version',self.registration.scope).href
async function previous(){
 return (await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version).at(-1)
}
async function current(cache){
 const name=await (await cache.match(selected))?.text()
 return name?.startsWith(prefix)&&await caches.has(name)?name:version
}
self.oninstall=e=>e.waitUntil((async()=>{
 const before=await previous(),old=before&&await caches.open(before)
 const known=await (await old?.match(metadata))?.json()
 const cache=await caches.open(version)
 try{
 await Promise.all(Object.entries(hashes).map(async ([file,digest])=>{
 const path=new URL(file,self.registration.scope).href
 let response=known?.[file]===digest&&await old.match(path)
 if(!response)response=await fetch(path,{cache:'reload'})
 if(!response.ok)throw Error('资源未就绪')
 const actual=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
 if([...new Uint8Array(actual)].map(b=>b.toString(16).padStart(2,'0')).join('')!==digest)throw Error('资源版本不同，请稍后再试')
 await cache.put(path,response)
 }))
 await cache.put(metadata,new Response(JSON.stringify(hashes)))
 }catch(error){await caches.delete(version);throw error}
})())
self.onactivate=e=>e.waitUntil((async()=>{
 const before=await previous()
 for(const k of await caches.keys())if(k.startsWith('xy11-'+self.registration.scope+'-')&&k!==version&&k!==before)await caches.delete(k)
 await clients.claim()
})())
self.onmessage=e=>{
 if(e.data==='activate')e.waitUntil(self.skipWaiting())
 if(e.data==='switchBuild'||e.data==='versions')e.waitUntil((async()=>{
 const cache=await caches.open(version),active=await current(cache),old=await previous()
 if(e.data==='switchBuild'&&old)await cache.put(selected,new Response(active===version?old:version))
 e.ports[0]?.postMessage({previous:!!old,latest:active===version})
 })())
}
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
 const root=await caches.open(version),active=await current(root),cache=active===version?root:await caches.open(active)
 return await cache.match(e.request,{ignoreSearch:true})||fetch(e.request)
 })())
}
