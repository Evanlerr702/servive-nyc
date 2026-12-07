(function(){
  'use strict';
  const key='survive-nyc-currency-v1';
  const samples={USD:1,EUR:0.9,GBP:0.8,CNY:7.2,INR:80,JPY:150,KRW:1300,CAD:1.4,AUD:1.5,BRL:5,MXN:20,NGN:1500,TRY:35,VND:25000,IDR:15000,PKR:280,BDT:120,CHF:0.9,HKD:8,TWD:32,SGD:1.3,AED:3.7,SAR:3.8,KWD:0.3};
  const valid=s=>s&&/^[A-Z]{3}$/.test(s.code)&&Number.isFinite(s.rate)&&s.rate>=0.0001&&s.rate<=1000000&&(s.code!=='USD'||s.rate===1);
  let configured=false,setting={code:'CNY',rate:7.2};
  try{const s=JSON.parse(localStorage.getItem(key));if(valid(s)){setting=s;configured=true;}}catch{}
  const round=n=>Math.round((n+Number.EPSILON)*100)/100;
  const format=n=>setting.code+' '+Number(n).toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2});
  const rateText=n=>Number(n).toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:6});
  const signature=()=>setting.code+':'+setting.rate;
  function reconcile(ch,s){
    const previous=s.currencySignature||'CNY:7.2';
    if(previous!==signature()){
      if(ch===1){s.recapReview=false;s.tuitionEstimate='';s.tuitionReviewed=false;s.tuitionCommitted=false;s.firstTuitionDecision=null;s.verified=false;s.q1=null;s.quizChecked=false;s.firstScore=null;s.complete=false;if(s.step>0)s.step=1;if(s.learning?.attempts)s.learning.attempts=s.learning.attempts.filter(a=>a.key!=='tuition');}
      if(ch===2&&s.ratePractice){delete s.ratePractice.send;delete s.ratePractice.receive;}
    }
    s.currencySignature=signature();
  }
  window.Currency={get code(){return setting.code},get rate(){return setting.rate},get configured(){return configured},round,format,rateText,fromBase:n=>round(n*setting.rate/7.2),signature,reconcile};
  function mount(){
    const style=document.createElement('style');style.textContent='.currency-settings{font:600 12px "DM Sans",Arial,sans-serif!important;padding:7px 10px!important;background:#eef6fc!important;color:#173e60!important;border:1px solid #8db0cb!important;border-radius:8px!important}.currency-dialog{width:min(520px,92vw);max-height:90vh;overflow:auto;box-sizing:border-box;border:2px solid #5688ae;border-radius:14px;padding:26px;background:#f1f7fc;color:#173e60;font:16px/1.5 "DM Sans",Arial,sans-serif}.currency-dialog::backdrop{background:#173e6080}.currency-dialog label{display:block;margin:14px 0 5px;font-weight:700}.currency-dialog select,.currency-dialog input{width:100%;box-sizing:border-box;padding:10px;font:inherit;border:1px solid #8db0cb;border-radius:7px}.currency-dialog h2{margin:0 0 8px}.currency-dialog p{margin:8px 0}.currency-dialog button{margin:8px 8px 0 0;padding:10px 14px;font:600 15px "DM Sans",Arial;border-radius:8px}.currency-error{color:#a23f32}.currency-settings-row{display:flex;justify-content:flex-end;margin:8px 18px}.currency-dialog small{display:block;color:#50677c}';document.head.appendChild(style);
    const dialog=document.createElement('dialog');dialog.className='currency-dialog';dialog.setAttribute('aria-labelledby','currency-title');
    dialog.innerHTML='<h2 id="currency-title">Set your home currency</h2><p>Use your own currency when practicing transfers to and from US dollars.</p><label for="home-currency">Home currency</label><select id="home-currency"><option value="">Choose your currency</option></select><label for="home-rate">Home currency units for 1 USD</label><input id="home-rate" type="number" min="0.0001" max="1000000" step="any" inputmode="decimal"><small id="currency-example"></small><p><b>Practice rates, not live quotes.</b> Use the example rate or enter your own. New York bills stay in USD. Tuition funds, transfer fees and exchange exercises use this setting across all four chapters.</p><small>Changing this later clears only exchange-dependent answers: Chapter 1 reopens tuition; Chapter 2 keeps APR answers but clears its two currency exercises. Other answers stay saved. Provider quotes can differ from this base rate.</small><p class="currency-error" id="currency-error" role="alert"></p><button id="save-currency" type="button">Save &amp; continue</button><button id="cancel-currency" type="button">Cancel</button>';
    document.body.appendChild(dialog);
    const select=dialog.querySelector('select'),input=dialog.querySelector('input'),error=dialog.querySelector('#currency-error'),example=dialog.querySelector('#currency-example');
    let codes=Object.keys(samples);try{codes=Intl.supportedValuesOf('currency')}catch{}
    let names;try{names=new Intl.DisplayNames(['en'],{type:'currency'})}catch{}
    for(const code of codes){const option=document.createElement('option');option.value=code;option.textContent=code+' · '+(names?.of(code)||code);select.appendChild(option)}
    const update=()=>{example.textContent=select.value&&input.value?'1 USD = '+input.value+' '+select.value+' · USD → home: multiply; home → USD: divide.':'';};
    select.addEventListener('change',()=>{input.value=samples[select.value]??1;input.readOnly=select.value==='USD';error.textContent='';update()});input.addEventListener('input',update);
    const open=()=>{select.value=configured?setting.code:'';input.value=configured?setting.rate:'';input.readOnly=select.value==='USD';dialog.querySelector('#cancel-currency').hidden=!configured;error.textContent='';update();dialog.showModal()};
    const row=document.createElement('div');row.className='currency-settings-row';const button=document.createElement('button');button.className='currency-settings';button.type='button';button.textContent=configured?'Currency: '+setting.code+' · 1 USD = '+rateText(setting.rate)+' '+setting.code:'Set home currency & rate';button.addEventListener('click',open);row.appendChild(button);document.querySelector('header')?.after(row);
    dialog.querySelector('#cancel-currency').addEventListener('click',()=>dialog.close());dialog.addEventListener('cancel',e=>{if(!configured)e.preventDefault()});
    dialog.querySelector('#save-currency').addEventListener('click',()=>{const next={code:select.value,rate:Number(Number(input.value).toFixed(6))};if(!input.value||!valid(next)){error.textContent='Choose a currency and enter a positive rate between 0.0001 and 1,000,000. USD must equal 1.';return;}try{localStorage.setItem(key,JSON.stringify(next));location.reload()}catch{error.textContent='Your browser could not save this setting. Allow site storage, then try again.'}});
    window.addEventListener('storage',e=>{if(e.key===key)location.reload()});
    if(!configured)open();
  }
  document.addEventListener('DOMContentLoaded',mount);
})();
