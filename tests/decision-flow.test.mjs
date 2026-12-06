import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import * as model from '../dist/model.mjs';
const source=(await readFile(new URL('../dist/app.js',import.meta.url),'utf8')).replace(/^import .*\r?\n/,'');
const learning=await readFile(new URL('../dist/learning-tools.js',import.meta.url),'utf8');
function harness(){
 const listeners={},nodes=new Map();
 const node=s=>{if(!nodes.has(s))nodes.set(s,{innerHTML:'',textContent:'',disabled:false,focus(){},scrollIntoView(){},classList:{toggle(){}},setAttribute(){}});return nodes.get(s);};
 const context=vm.createContext({...model,Intl,console,setTimeout,localStorage:{getItem:()=>null,setItem(){}},window:{scrollTo(){}},document:{body:{dataset:{}},querySelector:node,getElementById:node,querySelectorAll:()=>[],addEventListener:(type,fn)=>listeners[type]=fn}});
 vm.runInContext(learning,context);
 vm.runInContext(source+"\nglobalThis.api={set:s=>Object.assign(state,s),get:()=>state,tuitionPage,housingPage,quizPage,reflectPage,summaryPage,canContinue,render};",context);
 return {api:context.api,change:(name,value)=>listeners.change({target:{name,value}}),click:dataset=>listeners.click({target:{closest:()=>({dataset})}})};
}
test('Tuition presents inputs, not computed totals; selecting alone reveals no feedback',()=>{
 const {api,click}=harness();api.set({step:1});click({tuition:'friend'});
 let html=api.tuitionPage();assert.match(html,/Tuition/);assert.match(html,/7\.12/);assert.doesNotMatch(html,/142,400|AFTER YOUR DECISION|Compare all three results/);
 assert.equal(api.canContinue(),false);click({action:'decide-tuition'});assert.equal(api.get().tuitionReviewed,false);
 api.set({tuitionEstimate:'140000',learning:{tuition:{reason:'cost',confidence:5}}});click({action:'decide-tuition'});html=api.tuitionPage();assert.match(html,/142,400/);assert.match(html,/rejected or reversed/);assert.match(html,/refund/);assert.equal(api.canContinue(),false);
 api.set({verified:true});assert.equal(api.canContinue(),true);
 click({action:'revise-tuition'});assert.equal(api.canContinue(),false);assert.doesNotMatch(api.tuitionPage(),/142,400|AFTER YOUR DECISION/);
 assert.equal(api.get().firstTuitionDecision.estimate,140000);
});
test('Housing hides results until a calculated decision, then permits an intentional shortfall',()=>{
 const {api,click}=harness();api.set({step:2});click({housing:'studio'});
 assert.doesNotMatch(api.housingPage(),/\$250 short|\$900 left|monthly gap|money-bar|AFTER YOUR DECISION/);
 api.set({monthlyEstimate:'-250'});click({action:'decide-housing'});
 assert.match(api.housingPage(),/\$250/);assert.match(api.housingPage(),/AFTER YOUR DECISION/);assert.equal(api.canContinue(),true);
 click({housing:'shared'});assert.equal(api.get().housing,'studio');
 click({action:'revise-housing'});click({housing:'shared'});assert.equal(api.get().monthlyEstimate,'');assert.equal(api.canContinue(),false);
 assert.doesNotMatch(api.housingPage(),/\$900 left|money-bar|AFTER YOUR DECISION/);
});
test('Knowledge-check totals appear only after submitting both answers',()=>{
 const {api,click}=harness();api.set({step:4,q1:'b',q2:'rent'});assert.doesNotMatch(api.quizPage(),/7,280|7,260/);
 click({action:'check-quiz'});assert.match(api.quizPage(),/7,280/);assert.match(api.quizPage(),/7,260/);
});
test('Three feedback choices replace writing and allow completion for any valid opinion',()=>{
 const {api,change,click}=harness();api.set({step:5,tuition:'bank',housing:'shared'});
 assert.doesNotMatch(api.reflectPage(),/textarea|Your takeaway|data-rating/);
 assert.equal((api.reflectPage().match(/class="panel feedback-question"/g)||[]).length,3);
 assert.equal(api.canContinue(),false);
 change('feedback-understanding','Not yet');change('feedback-usefulness','Not helpful at all');
 assert.equal(api.canContinue(),false);
 change('feedback-difficulty','Very difficult');assert.equal(api.canContinue(),true);
 click({action:'next'});assert.equal(api.get().step,6);assert.equal(api.get().complete,true);
 const recap=api.summaryPage();assert.match(recap,/Not yet/);assert.match(recap,/Not helpful at all/);assert.match(recap,/Very difficult/);
 assert.doesNotMatch(recap,/NOTE TO FUTURE YOU|Clarity:/);
});