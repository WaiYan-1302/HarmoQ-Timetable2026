import {firebaseConfig,isConfigured} from './firebase-config.js';
const KEY='harmoq-demo-v1';
const SHARED_ADMIN_NAME='harmoqKyudaiSai2026';
const SHARED_ADMIN_EMAIL='harmoqkyudaisai2026@harmoq.live';
let db,auth,SDK;
export const configured=isConfigured;
export const venues=['classroom','street'];
export const initialRuntime=()=>({status:'idle',currentId:null,offset:0,revision:0,lastAction:'',updatedAt:0,updatedBy:'',history:[]});
function readDemo(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}}
function saveDemo(x){localStorage.setItem(KEY,JSON.stringify(x));window.dispatchEvent(new Event('harmoq-demo-change'))}
export async function init(){if(!configured)return;const base='https://www.gstatic.com/firebasejs/10.14.1/';const [a,b,c]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-database.js')]);SDK={a,b,c};a.initializeApp(firebaseConfig);db=c.getDatabase();auth=b.getAuth();}
export const getUser=()=>auth?.currentUser||null;
export const getUserLabel=(user)=>user?.email===SHARED_ADMIN_EMAIL?SHARED_ADMIN_NAME:(user?.email||'Staff');
export function observeAuth(cb){if(!configured){cb(null);return ()=>{}}return SDK.b.onAuthStateChanged(auth,cb)}
export async function login(identifier,password){if(!configured)throw Error('Firebase not configured. Demo controls work locally only.');const value=String(identifier||'').trim();const email=value.toLowerCase()===SHARED_ADMIN_NAME.toLowerCase()?SHARED_ADMIN_EMAIL:value;return SDK.b.signInWithEmailAndPassword(auth,email,password)}
export async function logout(){if(configured)await SDK.b.signOut(auth)}
export async function watchSchedule(cb){if(configured)return SDK.c.onValue(SDK.c.ref(db,'schedule'),s=>cb(s.val()),err=>console.error(err));const notify=()=>cb(readDemo().schedule||null);window.addEventListener('harmoq-demo-change',notify);notify();return ()=>window.removeEventListener('harmoq-demo-change',notify)}
export async function watchRuntime(cb){if(configured){const state={};const emit=(venue,value)=>{state[venue]=value||initialRuntime();cb({...state})};const stop=venues.map(venue=>SDK.c.onValue(SDK.c.ref(db,`runtime/${venue}`),s=>emit(venue,s.val()),err=>console.error(`Runtime watch failed for ${venue}`,err)));return ()=>stop.forEach(fn=>fn())}const notify=()=>cb(readDemo().runtime||{});window.addEventListener('harmoq-demo-change',notify);notify();return ()=>window.removeEventListener('harmoq-demo-change',notify)}
export async function publishSchedule(rows){if(!configured){saveDemo({...readDemo(),schedule:rows});return}if(!getUser())throw Error('Sign in first');await SDK.c.set(SDK.c.ref(db,'schedule'),rows)}
const scheduleRows=value=>Array.isArray(value)?value:Object.values(value||{}).filter(row=>row&&row.id);
const stable=value=>Array.isArray(value)?value.map(stable):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,stable(value[key])])):value;
const sameSchedule=(left,right)=>JSON.stringify(stable(scheduleRows(left)))===JSON.stringify(stable(scheduleRows(right)));
export async function saveScheduleWithBackup(beforeRows,nextRows,expectedEmpty,label='manual-reorder'){
 if(!configured){saveDemo({...readDemo(),schedule:nextRows});return {backupId:'demo',rows:nextRows}}
 if(!getUser())throw Error('Sign in first');
 const backupRef=SDK.c.push(SDK.c.ref(db,'scheduleBackups'));
 await SDK.c.set(backupRef,{createdAt:SDK.c.serverTimestamp(),createdBy:getUser().email||'Staff',label,rows:beforeRows});
 let conflict=false;
 const result=await SDK.c.runTransaction(SDK.c.ref(db,'schedule'),current=>{
   if(current==null){if(!expectedEmpty){conflict=true;return}}
   else if(!sameSchedule(current,beforeRows)){conflict=true;return}
   return nextRows;
 },{applyLocally:false});
 if(!result.committed)throw Error(conflict?'The schedule changed in another staff session. Reload the editor before saving.':'The reordered schedule could not be saved.');
 return {backupId:backupRef.key,rows:scheduleRows(result.snapshot.val())};
}
export async function updateRuntime(venue,change,expectedRevision,displayName,validIds){if(!venues.includes(venue))throw Error('Invalid venue');if(!configured){const all=readDemo();const previous=all.runtime?.[venue]||initialRuntime();if(previous.revision!==expectedRevision)throw Error('状態が変更されました。再確認してください。');const next=apply(previous,change,displayName,validIds);saveDemo({...all,runtime:{...all.runtime,[venue]:next}});return next}
 if(!getUser())throw Error('Sign in first');let conflict=false;const path=SDK.c.ref(db,'runtime/'+venue);const r=await SDK.c.runTransaction(path,old=>{let prev=old||initialRuntime();if((prev.revision||0)!==expectedRevision){conflict=true;return}return apply(prev,change,getUser().email||displayName,validIds)},{applyLocally:false});if(!r.committed)throw Error(conflict?'他のスタッフが先に更新しました。画面を確認してください。':'変更を保存できませんでした。');return r.snapshot.val();}
function apply(prev,change,who,validIds){const now=Date.now();const before={status:prev.status||'idle',currentId:prev.currentId||null,offset:prev.offset||0,actualStart:prev.actualStart||null};let next={...prev,history:Array.isArray(prev.history)?prev.history.slice(-24):[]};if(change.type==='start'){if(!validIds.includes(change.id))throw Error('Unknown band');if(!Number.isInteger(change.offset)||change.offset < -60||change.offset > 180)throw Error('Invalid estimated-time offset');next.status='playing';next.currentId=change.id;next.offset=change.offset;next.actualStart=now;}else if(change.type==='end'){next.status='between';}else if(change.type==='pause'){next.status='paused';}else if(change.type==='resume'){next.status=next.currentId?'playing':'idle';}else if(change.type==='offset'){if(!Number.isInteger(change.delta))throw Error('Invalid adjustment');next.offset=Math.max(-60,Math.min(180,(next.offset||0)+change.delta));}else if(change.type==='set-offset'){if(!Number.isInteger(change.value)||change.value < -60||change.value > 180)throw Error('Adjustment must be between -60 and +180 minutes');next.offset=change.value;}else if(change.type==='reset'){next.status='idle';next.currentId=null;next.offset=0;next.actualStart=null;}else if(change.type==='undo'){const last=next.history.pop();if(!last)throw Error('Nothing to undo');next={...next,...last.before};}else throw Error('Unknown action');next.revision=(prev.revision||0)+1;next.updatedAt=now;next.updatedBy=who;next.lastAction=change.type;if(change.type!=='undo')next.history.push({at:now,by:who,action:change.type,detail:change.type==='start'?`${change.id} @ ${change.offset>=0?'+':''}${change.offset}m`:change.type==='set-offset'?`${change.value>=0?'+':''}${change.value}m`:(change.delta||''),before});return next;}
