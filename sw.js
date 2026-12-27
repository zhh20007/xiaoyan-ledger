const prefix='xy11-'+self.registration.scope+'-v13-'
const version=prefix+'009159e69c2483'
const hashes={
  "180.png": "a25fd181faf0c9cc68d25f2fd7cb32ec99fb44991c7a8398b55964d11f58fd0b",
  "192.png": "185689c68483d8535cdc197961c1e4994f32f42d462dbd8e767a1c0df02efb5c",
  "512.png": "872b9868828598b513dfc62a343317be01be2befae38ad5c4b9d3732aba6a9ab",
  "app.js": "7d036d3804ee072a58388e4535ad8535aa0b7e65ad0fdd62a8bb8fb5c1a2c4f0",
  "app.webmanifest": "93b42f1a3fd9795e3d081ee93d6f6f306c317a8556350a9c6c420833aa57bb5e",
  "bills.js": "b0129288f4978840304c82faeace7b7a3a95ff9e2c81e33c8faf19ecadf160c0",
  "cats.webp": "a88cfee201f58b48e46dbb81ecc7b95e6ad334285fad509a66a7201c579619f6",
  "companion.js": "a2ce3abcf4c281d9519f9a67f06db3a35df9d757d241ec3c1c6409e3f3f4eaca",
  "desk.js": "f2d532f987474e30afaa9f4b6bdaba73e40ecd7b88c41838dc9ad4edc3431fe6",
  "diary.css": "cf60cf083ce668cedfe461b331b26c08df70977ca8a29a56526127e7b10c438f",
  "editor.js": "be6542ccb7ef5510f12b96a60dc04ca14f2fa4db143d0f3d1676f53a57c39d94",
  "icons.js": "22c14e337d4030d7a22559b1ef1bd6efd626a4fa0a46887b5c56e5d9d106c32b",
  "index.html": "75eef143a997104e28019221ba3e7466b5c43265704ed3cc6f60edbee1a32632",
  "ledger.js": "ae154f623c04494544e28df8bf1d2a89af6c8123f7c931bbb4daac075d730743",
  "lib/chi_sim.traineddata.gz": "b8a23f10c7de500891eb458a8adc9cc58ab7f242f08b7d149f5e9aea4ad5db7c",
  "lib/core.js": "775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687",
  "lib/tesseract.esm.min.js": "761b6da7f748869cf5cb028c18cbfa2c1c228e34503cd0da529ba00decbf942c",
  "lib/worker.min.js": "38645599043239c0eb6db08a6504a92dcdc292200535f3e9339cd77c4443b842",
  "lib/zip.js": "129ecdb72c7185d65680b34f6e370fe284fb1b8b6f466657b87b697ba5361af8",
  "mask.png": "e1e80f2098f08eec4c25e203ea65188858ce51f9321d91cea17036bf94037eb4",
  "momo.webp": "ae875f5dd8dd52b94d11761fe367e28ee2ccc8213bdbcc92dca233334958e826",
  "paper.js": "7036295d7dd5b88f62b1fa00591a0fe08d04e3d378bf5bfb0d2dd938d33f5137",
  "receipt.js": "205ee000750ca5d1750ba056dbb38a7e0a019c3747bc8e1253da4b9433db4482",
  "report.js": "904562e267cbcbe815f64250f867578b2ebb24d5121594095706d1075067c881",
  "storage.js": "36cbf3f3284abc23317d29670af57c269a46be46fa06f22f04637b5d0808fc2f",
  "studio.js": "a83bd13920245f92c721cd48719261c3d2a959e81f920e0ffe7b7d72e6183ef4",
  "style.css": "194d6cc29de2350cf77b55002e3428af6669cacc8777cdbd36c86a2e3c53a47b",
  "tools.js": "bbe8ce3ae5d600c8a4e8f8dde1a3760ca158713c951c55bcef956a1540812bd6",
  "ui.js": "288aab25e8febb21dd51c65769f6dd712723dcd5f15cd96d1eb00d809e9c55e3",
  "work.js": "ada5d3198c772279c23603ddb1065820a2af9b7e5bb806b441639468c88342c0",
  "./": "75eef143a997104e28019221ba3e7466b5c43265704ed3cc6f60edbee1a32632"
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
