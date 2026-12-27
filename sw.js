const prefix='xy11-'+self.registration.scope+'-v14-'
const version=prefix+'3a6c416aba22a9'
const hashes={
  "180.png": "a25fd181faf0c9cc68d25f2fd7cb32ec99fb44991c7a8398b55964d11f58fd0b",
  "192.png": "185689c68483d8535cdc197961c1e4994f32f42d462dbd8e767a1c0df02efb5c",
  "512.png": "872b9868828598b513dfc62a343317be01be2befae38ad5c4b9d3732aba6a9ab",
  "app.js": "1d697e24da348b6b7c86d12d90c330b8b6455019c1338ee5b44ef45688a6fd75",
  "app.webmanifest": "93b42f1a3fd9795e3d081ee93d6f6f306c317a8556350a9c6c420833aa57bb5e",
  "bills.js": "b0129288f4978840304c82faeace7b7a3a95ff9e2c81e33c8faf19ecadf160c0",
  "bloom.css": "21bb13af47ca94c1b2cf04859fce998ae1edc7ec41af719772697207a0826f7e",
  "cats.webp": "a88cfee201f58b48e46dbb81ecc7b95e6ad334285fad509a66a7201c579619f6",
  "companion.js": "8d63efb82127778b6c8ef2c4b48838c5e0b4544448cf32bbafec23521fd6c363",
  "desk.js": "9c6e22d77c2247443e21b1180e4b1d6a2c2e602f50db8e7385502c2d33f6d7bf",
  "diary.css": "cf60cf083ce668cedfe461b331b26c08df70977ca8a29a56526127e7b10c438f",
  "editor.js": "be6542ccb7ef5510f12b96a60dc04ca14f2fa4db143d0f3d1676f53a57c39d94",
  "gift.html": "25b4332234453bb3686e9c0cc0b9b3ccccf037a4d9a753d0645d6ca451db6a21",
  "gift.js": "3b0b125917a5df5d623bc9e5f58931deae95b6bf24bb71d5c17fad913225fb25",
  "icons.js": "22c14e337d4030d7a22559b1ef1bd6efd626a4fa0a46887b5c56e5d9d106c32b",
  "index.html": "474aee750db343d0cc7e0d33fcfc5c970d5fe70c233447b52fcd28e0f2992eb4",
  "intake.js": "1ecc3fdedcada4c9ccdce306ee13e90f9f45adb98f516ee19f870fc584494334",
  "ledger.js": "124eaff641bac2e7d04157b017223ddc732b32c367e9bf0ebc2427a52a41ead4",
  "lib/chi_sim.traineddata.gz": "b8a23f10c7de500891eb458a8adc9cc58ab7f242f08b7d149f5e9aea4ad5db7c",
  "lib/core.js": "775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687",
  "lib/ocr/ch_PP-OCRv4_det_infer.onnx": "d2a7720d45a54257208b1e13e36a8479894cb74155a5efe29462512d42f49da9",
  "lib/ocr/ch_PP-OCRv4_rec_infer.onnx": "48fc40f24f6d2a207a2b1091d3437eb3cc3eb6b676dc3ef9c37384005483683b",
  "lib/ocr/ort-wasm-simd.wasm": "6783fcd6647ce1b426a527c31412a9c40894552faa609e9c931b3239a3438071",
  "lib/ocr/ort.wasm.min.js": "654435ead2d823e56d5893ec53be49f6ddb7e827096561aae63501071470cf23",
  "lib/tesseract.esm.min.js": "761b6da7f748869cf5cb028c18cbfa2c1c228e34503cd0da529ba00decbf942c",
  "lib/worker.min.js": "38645599043239c0eb6db08a6504a92dcdc292200535f3e9339cd77c4443b842",
  "lib/zip.js": "129ecdb72c7185d65680b34f6e370fe284fb1b8b6f466657b87b697ba5361af8",
  "mask.png": "e1e80f2098f08eec4c25e203ea65188858ce51f9321d91cea17036bf94037eb4",
  "momo.webp": "ae875f5dd8dd52b94d11761fe367e28ee2ccc8213bdbcc92dca233334958e826",
  "months.webp": "e5bf4623cb3dd0df4e9eec758a4e08f5d159e810fab2c89829e9075699633347",
  "ocr-worker.js": "020f24592943b359d86042658ad597de0b20de1c207c1e056de50f810efb6580",
  "paper.js": "186867aaea8a05bcc26846eb11a306e0aa2233a7ec7734fa584fff61ff6c516d",
  "personal.js": "27a5b9d78e8cdc883fcfb2d5d5dee3a001807d6273fd3477dda7c2d65ebcba95",
  "receipt.js": "205ee000750ca5d1750ba056dbb38a7e0a019c3747bc8e1253da4b9433db4482",
  "report.js": "904562e267cbcbe815f64250f867578b2ebb24d5121594095706d1075067c881",
  "rooms.webp": "1bc8991622cad498bd02bfa99e39e88e0c8aa049a4b5a9961de98a2b3d188d44",
  "session.js": "becb5291329b543e00a151c713b88bc31258a31ddc4b13a44557577cfc86ac3c",
  "storage.js": "5d87e31de9a5aedcb547b85004c6439e45cd66f280691ac6fd49c545f111318c",
  "studio.js": "f43d7dc3cf2e591354672f213910e0ea23873bed7405bb1555ccef51fbe40eea",
  "style.css": "0715827182e1b9fca05ab764997ce84ba74eca3ada694f42d6d8bac374514b13",
  "ticket.js": "a399dbe4d0cc654ba94f84affedb4a72d2d58a05e20997bb791fb4dbe89f3d01",
  "tools.js": "1843900cc9fc0776eda55f8aa948349f94db60118898d3360e2135d7c3082ad1",
  "ui.js": "288aab25e8febb21dd51c65769f6dd712723dcd5f15cd96d1eb00d809e9c55e3",
  "work.js": "ada5d3198c772279c23603ddb1065820a2af9b7e5bb806b441639468c88342c0",
  "workspace.js": "a2d878bd4d7228846065014e971900678c8070b778416f6fae3fe2a417b3d328",
  "world.js": "a8f646a120251109e3c24aa25eaa47891c5458ce46f0c41fafc17541acd52b85",
  "./": "474aee750db343d0cc7e0d33fcfc5c970d5fe70c233447b52fcd28e0f2992eb4"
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
