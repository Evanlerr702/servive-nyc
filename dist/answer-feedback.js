(() => {
const style=document.createElement('style');
style.textContent=`
dialog.answer-popup{width:min(560px,calc(100vw - 28px));max-height:85vh;overflow:auto;border:2px solid #89a6bd;border-radius:18px;padding:26px;background:#f8fcff;color:#17314b;box-shadow:0 18px 70px #102c5066}
dialog.answer-popup::backdrop{background:#102a47a6;backdrop-filter:blur(3px)}
.answer-popup h2{font:800 27px/1.2 Arial,sans-serif;margin:0 0 18px}
.answer-popup .answer-item{padding:15px;margin:12px 0;border-radius:10px;border:2px solid}
.answer-popup .answer-correct{background:#e8f7ee;border-color:#278348;color:#145c32}
.answer-popup .answer-incorrect{background:#fff0f0;border-color:#c63d42;color:#91282d}
.answer-popup .answer-label{display:flex;align-items:center;gap:12px;font-size:21px;font-weight:800}
.answer-popup .answer-icon{font-size:32px;line-height:1}
.answer-popup .answer-explanation{font:500 17px/1.55 Arial,sans-serif;margin:12px 0 0;color:#17314b}
.answer-popup .answer-close{display:block;margin:20px 0 0 auto;padding:12px 22px;border:0;border-radius:8px;background:#214d73;color:white;font-size:17px;font-weight:700;cursor:pointer}
`;document.head.append(style);
window.showAnswerFeedback=(items)=>{
document.querySelector('.answer-popup')?.remove();
const previous=document.activeElement;
const dialog=document.createElement('dialog');dialog.className='answer-popup';dialog.setAttribute('aria-labelledby','answer-popup-title');
const title=document.createElement('h2');title.id='answer-popup-title';title.textContent=items.every(x=>x.correct)?'Correct — well done!':'Check your answer';dialog.append(title);
for(const item of items){const card=document.createElement('section');card.className='answer-item '+(item.correct?'answer-correct':'answer-incorrect');
const label=document.createElement('div');label.className='answer-label';
const icon=document.createElement('span');icon.className='answer-icon';icon.setAttribute('aria-hidden','true');icon.textContent=item.correct?'✓':'✕';
const text=document.createElement('span');text.textContent=item.title+' · '+(item.correct?'Correct':'Incorrect');label.append(icon,text);
const explanation=document.createElement('p');explanation.className='answer-explanation';explanation.textContent=item.explanation;card.append(label,explanation);dialog.append(card);}
const close=document.createElement('button');close.type='button';close.className='answer-close';close.textContent='Got it';close.onclick=()=>dialog.close();dialog.append(close);
dialog.addEventListener('close',()=>{dialog.remove();if(previous?.isConnected)previous.focus({preventScroll:true});else document.querySelector('main')?.focus({preventScroll:true});});
document.body.append(dialog);dialog.showModal();close.focus();
};
})();