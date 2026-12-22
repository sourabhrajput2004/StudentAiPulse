import { chromium } from 'file:///C:/Users/Sourabh Singh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, readdir, readFile } from 'node:fs/promises';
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


 const base='http://127.0.0.1:8013';
 const account={name:'OTP Student',email:'otp@example.com',password:'temporary-otp-password'};
 await page.request.post(base+'/api/auth/register',{data:account});
 const second=await browser.newContext();
 await second.request.post(base+'/api/auth/login',{data:account});
 await page.goto(base+'/forgot-password');
 await page.getByLabel('Email address').fill(account.email);
 await page.getByRole('button',{name:'Send OTP',exact:true}).click();
 await page.getByLabel('Email OTP').waitFor();
 const files=await readdir(path.join(temp,'mail'));
 const mail=await readFile(path.join(temp,'mail',files.find(n=>n.startsWith('password-otp-'))),'utf8');
 const code=mail.match(/OTP is: (\d{6})/)[1];
 if(mail.includes('reset-password#'))throw Error('OTP email contains link');
 await page.getByLabel('Email OTP').fill(code==='000000'?'111111':'000000');
 await page.getByLabel('New password',{exact:true}).fill('updated-otp-password');
 await page.getByLabel('Confirm new password',{exact:true}).fill('updated-otp-password');
 await page.getByRole('button',{name:'Change password',exact:true}).click();
 await page.getByRole('alert').filter({hasText:'OTP is incorrect'}).waitFor();
 await page.getByLabel('Email OTP').fill(code);
 await page.getByLabel('Confirm new password',{exact:true}).fill('mismatched-password');
 await page.getByRole('button',{name:'Change password',exact:true}).click();
 await page.getByText('Your passwords do not match.',{exact:true}).waitFor();
 await page.getByLabel('Confirm new password',{exact:true}).fill('updated-otp-password');
 await page.setViewportSize({width:390,height:950});
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('OTP form overflows');
 await page.screenshot({path:path.join(cwd,'data/otp-page-check.png'),fullPage:true});
 await page.getByRole('button',{name:'Change password',exact:true}).click();
 await page.getByRole('heading',{name:'Password updated',exact:true}).waitFor();
 if((await second.request.get(base+'/api/workspace')).status()!==401)throw Error('Other session not revoked');
 if((await page.request.post(base+'/api/auth/login',{data:account})).status()!==401)throw Error('Old password works');
 if((await page.request.post(base+'/api/auth/login',{data:{...account,password:'updated-otp-password'}})).status()!==200)throw Error('New password failed');
 const unknown=await page.request.post(base+'/api/auth/request-otp',{data:{email:'missing@example.com'}});
 const unknownBody=await unknown.json();
 if(unknown.status()!==200||!unknownBody.challenge||unknownBody.code)throw Error('Unknown email response wrong');
 if((await page.request.post(base+'/api/auth/request-otp',{data:{email:account.email}})).status()!==429)throw Error('Cooldown missing');
 if(errors.length)throw Error(errors.join('\n'));
 console.log('PASS: same-page OTP recovery, wrong code, password mismatch, mobile layout, password change, session revocation, login, generic unknown email and cooldown');
}finally{if(browser)await browser.close();server.kill();await new Promise(r=>server.once('exit',r));await rm(temp,{recursive:true,force:true});}
