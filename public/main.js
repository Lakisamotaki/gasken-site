const T=k=>(window.GSKT&&window.GSKT[k])||k;
document.addEventListener('click',e=>{document.querySelectorAll('details.lang[open]').forEach(d=>{if(!d.contains(e.target))d.removeAttribute('open')})});
document.querySelector('.menu-btn')?.addEventListener('click',()=>document.querySelector('nav.main').classList.toggle('open'));
// keep UTM params for the session
const qs=new URLSearchParams(location.search);['utm_source','utm_medium','utm_campaign'].forEach(k=>{if(qs.get(k))sessionStorage.setItem(k,qs.get(k))});
const form=document.querySelector('form.quote');
if(form){
  const p=qs.get('product');if(p){const s=form.querySelector('[name=product]');[...s.options].forEach(o=>{if(o.value===p)s.value=p})}
  form.addEventListener('submit',async e=>{
    e.preventDefault();const msg=form.querySelector('.form-msg');msg.textContent='';msg.className='form-msg';
    if(!form.reportValidity())return;
    const data=Object.fromEntries(new FormData(form));
    data.source_page=document.referrer||location.pathname;
    ['utm_source','utm_medium','utm_campaign'].forEach(k=>data[k]=sessionStorage.getItem(k)||'');
    const btn=form.querySelector('button[type=submit]');btn.disabled=true;btn.textContent=T('Sending…');
    try{const r=await fetch('/api/quote',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});const j=await r.json();
      if(!j.ok)throw new Error(T(j.error||'Something went wrong'));
      form.style.display='none';document.querySelector('.thanks').style.display='block';window.scrollTo({top:document.querySelector('.thanks').offsetTop-100,behavior:'smooth'});
    }catch(err){msg.textContent=err.message;msg.classList.add('err');btn.disabled=false;btn.textContent=T('Send quote request')}
  });
}
