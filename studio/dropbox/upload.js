// Uploads files through a Dropbox file request the owner made or allowed. See studio/README.md.
// REQUEST_URL=... node upload.js SECONDS_TO_WAIT file.mp4 ...
const {chromium}=require('playwright');
const files=process.argv.slice(3), WAIT=Number(process.argv[2])*1000;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});p.setDefaultTimeout(8000);
const seen={};p.on('requestfailed',r=>{const k='FAILED '+new URL(r.url()).host+' '+r.failure()?.errorText;seen[k]=(seen[k]||0)+1});p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url().slice(0,120))});
try{await p.goto(process.env.REQUEST_URL,{waitUntil:'domcontentloaded',timeout:20000});
for(let i=0;i<12;i++){await p.waitForTimeout(1000);let hit=false;for(const f of p.frames()){const d=f.locator('button:has-text("Decline")');if(await d.count().catch(()=>0)){await d.first().click().catch(()=>{});hit=true}}if(hit)break}
await p.waitForTimeout(1200);
await p.locator('button:has-text("Add files")').first().click();
const fc=p.waitForEvent('filechooser');await p.locator('[role=menuitem]').first().click();await (await fc).setFiles(files);await p.waitForTimeout(1500);
await p.fill('input[name=name]','SHATTERED station');await p.fill('input[name=email]','station@example.com');
await p.locator('button').filter({hasText:/^\s*Upload\s*$/}).first().click();
const end=Date.now()+WAIT;let t='';while(Date.now()<end){await p.waitForTimeout(1000);t=await p.innerText('body');if(/Finished uploading|Retry \d+ file|captcha|not a robot/i.test(t))break}
console.log(t.slice(0,900),seen);}catch(e){console.log(e.message.slice(0,400),seen)}
await p.screenshot({path:"/tmp/dropbox-upload.png"});await b.close()})()
