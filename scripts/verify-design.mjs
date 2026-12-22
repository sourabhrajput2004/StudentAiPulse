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


 const base='http://127.0.0.1:8013';
 await page.goto(base+'/');
 await page.screenshot({path:path.join(cwd,'data/redesign-landing.png'),fullPage:true});
 if(await page.locator('img[src="/workspace-preview.png"]').count())throw Error('Old screenshot remains');
 await page.getByRole('link',{name:'Features',exact:true}).click();
 await page.getByRole('heading',{name:'Keep your preparation connected.',exact:true}).waitFor();
 if(!page.url().endsWith('/features'))throw Error('Features is not separate');
 if(await page.locator('.landing-hero').count())throw Error('Home content duplicated on features');
 await page.reload();
 await page.getByRole('heading',{name:'Keep your preparation connected.',exact:true}).waitFor();
 await page.screenshot({path:path.join(cwd,'data/separate-features-desktop.png'),fullPage:true});
 await page.getByRole('link',{name:'How it works',exact:true}).click();
 await page.getByRole('heading',{name:'Start with a goal. Build from there.',exact:true}).waitFor();
 if(!page.url().endsWith('/how-it-works'))throw Error('How it works is not separate');
 await page.screenshot({path:path.join(cwd,'data/separate-how-desktop.png'),fullPage:true});
 await page.goto(base+'/dashboard/profile');
 await page.getByRole('heading',{name:'Welcome back',exact:true}).waitFor();
 await page.goto(base+'/');
 await page.request.post(base+'/api/auth/register',{data:{name:'Design Student',email:'design@example.com',password:'temporary-design-password'}});
 await page.goto(base+'/dashboard');
 await page.getByRole('heading',{name:'Welcome back, Design.',exact:true}).waitFor();
 await page.screenshot({path:path.join(cwd,'data/redesign-desktop.png'),fullPage:true});

 const nav=page.getByRole('navigation',{name:'Main navigation'});
 await page.getByRole('button',{name:'Toggle navigation',exact:true}).click();
 if(!(await page.locator('.app-shell').getAttribute('class')).includes('navigation-collapsed'))throw Error('Desktop collapse failed');
 await nav.getByRole('button',{name:'My profile',exact:true}).click();
 await page.getByRole('heading',{name:'Your student profile',exact:true}).waitFor();
 if(!page.url().endsWith('/dashboard/profile'))throw Error('Page URL missing');
 await page.reload();
 await page.getByRole('heading',{name:'Your student profile',exact:true}).waitFor();
 await nav.getByRole('button',{name:'My projects',exact:true}).click();
 await page.goBack();
 await page.getByRole('heading',{name:'Your student profile',exact:true}).waitFor();
 await page.getByRole('button',{name:'Toggle navigation',exact:true}).click();
 await page.screenshot({path:path.join(cwd,'data/redesign-collapsed.png'),fullPage:true});
 const names=['Overview','My profile','Assessments','Skill analysis','My projects','Interview practice','Learning plan'];
 for(const width of [1440,1280,1024,768,390,375]){
  await page.setViewportSize({width,height:950});
  for(const name of names){
   if(width<=1000)await page.getByRole('button',{name:'Toggle navigation',exact:true}).click();
   await nav.getByRole('button',{name,exact:true}).click();
   if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error(name+' overflows at '+width);
   if(width===1440&&name==='My profile')await page.screenshot({path:path.join(cwd,'data/redesign-profile.png'),fullPage:true});
  }
  if(width===390){
   await page.getByRole('button',{name:'Toggle navigation',exact:true}).click();
   await nav.getByRole('button',{name:'Overview',exact:true}).click();
   await page.screenshot({path:path.join(cwd,'data/redesign-mobile.png'),fullPage:true});
   await page.getByRole('button',{name:'Toggle navigation',exact:true}).click();
   await page.screenshot({path:path.join(cwd,'data/redesign-mobile-menu.png'),fullPage:true});
   await page.keyboard.press('Escape');
   if(await page.locator('.sidebar.open').count())throw Error('Escape did not close drawer');
  }
 }
 await page.locator('header.topbar').getByRole('button',{name:'Log out',exact:true}).click();
 await page.getByRole('button',{name:'Get started',exact:true}).first().waitFor();
 await page.screenshot({path:path.join(cwd,'data/redesign-public-mobile.png'),fullPage:true});
 await page.getByRole('link',{name:'Features',exact:true}).click();
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Features mobile overflow');
 await page.screenshot({path:path.join(cwd,'data/separate-features-mobile.png'),fullPage:true});
 await page.getByRole('link',{name:'How it works',exact:true}).click();
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('How mobile overflow');
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Public mobile overflow');
 await page.getByRole('button',{name:'Log in',exact:true}).first().click();
 await page.getByRole('heading',{name:'Welcome back',exact:true}).waitFor();
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Auth mobile overflow');
 if(errors.length)throw Error(errors.join('\n'));
 console.log('PASS: seven separate pages, URL persistence, browser back, desktop collapse, mobile drawer/Escape, logout and no overflow at six viewport sizes');
}finally{if(browser)await browser.close();server.kill();await new Promise(r=>server.once('exit',r));await rm(temp,{recursive:true,force:true});}

