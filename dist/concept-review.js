(function(){
  'use strict';
  const steps={1:[0,1,3,2],2:[3,1,3,2],3:[1,1,3,2],4:[1,2,2,3,3,3]};
  function decorate(ch,state,render){
    if(state.step===6){
      document.querySelectorAll('.concept-summary .concept-card').forEach((card,i)=>{
        const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent='Review this concept';
        button.style.marginTop='10px';button.style.fontSize='14px';
        button.addEventListener('click',e=>{e.stopPropagation();state.recapReview=true;state.step=steps[ch][i]??1;render();});card.appendChild(button);
      });
    }else if(state.recapReview){
      const bar=document.createElement('div');bar.className='actions';bar.style.position='static';bar.style.marginBottom='16px';
      const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent='← Back to recap';
      button.addEventListener('click',e=>{e.stopPropagation();state.recapReview=false;state.step=6;render();});
      const note=document.createElement('span');note.className='micro';note.textContent='Review mode · your saved answers are kept.';
      bar.append(button,note);document.querySelector('main').prepend(bar);
    }
  }
  window.ConceptReview={decorate};
})();
