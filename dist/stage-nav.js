(function(){
  'use strict';
  const chapters=[
    {title:'01 · Before NYC',file:'index.html',stages:['Start & readiness check','Tuition payment','Choose a home','Calculate move-in costs','Knowledge check','Feedback & next steps','Recap & concepts']},
    {title:'02 · Banking & cards',file:'chapter2.html',stages:['Arrival','Choose an account','Choose a card','APR & statement payment','Knowledge check','Feedback & next steps','Recap & concepts']},
    {title:'03 · Payments & budgeting',file:'chapter3.html',stages:['Start your budget','Core costs','Cash-flow calendar','Weekly spending plan','Knowledge check','Feedback & next steps','Recap & concepts']},
    {title:'04 · Financial challenges',file:'chapter4.html',stages:['Start','Unexpected expense','Prioritize bills','Check a suspicious message','Knowledge check','Feedback & next steps','Recap & concepts']}
  ];
  let current,dialog,toolbar,processed=false;
  function reason(ch,step,s){
    if(ch!==1&&step>=5&&!s.checked)return 'Submit the knowledge check first.';
    if(ch===1){
      if(step>=2&&(!s.tuitionReviewed||!s.tuition||(s.tuition==='friend'&&!s.verified)))return 'Confirm your tuition choice first.';
      if(step>=3&&(!s.housingReviewed||!s.housing))return 'Choose and confirm a home first.';
      if(step>=5&&!s.quizChecked)return 'Submit the knowledge check first.';
    }
    if(step===6){
      if(!(ch===1?s.quizChecked:s.checked))return 'Submit the knowledge check first.';
      if(!['understanding','usefulness','difficulty'].every(k=>s.feedbackAnswers?.[k]))return 'Finish the three feedback questions first.';
      if(ch===2&&!s.reflection||ch>=3&&!s.habit)return 'Choose a next step first.';
    }
    return '';
  }
  function stateFor(ch){if(ch===current.ch)return current.state;let s={};try{s=JSON.parse(localStorage.getItem('survive-nyc-ch'+ch+'-v1'))||{}}catch{}window.Currency?.reconcile(ch,s);return s;}
  function focusQuestion(id){if(!id)return;requestAnimationFrame(()=>{const target=document.getElementById(id);if(target){target.scrollIntoView({block:'center',behavior:'smooth'});target.focus({preventScroll:true});}});}
  function go(ch,step,focus=''){
    const blocked=reason(ch,step,stateFor(ch));if(blocked){document.getElementById('stage-nav-status').textContent=blocked;return;}
    dialog.close();
    if(ch!==current.ch){location.href=chapters[ch-1].file+'?stage='+step+(focus?'&focus='+encodeURIComponent(focus):'');return;}
    current.state.recapReview=false;current.state.step=step;current.render();focusQuestion(focus);
  }
  function open(){
    const content=dialog.querySelector('.stage-directory');content.replaceChildren();
    chapters.forEach((chapter,i)=>{
      const ch=i+1,s=stateFor(ch),details=document.createElement('details');details.open=ch===current.ch;
      const summary=document.createElement('summary');summary.textContent=chapter.title;details.appendChild(summary);
      chapter.stages.forEach((label,step)=>{
        const row=document.createElement('div');row.className='stage-entry';const button=document.createElement('button');button.type='button';button.textContent=(step+1)+'. '+label;
        const blocked=reason(ch,step,s);button.disabled=!!blocked;if(ch===current.ch&&step===current.state.step)button.setAttribute('aria-current','step');
        button.addEventListener('click',()=>go(ch,step));row.appendChild(button);
        if(blocked){const note=document.createElement('small');note.textContent=blocked;row.appendChild(note)}
        if(ch===2&&step===3){const group=document.createElement('div');group.className='stage-subquestions';[['monthly','APR → monthly rate'],['interest','Estimate interest'],['send','Home currency → pay a USD bill'],['receive','Convert home currency to USD']].forEach(([id,text])=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',()=>go(ch,step,'rate-'+id));group.appendChild(b)});row.appendChild(group)}
        if(step===4){const group=document.createElement('div');group.className='stage-subquestions';[1,2].forEach(n=>{const b=document.createElement('button');b.type='button';b.disabled=!!blocked;b.textContent='Question '+n;b.addEventListener('click',()=>go(ch,step,'stage-question-'+n));group.appendChild(b)});row.appendChild(group)}
        details.appendChild(row);
      });content.appendChild(details);
    });
    document.getElementById('stage-nav-status').textContent='';dialog.showModal();
  }
  function mount(){
    const style=document.createElement('style');style.textContent='.stage-toolbar{max-width:1036px;margin:8px auto;padding:0 18px;display:flex;align-items:center;gap:14px;color:#173e60;font:13px "DM Sans",Arial,sans-serif}.stage-toolbar button{padding:8px 14px;border:1px solid #5688ae;border-radius:8px;background:#f1f7fc;color:#173e60;font:700 14px "DM Sans",Arial;cursor:pointer}.stage-dialog{width:min(650px,94vw);max-height:85vh;box-sizing:border-box;overflow:auto;border:2px solid #5688ae;border-radius:12px;padding:22px;background:#f1f7fc;color:#173e60;font:15px/1.45 "DM Sans",Arial}.stage-dialog::backdrop{background:#173e6080}.stage-dialog h2{margin:0}.stage-dialog>p{margin:8px 0 16px}.stage-directory details{border-top:1px solid #bfd2e1;padding:12px 0}.stage-directory summary{font-weight:700;cursor:pointer}.stage-entry{margin:8px 0}.stage-entry>button{width:100%;text-align:left;padding:10px;border:1px solid #bfd2e1;background:white;color:#173e60;border-radius:6px;font:inherit;cursor:pointer}.stage-entry>button[aria-current]{background:#dceaf6;border:2px solid #346b9b;font-weight:700}.stage-entry button:disabled{opacity:.55;cursor:not-allowed}.stage-entry small{display:block;font-size:12px;margin:3px 10px;color:#50677c}.stage-subquestions{display:flex;flex-wrap:wrap;gap:6px;margin:7px 12px}.stage-subquestions button{font:13px "DM Sans",Arial;padding:6px 9px;background:#edf5fc;border:1px solid #bfd2e1;color:#173e60;border-radius:5px;cursor:pointer}.stage-dialog button:focus-visible,.stage-directory summary:focus-visible{outline:3px solid #c89835;outline-offset:2px}.stage-close{margin-top:12px;padding:9px 18px;background:#214d73;color:white;border:0;border-radius:7px;font:inherit;cursor:pointer}';document.head.appendChild(style);
    toolbar=document.createElement('nav');toolbar.className='stage-toolbar';toolbar.setAttribute('aria-label','Stage navigation');toolbar.innerHTML='<button type="button" aria-haspopup="dialog">☰ Stages & questions</button><span></span>';toolbar.querySelector('button').addEventListener('click',open);document.querySelector('header').after(toolbar);
    dialog=document.createElement('dialog');dialog.className='stage-dialog';dialog.setAttribute('aria-labelledby','stage-directory-title');dialog.innerHTML='<h2 id="stage-directory-title">Stages & questions</h2><p>Jump to a topic or question. Your answers stay saved. Recaps unlock after the required checks.</p><div class="stage-directory"></div><p id="stage-nav-status" role="status"></p><button type="button" class="stage-close">Close directory</button>';dialog.querySelector('.stage-close').addEventListener('click',()=>dialog.close());document.body.appendChild(dialog);
  }
  function bind(ch,state,render){
    current={ch,state,render};if(!toolbar)mount();toolbar.querySelector('span').textContent=chapters[ch-1].title+' / '+chapters[ch-1].stages[state.step];
    if(state.step===4){const fields=document.querySelectorAll('main .quiz-grid > section,main .quiz-grid > article,main .quiz-grid > div');fields.forEach((el,i)=>{if(i<2){el.id='stage-question-'+(i+1);el.tabIndex=-1;}});}
    if(!processed){processed=true;const params=new URLSearchParams(location.search),value=params.get('stage');if(value!==null){const step=Number(value),focus=params.get('focus');params.delete('stage');params.delete('focus');history.replaceState(null,'',location.pathname+(params.size?'?'+params.toString():'')+location.hash);if(Number.isInteger(step)&&step>=0&&step<=6&&!reason(ch,step,state)){state.recapReview=false;state.step=step;render();focusQuestion(focus);}}}
  }
  window.StageNav={bind};
})();
