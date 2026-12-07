export const currency=globalThis.Currency||{code:'CNY',rate:7.2,round:n=>Math.round((n+Number.EPSILON)*100)/100,fromBase:n=>n,format:n=>'CNY '+Number(n).toLocaleString('en-US',{maximumFractionDigits:2}),rateText:n=>String(n)};
export const homeFund=currency.fromBase(146000);
export const homeFormat=n=>currency.format(n);
export const rateText=n=>currency.rateText(n);
export const quizRoutes=[{id:'a',rate:currency.rate,fee:currency.fromBase(80)},{id:'b',rate:currency.code==='USD'?1:Number((currency.rate*7.25/7.2).toFixed(6)),fee:currency.fromBase(10)}].map(q=>({...q,total:currency.round(1000*q.rate+q.fee)}));
export const quizAnswer=quizRoutes[0].total===quizRoutes[1].total?'same':quizRoutes[0].total<quizRoutes[1].total?'a':'b';
export const quizExplanation=()=>quizRoutes.map(q=>`Route ${q.id.toUpperCase()}: $1,000 × ${rateText(q.rate)} + ${homeFormat(q.fee)} = ${homeFormat(q.total)}.`).join(' ')+(quizAnswer==='same'?' Both cost the same.':` ${quizAnswer.toUpperCase()} saves ${homeFormat(Math.abs(quizRoutes[0].total-quizRoutes[1].total))}.`);
export const tuition=[
 {id:'bank',name:'International bank transfer',tag:'FAMILIAR ROUTE',rate:7.21,fee:350,days:3,verified:true,detail:'Pay the university’s verified bank account. Allow up to 3 business days for posting.'},
 {id:'partner',name:'University payment partner',tag:'SCHOOL-APPROVED',rate:7.18,fee:180,days:2,verified:true,detail:'Open the partner from your university portal. Payment reference and tracking are included.'},
 {id:'friend',name:'A friend offers to pay',tag:'VERIFY BEFORE PAYING',rate:7.12,fee:0,days:1,verified:false,detail:'Your friend offers to pay in USD while you reimburse them in your home currency. Authorization and payment source are not yet confirmed.'}
].map(t=>({...t,rate:currency.code==='USD'?1:Number((t.rate*currency.rate/7.2).toFixed(6)),fee:currency.fromBase(t.fee)}));
export const housing=[
 {id:'residence',name:'Student residence',area:'NEAR CAMPUS',rent:1800,deposit:900,setup:100,commute:10,description:'A furnished room, included utilities, and a short walk to class.'},
 {id:'shared',name:'Shared apartment',area:'QUEENS',rent:1250,deposit:1250,setup:200,commute:40,description:'Your own room with shared common spaces. Utilities are included in this scenario.'},
 {id:'studio',name:'Your own studio',area:'MANHATTAN',rent:2400,deposit:2400,setup:250,commute:20,description:'Privacy and a convenient location, with less room in your budget. Utilities included.'}
];
export const totalTuition=t=>currency.round(20000*t.rate+t.fee);
export const moveIn=h=>h.rent+h.deposit+h.setup;
export const arrivalLeft=h=>6000-moveIn(h);
export const monthlyLeft=h=>3000-h.rent-850;
export const fresh=()=>({version:1,step:0,priority:'',confidence:3,tuition:null,tuitionReviewed:false,tuitionEstimate:'',firstTuitionDecision:null,verified:false,tuitionCommitted:false,housing:null,housingReviewed:false,monthlyEstimate:'',firstHousingDecision:null,housingCommitted:false,cost:'',costChecked:false,q1:null,q2:null,quizChecked:false,firstScore:null,feedbackAnswers:{understanding:null,usefulness:null,difficulty:null},complete:false});
export function tuitionReady(s){return !!s.tuition && (s.tuition!=='friend'||s.verified);}
