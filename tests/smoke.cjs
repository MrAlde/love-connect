const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('assert');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']});
 try{
 const pages=[],docs={'access/pair':{aldi:'a',mia:'b'}},errors=[];
 const mock=`
 const initializeApp=()=>({}),initializeAuth=()=>({}),inMemoryPersistence={},getFirestore=()=>({}),
 doc=(_,c,id)=>c+'/'+id, collection=(_,k)=>k,query=x=>x,limitToLast=()=>{},orderBy=()=>{},
 serverTimestamp=()=>Date.now(),onAuthStateChanged=(a,f)=>{a.cb=f;f(null)},
 signInWithEmailAndPassword=async(a,email)=>{await a.cb(a.currentUser={uid:email[0]})},signOut=async a=>a.cb(a.currentUser=null),
 storeData={},watch={}, wrap=d=>({metadata:{},data:()=>d?{...d,at:{toMillis:()=>d.at},createdAt:{toDate:()=>new Date(d.createdAt)}}:null}),
 expose=(k,d)=>{storeData[k]=d; if(k.startsWith('messages/'))k='messages';const all=Object.keys(storeData).filter(k=>k.startsWith('messages/'));watch[k]?.(k==='messages'?{metadata:{fromCache:false},empty:!all.length,forEach:cb=>all.slice(-100).forEach(k=>cb({...wrap(storeData[k]),id:k}))}:wrap(d))},
 onSnapshot=(k,...args)=>{watch[k]=args.find(x=>typeof x==='function');expose(k,storeData[k]);return ()=>delete watch[k]},
 getDocFromServer=async k=>wrap(storeData[k]),addDoc=(k,d)=>writeDoc(k+'/'+Date.now(),d),setDoc=(k,d)=>writeDoc(k,d),
 runTransaction=async(db,cb)=>{let task;await cb({get:getDocFromServer,set:(k,d)=>task=[k,d],delete:k=>task=[k,null],update:(k,d)=>task=[k,{...storeData[k],...d}]});if(task)await writeDoc(...task)};
 window.expose=expose;Object.assign(storeData,${JSON.stringify(docs)});
 `;
 const html=fs.readFileSync('index.html','utf8').replace(/^import .*$/gm,'').replace('const app=initializeApp',mock+'\nconst app=initializeApp').replace('stun:stun.l.google.com:19302','stun:127.0.0.1:3478').replace('iceServers:[{urls:\'stun:127.0.0.1:3478\'}]','iceServers:[]');
 for(const id of ['a','b']){
  const p=await browser.newPage({viewport:{width:id==='a'?390:1180,height:850},serviceWorkers:'block'});
  p.on('console',m=>{if(m.type()==='error')console.log(m.text())});p.on('pageerror',e=>{errors.push(e);console.log(e)});pages.push(p);p.setDefaultTimeout(9500);
  await p.route('http://localhost:9303/**',r=>r.fulfill({body:html,contentType:'text/html'}));
  await p.exposeFunction('writeDoc',async(k,d)=>{docs[k]=d;await Promise.all(pages.map(t=>t.evaluate(([k,d])=>window.expose(k,d),[k,d])))});
  await p.goto('http://localhost:9303/');
  const login=async user=>{await p.fill('#email',user+'@example.test');await p.fill('#password','local-test');await p.click('#login')};
  if(id==='a'){await login('x');await p.getByText('Akses ruang belum',{exact:false}).waitFor();assert(!await p.isVisible('#appView'));console.log('invalid UID denied')}
  await login(id);await p.waitForSelector('#appView');assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
 }
 const [a,b]=pages;
 for(const p of pages)await p.click('[data-tab="chat"]');
 await a.fill('#messageInput','hai <b>');await a.click('#messageForm button[type="submit"]');await b.getByText('hai <b>').waitFor();console.log('chat OK');
 await a.evaluate(()=>{
  for(let i=0;i<100;i++)window.expose('messages/history'+i,{uid:'b',text:'pesan '+i,createdAt:Date.now()});
  document.querySelector('#messages').scrollTop=600;
 });
 const reading=()=>a.evaluate(()=>{
   const box=document.querySelector('#messages');
   const el=[...box.children].find(n=>n.offsetTop+n.offsetHeight>box.scrollTop);
   return [el.dataset.id,Math.round(el.offsetTop-box.scrollTop)];
 });
 const anchor=await reading();
 await b.fill('#messageInput','pesan baru');await b.click('#messageForm button[type="submit"]');
 await a.waitForSelector('#jumpLatest');await a.getByText('pesan baru',{exact:false}).first().waitFor();
 assert.deepEqual(await reading(),anchor);
 await a.click('#jumpLatest');await a.waitForSelector('#jumpLatest',{state:'hidden'});
 console.log('chat scroll anchor OK');
 await a.click('[data-tab="call"]');
 for(const mode of ['audioCall','startCall']){
  await a.click('#'+mode);await b.waitForSelector('#answerCall');
  assert.equal(await b.innerText('#callTitle'),'Aldi menelepon');
  await b.click('#answerCall');
  await Promise.all(pages.map(p=>p.getByText('Tersambung',{exact:true}).waitFor()));
  await a.click('#muteBtn');assert.equal(await a.innerText('#muteBtn'),'Buka mikrofon');
  if(mode==='startCall'){await b.click('#cameraBtn');await a.waitForFunction(()=>document.getElementById('remoteVideo').videoWidth>0)}
  await b.click('[data-tab="chat"]');
  await b.waitForSelector('#callTab.compact');
  await b.fill('#messageInput','halo '+mode);await b.click('#messageForm button[type="submit"]');
  await a.waitForSelector('#unread');assert.equal(await a.innerText('#unread'),'1');
  await a.click('[data-tab="chat"]');
  assert(!await a.isVisible('#unread'));
  for(const p of pages){
    await p.waitForSelector('#callTab.compact #muteBtn');
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
    if(mode==='startCall')await p.waitForFunction(()=>{
     const v=document.getElementById('remoteVideo');
     return v.videoWidth>0&&!v.paused&&v.offsetWidth>0&&v.offsetHeight>0;
    });
  }
  await a.click('#muteBtn');assert.equal(await a.innerText('#muteBtn'),'Bisukan');
  await a.click('#expandCall');assert(await a.isVisible('#callTab:not(.compact)'));
  await b.click('#endCall');await b.waitForSelector('#callTab',{state:'hidden'});
  assert(await b.isVisible('#chatTab'));await b.click('[data-tab="call"]');await a.waitForSelector('#startCall');assert(await a.evaluate(()=>document.getElementById('localVideo').srcObject===null));console.log(mode,'OK')
 }
 await b.click('#audioCall');await a.waitForSelector('#answerCall');await a.click('#endCall');await b.waitForSelector('#audioCall');console.log('reject OK');
 await a.click('#logoutBtn');await a.waitForSelector('#login');assert.equal(errors.length,0);console.log('logout OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
