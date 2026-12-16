const $=id=>document.getElementById(id), palette=['#ff93ac','#baa1ff','#87dbbc','#ffca68','#97cbff']
let tracks=[],color=0
function parse(s){
 try{
 let u=new URL(s),h=u.hostname.replace(/^(www|music|m)\./,''),p=u.pathname.split('/').filter(Boolean),id=p.at(-1)
 if(u.protocol!='https:'||u.username||u.password||u.port)return
 if(h=='open.spotify.com'&&['track','playlist','album'].includes(p.at(-2))&&/^[a-zA-Z0-9]{22}$/.test(id))return 'Spotify '+p.at(-2)
 if(h=='youtu.be'&&/^[\w-]{11}$/.test(id))return 'YouTube video'
 if(h=='youtube.com'){
 if(id=='playlist'&&u.searchParams.get('list'))return 'YouTube playlist'
 if(/^[\w-]{11}$/.test((id=='watch'?u.searchParams.get('v'):['shorts','live'].includes(p[0])?id:'')||''))return 'YouTube video'
 }
 }catch{}
}
function encode(data){return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data)))).replaceAll('+','-').replaceAll('/','_')}
function decode(s){return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))))}
function render(){
 let name=$('who').value.trim()||'you'
 $('face').textContent='For '+name+' ♡'
 $('title').textContent='Made for '+name
 $('message').textContent=$('msg').value||'“A little bit of us in every song.”'
 $('by').textContent='— '+($('sender').value||'Someone special')
 document.body.style.setProperty('--t',palette[color])
 Array.from($('colors').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===color))
 for(let key of ['list','songs']){
 let box=$(key);box.replaceChildren()
 tracks.forEach((s,i)=>{
 let div=document.createElement('div'),a=document.createElement('a')
 div.className='item';a.href=s;a.target='_blank';a.rel='noopener noreferrer';a.textContent='▶  '+(i+1)+'. '+parse(s)+' ↗';div.append(a)
 if(key=='list'){let b=document.createElement('button');b.textContent='×';b.onclick=()=>{tracks.splice(i,1);render()};div.append(b)}
 box.append(div)
 })
 }
 $('songs').hidden=!document.body.classList.contains('view')||$('details').hidden
}
palette.forEach((v,i)=>{let b=document.createElement('button');b.style.background=v;b.title=['Rose','Lilac','Mint','Honey','Sky'][i];b.onclick=()=>{color=i;render()};$('colors').append(b)})
document.querySelector('section').oninput=()=>{$('error').textContent='';render()}
function fail(t){$('error').textContent=t;return false}
function addTrack(){
 let s=$('url').value.trim()
 if(!parse(s))return fail('Use a full Spotify track, album or playlist link, or a YouTube video or playlist URL.')
 if(tracks.includes(s))return fail('Already added. Clear the link to continue.')
 tracks.push(s);$('url').value='';fail('');render();return true
}
$('add').onclick=addTrack
$('url').onkeydown=e=>{if(e.key=='Enter')addTrack()}
function view(on,received=false){
 document.body.classList.toggle('view',on);$('back').hidden=!on;$('back').textContent=received?'Make your own':'Edit gift'
 $('back').onclick=()=>received?location.replace(location.pathname+'?new='+Date.now()):view(false)
 $('details').hidden=on;$('openGift').hidden=!on;render();scrollTo(0,0)
}
$('openGift').onclick=()=>{$('details').hidden=false;$('openGift').hidden=true;render()}
$('preview').onclick=()=>{if(!$('url').value||addTrack())view(true)}
function popup(h,t,share=false){$('heading').textContent=h;$('info').textContent=t;$('share').hidden=!share;$('modal').showModal()}
$('help').onclick=()=>popup('How it works','Enter both names and a note. Paste each music link and tap +. Pick a tape color, then create your gift. The link and QR contain your message and music. Anyone with site access and the link can read them. Music opens on Spotify or YouTube.')
$('create').onclick=()=>{
 if($('url').value&&!addTrack())return
 if(!tracks.length)return fail('Add at least one song or playlist first.')
 let href=location.origin+location.pathname+'#'+encode([$('who').value,$('sender').value,$('msg').value,color,tracks])
 if(href.length>2700)return fail('Too long for a QR. Shorten the note or use a playlist link.')
 let q=new (require('./index'))(-1,1);q.addData(href);q.make()
 let c=$('qr'),n=q.moduleCount;c.width=c.height=(n+8)*8;let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black'
 q.modules.forEach((r,y)=>r.forEach((v,x)=>{if(v)ctx.fillRect((x+4)*8,(y+4)*8,8,8)}))
 $('download').href=c.toDataURL();$('link').value=href;$('copy').textContent='Copy gift link'
 popup('Gift ready ♡','Anyone with this link or QR can read your note and open the music.',true)
}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('link').value);$('copy').textContent='Copied!'}catch{$('link').select();$('copy').textContent='Link selected — copy manually'}}
render()
if(location.hash.length>1)try{
 let [a,b,c,d,e]=decode(location.hash.slice(1))
 if(![a,b,c].every(x=>typeof x=='string')||!Number.isInteger(d)||!palette[d]||!Array.isArray(e)||!e.length||!e.every(x=>typeof x=='string'&&parse(x)))throw Error()
 $('who').value=a;$('sender').value=b;$('msg').value=c;color=d;tracks=e;view(true,true)
}catch{popup('Incomplete link','Ask the sender for the full gift link.')}
