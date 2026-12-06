import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import * as model from '../dist/model.mjs';
const shared=await readFile(new URL('../dist/learning-tools.js',import.meta.url),'utf8');
async function harness(ch,saved=null){
 const handlers={},nodes=new Map(),store=new Map(),popups=[];
 if(saved)store.set(`survive-nyc-ch${ch}-v1`,JSON.stringify(saved));
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',disabled:false,src:'',getAttribute(){return this.src},focus(){},addEventListener(){},remove(){this.removed=true},showModal(){},close(){}});return nodes.get(id)};
 const document={body:{dataset:{}},querySelector:node,getElementById:node,addEventListener:(type,fn,capture)=>{handlers[type]||=[];capture?handlers[type].unshift(fn):handlers[type].push(fn)}};
 const context=vm.createContext({...model,Intl,console,setTimeout,document,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},window:{scrollY:150,scrollTo(){},location:{},showAnswerFeedback:items=>popups.push(items)}});
 vm.runInContext(shared,context);
 let source=await readFile(new URL(ch===1?'../dist/app.js':`../dist/chapter${ch}.html`,import.meta.url),'utf8');
 if(ch===1){source=source.replace(/^import .*\r?\n/,'');source+='\nglobalThis.api={get:()=>state,intro,tuitionPage,summaryPage,canContinue,render};';}
 else{source=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');source=source.replace(/\}\)\(\);\s*$/,'globalThis.api={get:()=>s,views,finish,render,quizReady,amountCorrect};})();');}
 vm.runInContext(source,context);
 function dispatch(type,target){let stopped=false;const e={target,stopImmediatePropagation(){stopped=true}};for(const fn of handlers[type]||[]){fn(e);if(stopped)break;}}
 return {api:context.api,lt:context.window.LearningTools,node,popups,saved:()=>JSON.parse(store.get(`survive-nyc-ch${ch}-v1`)),change:t=>dispatch('change',t),click:dataset=>dispatch('click',{closest:selector=>selector==='[data-learn-action]'&&!dataset.learnAction?null:{dataset}}),input:t=>dispatch('input',t)};
}
test('Readiness requires three responses, accepts uncertainty, and persists before start',async()=>{
 const h=await harness(1);h.api.get().priority='Keeping costs low';assert.equal(h.api.canContinue(),false);assert.doesNotMatch(h.api.intro(),/Your starting point/);
 for(const key of ['transfer','credit','timing'])h.change({dataset:{learn:'precheck',key},type:'radio',value:'2'});
 assert.equal(h.lt.precheckReady(h.api.get()),true);h.click({learnAction:'readiness'});assert.equal(h.api.canContinue(),true);assert.match(h.api.intro(),/Your starting point/);
 const restored=await harness(1,h.saved());assert.equal(restored.api.canContinue(),true);
 h.change({dataset:{learn:'precheck',key:'transfer'},type:'radio',value:'1'});assert.equal(h.api.canContinue(),false);
});
test('Tuition needs a reason and confidence before revealing results; attempts retain calibration',async()=>{
 const h=await harness(1),s=h.api.get();Object.assign(s,{step:1,tuition:'bank',tuitionEstimate:'1'});h.click({action:'decide-tuition'});assert.equal(s.tuitionReviewed,false);
 h.change({dataset:{learn:'reason',key:'tuition'},value:'cost'});h.change({dataset:{learn:'confidence',key:'tuition'},value:'5'});
 assert.doesNotMatch(h.api.tuitionPage(),/See the math · Tuition total|felt confident/);h.click({action:'decide-tuition'});assert.match(h.api.tuitionPage(),/felt confident, but the calculation did not match/);assert.match(h.api.tuitionPage(),/<details class="math-drawer">/);
 h.click({action:'revise-tuition'});s.tuitionEstimate='144550';h.click({action:'decide-tuition'});assert.equal(s.learning.attempts.length,2);assert.equal(s.learning.attempts[0].correct,false);assert.equal(s.learning.attempts[1].correct,true);
 const restored=await harness(1,h.saved());assert.equal(restored.api.get().learning.attempts.length,2);
});
test('Card choice has an explicit confirmation and a reason-based check, not a right/wrong score',async()=>{
 const h=await harness(2,{step:2}),s=h.api.get();h.change({name:'card',value:'debit'});assert.equal(s.cardReviewed,false);assert.doesNotMatch(h.api.views[2](),/Your reasoning check/);
 h.click({a:'next'});assert.equal(s.step,2);h.change({dataset:{learn:'reason',key:'card'},value:'history'});h.change({dataset:{learn:'confidence',key:'card'},value:'4'});h.click({learnAction:'card-confirm'});assert.equal(s.cardReviewed,true);assert.match(h.api.views[2](),/does not create a credit-card repayment history/);assert.equal(h.popups.length,0);
 h.change({name:'card',value:'credit'});assert.equal(s.cardReviewed,false);h.click({learnAction:'card-confirm'});assert.equal(s.learning.attempts.length,2);h.click({a:'next'});assert.equal(s.step,3);
});
test('Worked examples stay hidden until a decision has been made',async()=>{
 for(const [ch,step,name,value] of [[2,3,'pay','minimum'],[3,1,'essentials','set'],[3,3,'weekly','track'],[4,1,'plan','adjust'],[4,2,'priority','contact']]){
  const h=await harness(ch,{step});assert.doesNotMatch(h.api.views[step](),/class="math-drawer"/);h.change({name,value});assert.match(h.api.views[step](),/<details class="math-drawer">/);assert.doesNotMatch(h.api.views[step](),/<details class="math-drawer" open/);
 }
});
test('Debrief changes the reality check, persists, exports, and never adds free text',async()=>{
 for(const ch of [1,2,3,4]){
  const h=await harness(ch),s=h.api.get();h.change({dataset:{learn:'debrief',key:'focus'},type:'radio',value:ch===2?'bank':'reserve'});h.change({dataset:{learn:'debrief',key:'strategy'},type:'radio',value:'reserve'});h.change({dataset:{learn:'action'},type:'checkbox',checked:true});
  const html=h.lt.debrief(ch,s);assert.doesNotMatch(html,/textarea/);assert.match(html,ch===2?/fee-free/:/Protect money for surprises/);assert.equal(h.lt.exportData(ch,s).debrief.strategy,'reserve');assert.equal(h.saved().learning.debrief.action,ch===2?'bank':'reserve');
 }
});
test('Concept map changes detail through accessible buttons and avoids guaranteed credit outcomes',async()=>{
 const h=await harness(4,{step:6});h.click({learnAction:'map',key:'history'});const html=h.lt.conceptMap(h.api.get());assert.match(html,/data-key="history" aria-pressed="true"/);assert.match(html,/improvement is not guaranteed/);assert.match(html,/does not automatically remove a housing deposit/);
});
test('Numeric quizzes still accept decimals, reject blanks, and reset stale results',async()=>{
 for(const ch of [2,3,4]){const h=await harness(ch,{step:4,calculationVersion:1}),s=h.api.get(),q=ch===2?'q2':'q1';s[ch===2?'q1':'q2']={2:'checking',3:'calendar',4:'verify'}[ch];s[q]='';assert.equal(h.api.quizReady(),false);h.input({id:'calculation-answer',value:({2:280,3:693,4:433}[ch])+'.00'});assert.equal(h.api.amountCorrect(),true);h.click({a:'check'});assert.equal(s.checked,true);h.input({id:'calculation-answer',value:'1'});assert.equal(s.checked,false);assert.equal(h.api.amountCorrect(),false);}
});
test('Chapters 3 and 4 require confirmation, retain first confidence, and invalidate changed choices',async()=>{
 for(const config of [{ch:3,key:'dates',step:2,bad:'wait',good:'calendar',reason:'total',warning:/felt confident, but this plan leaves/},{ch:4,key:'verify',step:3,bad:'pay',good:'official',reason:'urgent',warning:/felt confident, but replying or paying/}]){
  const {ch,key,step,bad,good,reason,warning}=config,h=await harness(ch,{step,calculationVersion:1}),s=h.api.get();
  h.change({name:key,value:bad});assert.equal(s[key+'Reviewed'],false);assert.doesNotMatch(h.api.views[step](),/Your reasoning check|class="feedback /);
  h.click({a:'next'});assert.equal(s.step,step);h.click({learnAction:'decision-confirm',key});assert.equal(s[key+'Reviewed'],false);
  h.change({dataset:{learn:'reason',key},value:reason});h.change({dataset:{learn:'confidence',key},value:'5'});
  assert.doesNotMatch(h.api.views[step](),warning);h.click({learnAction:'decision-confirm',key});assert.equal(s[key+'Reviewed'],true);assert.match(h.api.views[step](),warning);assert.equal(s.learning.attempts.length,1);
  h.click({learnAction:'decision-confirm',key});assert.equal(s.learning.attempts.length,1);
  const restored=await harness(ch,h.saved());assert.equal(restored.api.get()[key+'Reviewed'],true);assert.match(restored.api.views[step](),warning);
  h.change({name:key,value:good});assert.equal(s[key+'Reviewed'],false);assert.doesNotMatch(h.api.views[step](),/Your reasoning check/);h.click({a:'next'});assert.equal(s.step,step);
  h.change({dataset:{learn:'confidence',key},value:'2'});h.click({learnAction:'decision-confirm',key});assert.equal(s.learning.attempts.length,2);assert.equal(s.learning.attempts[0].confidence,5);assert.equal(s.learning.attempts[1].confidence,2);assert.match(h.api.views[step](),/felt unsure|feeling unsure/);
  assert.equal(h.lt.exportData(ch,s).attempts.length,2);h.click({a:'next'});assert.equal(s.step,step+1);
 }
});
test('Roadmap closes the current journey and distinguishes proposed modules from available chapters',async()=>{
 const h=await harness(4,{step:6,calculationVersion:1});const html=h.api.finish();assert.match(html,/FOUR-CHAPTER JOURNEY COMPLETE/);assert.match(html,/Future Iteration Roadmap/);assert.match(html,/Tax Filing for International Students/);assert.match(html,/Internships &amp; W-2 \/ 1042-S Forms/);assert.match(html,/not available yet/);assert.match(html,/Development plan/);assert.doesNotMatch(html,/More chapters coming soon/);
});
test('Chapter 2 stylesheet has no orphaned Google Fonts fragment',async()=>{
 const html=await readFile(new URL('../dist/chapter2.html',import.meta.url),'utf8');assert.doesNotMatch(html,/^700;800&family=/m);assert.match(html,/typography\.css/);
});
test('Reflection options give contextual advice without marking a preferred answer',async()=>{
 for(const [ch,values] of [[2,['fees','terms','budget']],[3,['calendar','weekly','reserve']],[4,['reserve','contacts','pause']]]){
  const h=await harness(ch,{step:5,calculationVersion:1});for(const value of values){h.change({name:ch===2?'reflection':'habit',value});const html=h.api.views[5]();assert.match(html,/When to use it:/);assert.match(html,/options are not ranked/);assert.doesNotMatch(h.lt.habitFeedback(ch,value),/Correct|Incorrect|well done/);}
 }
});
test('Weekly reflection distinguishes new transactions from unchanged bills',async()=>{
 const h=await harness(3);assert.match(h.lt.habitFeedback(3,'weekly'),/new transactions/);assert.match(h.lt.habitFeedback(3,'weekly'),/does not mean looking up the same rent/);assert.match(h.lt.habitFeedback(3,'calendar'),/Record regular dates once/);
});
test('First chapter next-step choice is optional, saved and exported',async()=>{
 const h=await harness(1);assert.match(h.lt.firstChapterHabit(h.api.get()),/Optional/);h.change({dataset:{learn:'nextstep'},type:'radio',value:'transfer'});assert.match(h.lt.firstChapterHabit(h.api.get()),/When to use it:/);assert.equal(h.saved().learning.nextStep,'transfer');assert.equal(h.lt.exportData(1,h.api.get()).nextStep,'transfer');const restored=await harness(1,h.saved());assert.equal(restored.api.get().learning.nextStep,'transfer');
});
test('Housing explains monthly versus arrival funds without giving the selected result',async()=>{
 const source=await readFile(new URL('../dist/app.js',import.meta.url),'utf8');assert.match(source,/Why rate confidence\?/);assert.match(source,/\$3,000 · each month/);assert.match(source,/\$6,000 · starting arrival fund/);assert.match(source,/Do not add the two budgets together/);
});