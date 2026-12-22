import { chromium } from 'file:///C:/Users/Sourabh Singh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
const cwd='C:/Users/Sourabh Singh/Desktop/StudentPulseAi';
const temp=await mkdtemp(path.join(tmpdir(),'studentpulse-type-'));
const server=spawn(path.join(cwd,'.venv/Scripts/python.exe'),['-m','uvicorn','backend.main:app','--host','127.0.0.1','--port','8014'],{cwd,env:{...process.env,STUDENTPULSE_DB:path.join(temp,'test.db'),SMTP_HOST:'',PUBLIC_APP_URL:''},stdio:'ignore',windowsHide:true});
let browser;
try{
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:8014/api/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));


 const base='http://127.0.0.1:8014';
 await page.goto(base+'/');
 await page.request.post(base+'/api/auth/register',{data:{name:'AI Test Student',email:'live-test@example.com',password:'temporary-ai-test-password'}});
 await page.goto(base+'/dashboard');
 const nav=page.getByRole('navigation',{name:'Main navigation'});
 await nav.getByRole('button',{name:'Learning plan',exact:true}).click();
 const planReply=page.waitForResponse(r=>r.url().endsWith('/api/plans')&&r.request().method()==='POST',{timeout:65000});
 await page.getByRole('button',{name:'Generate learning plan',exact:true}).click();
 const planResponse=await planReply; const planBody=await planResponse.json();
 console.log('Plan response:',JSON.stringify({status:planResponse.status(),source:planBody.source,warning:planBody.warning,detail:planBody.detail}));
 if(!planBody.source?.startsWith('gemini:'))throw Error('Live plan failed: '+(planBody.warning||planBody.detail));
 await page.getByText('Gemini personalized',{exact:false}).first().waitFor({timeout:10000});
 let workspace=await (await page.request.get(base+'/api/workspace')).json();
 if(!workspace.plan.source.startsWith('gemini:')||!workspace.plan.tasks.length)throw Error('Live plan missing');
 if(workspace.plan.tasks.reduce((n,t)=>n+t.minutes,0)>360)throw Error('Budget exceeded');
 if(JSON.stringify(workspace).includes('GEMINI_API_KEY'))throw Error('Key leaked');
 await page.screenshot({path:path.join(cwd,'data/live-ai-plan-check.png'),fullPage:true});
 await nav.getByRole('button',{name:'Interview practice',exact:true}).click();
 const questionReply=page.waitForResponse(r=>r.url().includes('/api/interview-questions/python-developer')&&r.request().method()==='POST',{timeout:65000});
 await page.getByRole('button',{name:'Generate 8 questions',exact:true}).click();
 const questionResponse=await questionReply; const questions=await questionResponse.json();
 if(!questions[0].source.startsWith('gemini:')||questions.length!==8)throw Error('AI question set missing or wrong size');
 for(const answer of await page.locator('.interview-question-entry textarea').all()) await answer.fill('I would explain the main idea, validate the inputs, choose the appropriate Python structure, handle errors and test normal and boundary cases.');
 const feedbackReply=page.waitForResponse(r=>r.url().endsWith('/api/interview-assessments')&&r.request().method()==='POST',{timeout:65000});
 await page.getByRole('button',{name:'Submit all answers for review',exact:true}).click();
 const feedbackResponse=await feedbackReply; const feedbackBody=await feedbackResponse.json();
 console.log('Feedback response:',JSON.stringify({status:feedbackResponse.status(),source:feedbackBody.source,focus:feedbackBody.overall_focus}));
 if(!feedbackBody.source?.startsWith('gemini:')||feedbackBody.reviews.length!==8)throw Error('Live batch feedback unavailable');
 await page.getByText('Overall practice focus',{exact:true}).waitFor({timeout:10000});
 workspace=await (await page.request.get(base+'/api/workspace')).json();
 if(!workspace.interviews[0].feedback.source.startsWith('gemini:'))throw Error('AI feedback missing');
 await page.setViewportSize({width:390,height:950});
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Mobile overflow');
 await page.screenshot({path:path.join(cwd,'data/live-ai-feedback-check.png'),fullPage:true});
 if(errors.length)throw Error(errors.join('\n'));
 console.log('PASS: live Gemini learning plan, AI question generation, semantic feedback, persistence, weekly budget and mobile UI');
}finally{if(browser)await browser.close();server.kill();await new Promise(r=>server.once('exit',r));await rm(temp,{recursive:true,force:true});}
