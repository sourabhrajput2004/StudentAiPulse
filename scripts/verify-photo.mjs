import { chromium } from 'file:///C:/Users/Sourabh Singh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
const cwd='C:/Users/Sourabh Singh/Desktop/StudentPulseAi';
const temp=await mkdtemp(path.join(tmpdir(),'studentpulse-type-'));
const server=spawn(path.join(cwd,'.venv/Scripts/python.exe'),['-m','uvicorn','backend.main:app','--host','127.0.0.1','--port','8013'],{cwd,env:{...process.env,STUDENTPULSE_AI_DISABLED:"1",STUDENTPULSE_DB:path.join(temp,'test.db'),SMTP_HOST:'',PUBLIC_APP_URL:''},stdio:'ignore',windowsHide:true});
let browser;
try{
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:8013/api/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));

 await page.goto('http://127.0.0.1:8013/');
 await page.request.post('http://127.0.0.1:8013/api/auth/register',{data:{name:'Photo Student',email:'photo@example.com',password:'temporary-photo-password'}});
 await page.goto('http://127.0.0.1:8013/dashboard');
 await page.getByRole('button',{name:'My profile',exact:true}).click();
 const image=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=50;const x=c.getContext('2d');x.fillStyle='green';x.fillRect(0,0,50,50);return c.toDataURL('image/png').split(',')[1];});
 await page.getByLabel('Upload profile photo').setInputFiles({name:'photo.png',mimeType:'image/png',buffer:Buffer.from(image,'base64')});
 await page.getByRole('button',{name:'Remove photo',exact:true}).waitFor();
 await page.getByRole('button',{name:'Save profile',exact:true}).click();
 await page.locator('.sidebar-profile img').waitFor();
 await page.reload();
 await page.locator('.top-avatar img').waitFor();
 const first=(await (await page.request.get('http://127.0.0.1:8013/api/workspace')).json()).profile;
 if(!first.photo?.startsWith('data:image/jpeg;base64,'))throw Error('Photo not persisted');
 const other=await browser.newContext(); const res=await other.request.post('http://127.0.0.1:8013/api/auth/register',{data:{name:'Other Student',email:'other@example.com',password:'temporary-other-password'}});
 if(res.status()!==201)throw Error('Registration failed');
 if((await (await other.request.get('http://127.0.0.1:8013/api/workspace')).json()).profile.photo)throw Error('Photo leaked');
 const bad=await page.request.put('http://127.0.0.1:8013/api/profile',{data:{...first,photo:'data:image/svg+xml;base64,PHN2Zz4='}});
 if(bad.status()!==422)throw Error('Unsafe image accepted');
 await page.getByRole('button',{name:'My profile',exact:true}).click();
 await page.setViewportSize({width:390,height:950});
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Photo editor overflows');
 await page.screenshot({path:'C:/Users/Sourabh Singh/Desktop/StudentPulseAi/data/profile-photo-check.png',fullPage:true});
 await page.getByRole('button',{name:'Remove photo',exact:true}).click();
 await page.getByRole('button',{name:'Save profile',exact:true}).click();
 await page.waitForFunction(()=>!document.querySelector('.top-avatar img'));
 await page.reload();
 await page.getByRole('heading',{name:'Welcome back, Photo.'}).waitFor();
 if(await page.locator('.top-avatar img').count())throw Error('Removal not persisted');
 if(errors.length)throw Error(errors.join('\n'));
 console.log('PASS: photo upload, preview, persistence, dashboard avatars, account isolation, invalid format rejection, mobile layout and removal');
}finally{if(browser)await browser.close();server.kill();await new Promise(r=>server.once('exit',r));await rm(temp,{recursive:true,force:true});}

