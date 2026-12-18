/* Shared, browser-local fictional story state. No network requests. */
(function(){
const key='hearthly-story-v3';
const fresh=()=>({visits:0,totalMs:0,lastMs:0,lastVisit:0,progress:0,clicks:[],clues:[],sessions:[],camera:0,off:0,presence:true,complete:false,ending:'',audio:false});
let s=fresh();try{const raw=JSON.parse(localStorage.getItem(key)||'{}');if(raw&&typeof raw==='object')s={...s,...raw}}catch{}
const finite=(v,max)=>Number.isFinite(+v)?Math.max(0,Math.min(max,+v)):0;
for(const k of ['visits','totalMs','lastMs','lastVisit','camera','off'])s[k]=finite(s[k],1e13);
s.progress=finite(s.progress,1);s.clicks=Array.isArray(s.clicks)?s.clicks.filter(v=>typeof v==='string').slice(-80):[];
s.clues=Array.isArray(s.clues)?[...new Set(s.clues.filter(v=>['review','blog','retired','lab'].includes(v)))]:[];
s.sessions=Array.isArray(s.sessions)?s.sessions.filter(x=>x&&typeof x==='object').slice(-12):[];
for(const k of ['presence','complete','audio'])if(typeof s[k]!=='boolean')s[k]=fresh()[k];
if(!['','witness','replacement','engineer'].includes(s.ending))s.ending='';
const save=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{}};
const clue=k=>{if(!s.clues.includes(k)){s.clues.push(k);save();}};
const click=k=>{s.clicks.push(k);s.clicks=s.clicks.slice(-80);save();};
const reset=()=>{try{localStorage.removeItem(key)}catch{}};
const ending=()=>{if(!['review','blog','retired'].every(k=>s.clues.includes(k)))return '';const first=s.clues.find(k=>['review','blog','retired'].includes(k));return first==='review'?'witness':first==='blog'?'engineer':'replacement';};
window.HearthlyStory={s,save,clue,click,reset,ending};
})();
