import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const script=await readFile(new URL('../dist/currency.js',import.meta.url),'utf8');
const model=await readFile(new URL('../dist/model.mjs',import.meta.url),'utf8');
function context(setting){const c=vm.createContext({Intl,console,document:{addEventListener(){}},localStorage:{getItem(){return JSON.stringify(setting)}},window:{}});vm.runInContext(script,c);c.Currency=c.window.Currency;vm.runInContext(model.replaceAll('export const ','var ').replace('export function ','function '),c);return c;}
test('All configured currencies use the same displayed quotes for totals and quiz comparisons',()=>{
 for(const setting of [{code:'EUR',rate:0.9},{code:'JPY',rate:150},{code:'KWD',rate:0.3},{code:'VND',rate:25000},{code:'CHF',rate:0.876543},{code:'USD',rate:1}]){
  const c=context(setting);for(const t of c.tuition){assert.equal(c.totalTuition(t),c.currency.round(20000*t.rate+t.fee));assert.equal(c.currency.format(c.totalTuition(t)).startsWith(setting.code),true);}
  if(setting.code==='USD')assert(c.tuition.every(t=>t.rate===1));
  const [a,b]=c.quizRoutes;assert.equal(c.quizAnswer,a.total===b.total?'same':a.total<b.total?'a':'b');
 }
});
test('Changing currency invalidates only exchange-dependent work and prevents a stale recap shortcut',()=>{
 const c=context({code:'EUR',rate:0.9});const first={step:6,recapReview:true,tuitionEstimate:'144550',tuitionReviewed:true,housing:'shared',q1:'b',q2:'rent',learning:{attempts:[{key:'tuition'},{key:'quiz'}]}};
 c.Currency.reconcile(1,first);assert.equal(first.step,1);assert.equal(first.recapReview,false);assert.equal(first.tuitionEstimate,'');assert.equal(first.housing,'shared');assert.equal(first.q2,'rent');assert.equal(first.learning.attempts.length,1);
 const second={ratePractice:{monthly:{value:'2',checked:true},send:{value:'3635',checked:true},receive:{value:'500',checked:true}}};c.Currency.reconcile(2,second);assert.equal(second.ratePractice.monthly.value,'2');assert.equal(second.ratePractice.send,undefined);assert.equal(second.ratePractice.receive,undefined);
});
