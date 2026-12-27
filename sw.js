const prefix='xy11-'+self.registration.scope+'-v15-'
const version=prefix+'9eefc00f6a4fe6'
const hashes={
  "180.png": "a25fd181faf0c9cc68d25f2fd7cb32ec99fb44991c7a8398b55964d11f58fd0b",
  "192.png": "185689c68483d8535cdc197961c1e4994f32f42d462dbd8e767a1c0df02efb5c",
  "512.png": "872b9868828598b513dfc62a343317be01be2befae38ad5c4b9d3732aba6a9ab",
  "analysis-worker.js": "bd0eac75df8f3af822fb2fd4e706ef7cc8b2c1193ad435c74539fa817fcf40de",
  "app.js": "15c0f5103833a5186f358cbd85496f45ab58f02513cd592c97c2a0dbb90b5eda",
  "app.webmanifest": "93b42f1a3fd9795e3d081ee93d6f6f306c317a8556350a9c6c420833aa57bb5e",
  "assistant.js": "500ec06554d224d190a3567ca0d6a3f3fc2435dc230e7a9a2103db948b0829b5",
  "bills.js": "b0129288f4978840304c82faeace7b7a3a95ff9e2c81e33c8faf19ecadf160c0",
  "bloom.css": "21bb13af47ca94c1b2cf04859fce998ae1edc7ec41af719772697207a0826f7e",
  "cats.webp": "a88cfee201f58b48e46dbb81ecc7b95e6ad334285fad509a66a7201c579619f6",
  "companion.js": "8d63efb82127778b6c8ef2c4b48838c5e0b4544448cf32bbafec23521fd6c363",
  "desk.js": "44b99165c4057f7424860ed2be328fed69c07a9fe5f11ff7e6d0bf9306cf800f",
  "diary.css": "cf60cf083ce668cedfe461b331b26c08df70977ca8a29a56526127e7b10c438f",
  "document-scan.js": "a395f69ce830182d054edbde8cec635e3e60d9696e1989729ad0f405f13e0c6c",
  "editor.js": "0e5387bbea4e689d0771669ab29deee0307c423017485031db4079adc193814e",
  "gift.html": "d4d365c6e0fe8197a4910f8ad01fb80df2e5894dbf49e3089b4ee5d5e750f629",
  "gift.js": "3b0b125917a5df5d623bc9e5f58931deae95b6bf24bb71d5c17fad913225fb25",
  "home.js": "8a979731995e993f5d8d820162235c570784271e70f8812e54ef02c667c3c5ba",
  "icons.js": "22c14e337d4030d7a22559b1ef1bd6efd626a4fa0a46887b5c56e5d9d106c32b",
  "index.html": "66cd97529d415fd20011b31a72909579917a190684c9e7fe44abeeed1e706b7d",
  "insights.js": "1edb30e0739102d98b66c87a9ea70bcf0ae3130cf2e197ca70b0b48c6b01d1b0",
  "intake.js": "f37af42c79d3b08568931ab670e7f70aedd70b76b7e9d291720c8284400e5834",
  "journal-image.js": "2923384cadf50aabf068af4612ff3c31310e0cb3108e03cce638a1d61c21eba2",
  "ledger.js": "6aaae9848de28bda4a7356e481319a33dd09c911e90a1cf9b7243fb952023bb0",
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
  "ocr-worker.js": "734bbc0a6fdcd36a731486bd0cd021b812f54e538655a1e0d0b9d1ad9e1b86b8",
  "paper.js": "186867aaea8a05bcc26846eb11a306e0aa2233a7ec7734fa584fff61ff6c516d",
  "personal.js": "2bb6f668086c482a04e5bd68b18b0e1e9560be17686280a14b985e9b54e0d831",
  "receipt.js": "205ee000750ca5d1750ba056dbb38a7e0a019c3747bc8e1253da4b9433db4482",
  "report.js": "904562e267cbcbe815f64250f867578b2ebb24d5121594095706d1075067c881",
  "rooms.webp": "1bc8991622cad498bd02bfa99e39e88e0c8aa049a4b5a9961de98a2b3d188d44",
  "session.js": "becb5291329b543e00a151c713b88bc31258a31ddc4b13a44557577cfc86ac3c",
  "sight.css": "d0c60b2d53aa1555e0d7848870875f8416d9e75e3792e3878dbac98ccb7a22b2",
  "signals.js": "c7b82217f2c38f0b291e2b2c47bfffc1a00057c6567082457dda6c55b232a626",
  "spring.css": "2f61d52a4b5f7bf5dfae142be4667934f94d56ac935e07c326d27db05fae9218",
  "storage.js": "bf192a6936c594f6f1ee3722d161be7ee9ab9d948773f80a6e0fbc5a1f3a1358",
  "studio.js": "f43d7dc3cf2e591354672f213910e0ea23873bed7405bb1555ccef51fbe40eea",
  "style.css": "0715827182e1b9fca05ab764997ce84ba74eca3ada694f42d6d8bac374514b13",
  "ticket.js": "d07a865b8fdc841b43bf76bbb826b82a2afcdbd84a6eaa0df35311ee37e62685",
  "tools.js": "7a3b755d7e3e4cedb6924935f78fc7d047786fbf621eb022d37df3ffebce3773",
  "touch.js": "66d53646b8d9ff3b623fd5a703bf115659808f3182aa92e65408d1451fac9c11",
  "ui.js": "288aab25e8febb21dd51c65769f6dd712723dcd5f15cd96d1eb00d809e9c55e3",
  "vault.js": "ed27e9210ae6231365543aeebeeb5b02e42f332261b34ca8aed7e42455896b4d",
  "window.js": "5cb5a7dba5cc2ffadadb398176d9d5a6ff4fe9a696c4a2605f74d5eae25f0f35",
  "work.js": "ada5d3198c772279c23603ddb1065820a2af9b7e5bb806b441639468c88342c0",
  "workspace.js": "0d959a325892ed84db5b8ee3dd1cd15419264abc15d3eaebbd87a2c61d1c369d",
  "world.js": "6d475029149a50ecf3d5973142cf9682084a8e6d3d4e47a6b3f22953aa0ce6cb",
  "./": "66cd97529d415fd20011b31a72909579917a190684c9e7fe44abeeed1e706b7d"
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
 if(!response&&file.endsWith(".wasm")&&self.DecompressionStream){
   try{
    const packed=await fetch(path+".gz",{cache:"reload"})
    if(packed.ok){
     const body=await new Response(packed.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()
     response=new Response(body,{headers:{"Content-Type":"application/wasm"}})
    }
   }catch{}
 }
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
