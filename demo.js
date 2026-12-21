const paths = {
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="10" cy="7" r="4"/>',
 scan:'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3M3 12h18"/>',
 chart:'<path d="M4 20h16M7 16v-5m5 5V5m5 11V8"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 percent:'<path d="m5 19 14-14"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
 chevron:'<path d="m9 18 6-6-6-6"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 refresh:'<path d="M20 8a8 8 0 0 0-14-2L3 9m0-5v5h5m-4 7a8 8 0 0 0 14 2l3-3m0 5v-5h-5"/>',
 upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
 download:'<path d="M12 4v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',logout:'<path d="M9 4H4v16h5m6-4 4-4-4-4m4 4H9"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||'')+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));

const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cats=['Web Development','AI & Machine Learning','Robotics','UI/UX Design'];
function seed(){return Array.from({length:48},(_,i)=>({id:'DEMO-'+String(i+1).padStart(3,'0'),name:'Demo Participant '+String(i+1).padStart(2,'0'),email:'demo'+(i+1)+'@example.com',category:cats[i%4],status:'registered',checked_at:i<18?new Date(Date.now()-(i+1)*180000).toISOString():null}))}
const storageKey='bnvc-public-demo-v2';
function loadRows(){
 try{let saved=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(saved)&&saved.every(p=>p&&['id','name','email','category','status'].every(k=>typeof p[k]==='string')))return saved}catch{}
 return seed();
}
let rows=loadRows(),view='overview',stream=null,frame=0,toastTimer,confirmCallback=null;
function saveRows(){try{localStorage.setItem(storageKey,JSON.stringify(rows))}catch{toast('Browser storage unavailable. Changes may be lost on refresh.')}}
function confirmAction(title,message,action){
 $('#confirm-title').textContent=title;$('#confirm-message').textContent=message;confirmCallback=action;$('#confirm-dialog').showModal();
}
$('#confirm-cancel').onclick=()=>{$('#confirm-dialog').close();confirmCallback=null};
$('#confirm-action').onclick=()=>{let action=confirmCallback;confirmCallback=null;$('#confirm-dialog').close();if(action)action()};
$('#confirm-dialog').onclose=()=>{confirmCallback=null};
function toast(m){let e=$('#toast');e.textContent=m;e.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,3200)}
function tm(v,full=false){return v?new Intl.DateTimeFormat('en-PK',{timeZone:'Asia/Karachi',...(full?{month:'short',day:'numeric'}:{}),hour:'2-digit',minute:'2-digit'}).format(new Date(v)):'—'}
function person(p){return '<div class="person"><div class="avatar">DP</div><div><strong>'+esc(p.name)+'</strong><small>'+esc(p.id)+'</small></div></div>'}
function metric(n,v,i){return '<div class="metric"><div class="metric-top"><div class="metric-icon">'+icon(i)+'</div></div><div class="metric-value">'+v+'</div><div class="metric-label">'+n+'</div></div>'}
function render(){
 saveRows();
 const reg=rows.filter(p=>p.status==='registered'), checked=reg.filter(p=>p.checked_at).sort((a,b)=>new Date(b.checked_at)-new Date(a.checked_at));
 const m=metric('Registered',reg.length,'users')+metric('Checked in',checked.length,'check')+metric('Remaining',reg.length-checked.length,'clock')+metric('Check-in rate',(reg.length?Math.round(100*checked.length/reg.length):0)+'%','percent');
 $('#metrics').innerHTML=m;$('#report-metrics').innerHTML=m;
 $('#recent').innerHTML=checked.slice(0,5).map(p=>'<tr><td>'+person(p)+'</td><td><span class="category-chip">'+esc(p.category)+'</span></td><td>'+tm(p.checked_at)+'</td></tr>').join('')||'<tr><td colspan="3">No check-ins yet.</td></tr>';
 $('#report-rows').innerHTML=checked.map(p=>'<tr><td>'+person(p)+'</td><td>'+esc(p.category)+'</td><td>'+tm(p.checked_at,true)+'</td></tr>').join('')||'<tr><td colspan="3">No check-ins yet.</td></tr>';
 const counts={};reg.forEach(p=>counts[p.category]=(counts[p.category]||0)+1);
 $('#categories').innerHTML=Object.entries(counts).map(([c,n])=>'<div class="category-row"><div class="category-line"><span>'+esc(c)+'</span><span>'+n+'</span></div><div class="bar"><b style="width:'+Math.round(100*n/reg.length)+'%"></b></div></div>').join('');
 $('#demo-select').innerHTML=reg.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+' · '+esc(p.id)+'</option>').join('');
 if(reg.some(p=>!p.checked_at))$('#demo-select').value=reg.find(p=>!p.checked_at).id;
 roster();
}
function roster(){
 const q=$('#search').value.toLowerCase(), filtered=rows.filter(p=>[p.name,p.id,p.email,p.category].some(v=>v.toLowerCase().includes(q)));
 $('#roster-count').textContent=filtered.length+' of '+rows.length+' demo records';$('#manage-heading').hidden=false;
 $('#remove-all').disabled=!rows.length;
 $('#roster').innerHTML=filtered.map(p=>'<tr><td>'+person(p)+'</td><td>'+esc(p.category)+'</td><td><span class="status '+(p.checked_at?'verified':'pending')+'">'+(p.checked_at?'Verified · Checked in':'Not verified')+'</span></td><td><button class="text-btn pass" data-id="'+esc(p.id)+'">'+icon('download')+' Pass</button></td><td><button class="remove-btn" data-id="'+esc(p.id)+'">Remove</button></td></tr>').join('')||'<tr><td colspan="5">No matching records.</td></tr>';
 document.querySelectorAll('.pass').forEach(e=>e.onclick=()=>downloadPass(e.dataset.id));
 document.querySelectorAll('.remove-btn[data-id]').forEach(e=>e.onclick=()=>confirmAction('Remove participant','Remove this demo participant and their check-in?',()=>{rows=rows.filter(p=>p.id!==e.dataset.id);render();toast('Demo record removed')}));
}
$('#remove-all').onclick=()=>{if(rows.length)confirmAction('Remove all participants','Remove all '+rows.length+' demo participants and their check-ins? This cannot be undone.',()=>{rows=[];render();toast('All demo participants removed')})};
function downloadPass(id){const qr=qrcode(0,'M');qr.addData('BNVC-DEMO:'+id);qr.make();const a=document.createElement('a');a.href=qr.createDataURL(5,4);a.download=id+'-demo-pass.gif';a.click()}
function check(value){const p=value?.startsWith('BNVC-DEMO:')?rows.find(p=>p.id===value.slice(10)&&p.status==='registered'):null;
 let result=!p?'INVALID QR CODE':p.checked_at?'ALREADY CHECKED IN':'ENTRY ALLOWED';
 if(p&&!p.checked_at)p.checked_at=new Date().toISOString();
 const el=$('#result');el.className='empty-result '+(result==='ENTRY ALLOWED'?'result-ok':'result-bad');el.innerHTML='<h3>'+result+'</h3>'+(p?'<p>'+esc(p.name)+' · '+esc(p.category)+'</p>':'<p>Sample pass not recognized.</p>');render();
}
function navigate(next){if(view==='checkin'&&next!=='checkin')stop();view=next;document.querySelectorAll('.view').forEach(e=>e.hidden=e.id!==next);document.querySelectorAll('.nav').forEach(e=>e.classList.toggle('active',e.dataset.view===next));$('#crumb').textContent={overview:'Overview',participants:'Participants',checkin:'QR Check-in',reports:'Attendance'}[next];window.scrollTo(0,0);render()}
document.querySelectorAll('[data-view],[data-go]').forEach(e=>e.onclick=()=>navigate(e.dataset.view||e.dataset.go));
$('#date').textContent=new Intl.DateTimeFormat('en-PK',{timeZone:'Asia/Karachi',weekday:'short',month:'short',day:'numeric'}).format(new Date());
$('#refresh').onclick=()=>{render();toast('Demo refreshed')};$('#search').oninput=roster;
$('#add-btn').onclick=()=>$('#add-dialog').showModal();$('#import-btn').onclick=()=>$('#import-dialog').showModal();
document.querySelectorAll('.close').forEach(e=>e.onclick=()=>e.closest('dialog').close());
function add(p){if(!p.id||!p.name||!p.email||!p.category||rows.some(x=>x.id===p.id))throw Error('All fields are required and IDs must be unique.');rows.push({...p,status:p.status||'registered',checked_at:null})}
$('#add-form').onsubmit=e=>{e.preventDefault();try{add(Object.fromEntries(new FormData(e.target)));e.target.reset();$('#add-dialog').close();render();toast('Demo participant added')}catch(err){toast(err.message)}};
function parseCSV(s){let out=[],row=[],v='',quoted=false;for(let i=0;i<s.length;i++){let c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){v+='"';i++}else quoted=!quoted}else if(c===','&&!quoted){row.push(v);v=''}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&s[i+1]==='\n')i++;row.push(v);if(row.some(Boolean))out.push(row);row=[];v=''}else v+=c}row.push(v);if(row.some(Boolean))out.push(row);return out}
$('#import-form input[type=file]').accept='.csv';
$('#import-form').onsubmit=async e=>{e.preventDefault();try{let f=new FormData(e.target).get('file');let data=parseCSV((await f.text()).replace(/^\uFEFF/,''));let head=data.shift().map(x=>x.trim().toLowerCase());let backup=rows.slice();try{for(let r of data)add(Object.fromEntries(head.map((k,i)=>[k,(r[i]||'').trim()])))}catch(err){rows=backup;throw err}e.target.reset();$('#import-dialog').close();render();toast('Demo CSV imported')}catch(err){toast(err.message||'Invalid CSV')}};
$('#export-demo').onclick=e=>{e.preventDefault();let quote=x=>'"'+String(x??'').replace(/"/g,'""')+'"';let csv=['id,name,email,category,status,checked_at',...rows.map(p=>[p.id,p.name,p.email,p.category,p.status,p.checked_at].map(quote).join(','))].join('\n');let u=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));let a=document.createElement('a');a.href=u;a.download='bnvc-demo-attendance.csv';a.click();URL.revokeObjectURL(u)};
$('#demo-check').onclick=()=>check('BNVC-DEMO:'+$('#demo-select').value);
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
function decode(img,w,h){canvas.width=w;canvas.height=h;ctx.drawImage(img,0,0,w,h);return jsQR(ctx.getImageData(0,0,w,h).data,w,h)?.data}
function stop(){cancelAnimationFrame(frame);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;$('#video').srcObject=null;$('#video').classList.remove('playing');$('#camera-placeholder').hidden=false;$('#camera-btn').innerHTML=icon('scan')+' Start camera'}
$('#camera-btn').onclick=async()=>{if(stream){stop();return}try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false});let v=$('#video');v.srcObject=stream;v.classList.add('playing');await v.play();$('#camera-placeholder').hidden=true;$('#camera-btn').innerHTML=icon('scan')+' Stop camera';let lastScan=0;function loop(now){if(!stream)return;if(now-lastScan>=250&&v.videoWidth){lastScan=now;let w=Math.min(v.videoWidth,640),h=Math.round(w*v.videoHeight/v.videoWidth),code=decode(v,w,h);if(code){stop();check(code);return}}frame=requestAnimationFrame(loop)}frame=requestAnimationFrame(loop)}catch(err){stop();toast('Camera unavailable. Upload a sample QR instead.')}};
$('#image-btn').onclick=()=>$('#qr-file').click();$('#qr-file').onchange=async e=>{let f=e.target.files[0];if(!f)return;stop();try{let b=await createImageBitmap(f);let code=decode(b,b.width,b.height);b.close();check(code)}catch(err){toast('Unable to read image')}e.target.value=''};
function reset(){confirmAction('Reset demo','Replace your changes with the original fictional sample records?',()=>{stop();rows=seed();render();navigate('overview');toast('Demo reset')})}
$('#logout').onclick=reset;$('#mobile-logout').onclick=reset;
render();
