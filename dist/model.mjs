export const tuition=[
 {id:'bank',name:'International bank transfer',tag:'FAMILIAR ROUTE',rate:7.21,fee:350,days:3,verified:true,detail:'Pay the university’s verified bank account. Allow up to 3 business days for posting.'},
 {id:'partner',name:'University payment partner',tag:'SCHOOL-APPROVED',rate:7.18,fee:180,days:2,verified:true,detail:'Open the partner from your university portal. Payment reference and tracking are included.'},
 {id:'friend',name:'A friend offers to pay',tag:'VERIFY BEFORE PAYING',rate:7.12,fee:0,days:1,verified:false,detail:'Your friend offers to pay in USD while you reimburse them in CNY. Authorization and payment source are not yet confirmed.'}
];
export const housing=[
 {id:'residence',name:'Student residence',area:'NEAR CAMPUS',rent:1800,deposit:900,setup:100,commute:10,description:'A furnished room, included utilities, and a short walk to class.'},
 {id:'shared',name:'Shared apartment',area:'QUEENS',rent:1250,deposit:1250,setup:200,commute:40,description:'Your own room with shared common spaces. Utilities are included in this scenario.'},
 {id:'studio',name:'Your own studio',area:'MANHATTAN',rent:2400,deposit:2400,setup:250,commute:20,description:'Privacy and a convenient location, with less room in your budget. Utilities included.'}
];
export const totalTuition=t=>Math.round(20000*t.rate+t.fee);
export const moveIn=h=>h.rent+h.deposit+h.setup;
export const arrivalLeft=h=>6000-moveIn(h);
export const monthlyLeft=h=>3000-h.rent-850;
export const fresh=()=>({version:1,step:0,priority:'',confidence:3,tuition:null,tuitionReviewed:false,tuitionEstimate:'',firstTuitionDecision:null,verified:false,tuitionCommitted:false,housing:null,housingReviewed:false,monthlyEstimate:'',firstHousingDecision:null,housingCommitted:false,cost:'',costChecked:false,q1:null,q2:null,quizChecked:false,firstScore:null,feedbackAnswers:{understanding:null,usefulness:null,difficulty:null},complete:false});
export function tuitionReady(s){return !!s.tuition && (s.tuition!=='friend'||s.verified);}
