// REQUEST=link node dropbox.js FILE...   sends files into the owner's Dropbox folder "SHATTERED storage" through their own open file request, see README.md
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:900}}),bad=new Set();p.on('requestfailed',r=>bad.add(new URL(r.url()).host+' '+r.failure().errorText));
await p.goto(process.env.REQUEST,{waitUntil:'load'});await p.waitForTimeout(5000);
for(const f of p.frames()){const d=await f.$('button:has-text("Decline")').catch(()=>null);if(d)await d.click()}
await p.click('#browse-target');const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('text=Files from computer')]);await fc.setFiles(process.argv.slice(2));await p.waitForTimeout(1500);
await p.fill('input[name=name]','SHATTERED station');await p.fill('input[name=email]','station@example.com');await p.click('button:has-text("Upload")');
let t='';for(let i=0;i<95;i++){await p.waitForTimeout(1000);t=await p.innerText('body');if(/finished|uploaded!|success|been uploaded|couldn|error|full/i.test(t))break}
console.log(t.slice(0,500));console.log([...bad]);await b.close()})()
