(()=>{
  const root=document.getElementById('shop-app'),cfg=window.STRAP_SHOP||{};
  if(!root)return;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=(n,c)=>{try{return new Intl.NumberFormat('en-NG',{style:'currency',currency:c||'NGN',maximumFractionDigits:2}).format(Number(n)||0)}catch{return(c||'NGN')+' '+(Number(n)||0).toLocaleString('en-NG')}};
  const digits=s=>String(s||'').replace(/\D/g,'');
  let data=null,query='',category='All',modal=null,previousFocus=null;
  const store=()=>data?.store||{},settings=()=>store().settings||{};
  const products=()=>data?.products||[];
  function close(){
    if(modal){modal.remove();modal=null;document.removeEventListener('keydown',onKey);document.body.classList.remove('shop-modal-open');if(previousFocus?.isConnected)previousFocus.focus();}
  }
  function onKey(e){if(e.key==='Escape')close();}
  function openSheet(markup){
    close();previousFocus=document.activeElement;
    const layer=document.createElement('div');layer.className='shop-overlay';
    layer.innerHTML='<section class="shop-sheet" role="dialog" aria-modal="true"><div class="shop-sheet-top"><span class="shop-grab"></span><button class="shop-close" type="button" aria-label="Close dialog">×</button></div><div class="shop-content">'+markup+'</div></section>';
    document.body.append(layer);document.body.classList.add('shop-modal-open');modal=layer;document.addEventListener('keydown',onKey);
    layer.addEventListener('click',e=>{if(e.target===layer||e.target.closest('.shop-close'))close();});
    const first=layer.querySelector('input,button,textarea');if(first)setTimeout(()=>first.focus(),40);
    return layer.querySelector('.shop-content');
  }
  function categoryList(){
    const cats=[...new Set(products().map(p=>String(p.category||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
    return ['All',...cats];
  }
  function visibleProducts(){
    const q=query.toLowerCase();
    return products().filter(p=>(category==='All'||String(p.category||'')===category)&&(!q||[p.title,p.description,p.category,p.sku].some(v=>String(v||'').toLowerCase().includes(q))));
  }
  function card(p){
    const tracked=!!p.stock_tracked,stock=Number(p.stock_qty)||0,out=tracked&&stock<1;
    return '<article class="shop-card"><button class="shop-product" type="button" data-product="'+esc(p.id)+'" aria-label="View '+esc(p.title)+'"><span class="shop-image">'+(p.image_url?'<img loading="lazy" src="'+esc(p.image_url)+'" alt="'+esc(p.title)+'">':'<span class="shop-image-empty">Product image</span>')+(p.featured?'<em>Featured</em>':'')+'</span><span class="shop-card-copy"><span class="shop-card-category">'+esc(p.category||'')+'</span><b>'+esc(p.title)+'</b><strong>'+money(p.price,store().currency)+'</strong></span></button><div class="shop-card-foot">'+(out?'<span class="shop-stock">Out of stock</span>':'<span class="shop-availability">'+(tracked?stock+' in stock':'Available to enquire')+'</span>')+'<button class="shop-card-arrow" type="button" data-product="'+esc(p.id)+'" '+(out?'disabled':'')+' aria-label="Enquire about '+esc(p.title)+'">View <span aria-hidden="true">↗</span></button></div></article>';
  }
  function render(){
    const s=store(),st=settings(),list=visibleProducts(),cats=categoryList();
    const featured=products().filter(p=>p.featured);
    const wa=digits(st.whatsappNumber);
    root.innerHTML='<div class="shop-shell">'+
      (st.announcement?'<div class="shop-announcement">'+esc(st.announcement)+'</div>':'')+
      '<header class="shop-header"><a class="shop-brand" href="/s/'+encodeURIComponent(s.slug)+'" aria-label="'+esc(s.name)+' home">'+(st.logoUrl?'<img src="'+esc(st.logoUrl)+'" alt="">':'<span class="shop-brand-mark">'+esc(s.name.slice(0,1).toUpperCase())+'</span>')+'<b>'+esc(s.name)+'</b></a><label class="shop-search"><span aria-hidden="true">⌕</span><input id="shop-search" type="search" placeholder="Search the shop" aria-label="Search products" value="'+esc(query)+'"></label>'+(wa?'<a class="shop-header-cta" href="https://wa.me/'+wa+'" target="_blank" rel="noopener">WhatsApp <span aria-hidden="true">↗</span></a>':'')+'</header>'+
      '<main class="shop-main">'+
      '<section class="shop-hero">'+(st.bannerUrl?'<div class="shop-hero-image"><img src="'+esc(st.bannerUrl)+'" alt=""></div>':'<div class="shop-hero-image shop-hero-art"><span>'+esc(s.name.slice(0,1).toUpperCase())+'</span></div>')+'<div class="shop-hero-copy"><span class="shop-eyebrow">THE OFFICIAL STORE</span><h1>'+esc(s.name)+'</h1>'+(st.about||st.description?'<p>'+esc(st.about||st.description)+'</p>':'<p>Explore our collection and send an enquiry directly to our team.</p>')+'<div class="shop-hero-meta">'+(st.address?'<span>'+esc(st.address)+'</span>':'')+(st.phone?'<span>'+esc(st.phone)+'</span>':'')+'</div></div></section>'+
      (featured.length&&category==='All'&&!query?'<section class="shop-featured"><div class="shop-section-heading"><div><span class="shop-eyebrow">A FEW GOOD PICKS</span><h2>Featured</h2></div><span>'+featured.length+' selected</span></div><div class="shop-featured-list">'+featured.slice(0,3).map(p=>'<button type="button" class="shop-featured-item" data-product="'+esc(p.id)+'">'+(p.image_url?'<img src="'+esc(p.image_url)+'" alt="">':'<span class="shop-featured-empty"></span>')+'<span><b>'+esc(p.title)+'</b><small>'+money(p.price,s.currency)+'</small></span><i aria-hidden="true">↗</i></button>').join('')+'</div></section>':'')+
      '<section class="shop-catalogue"><div class="shop-section-heading"><div><span class="shop-eyebrow">MADE TO BE DISCOVERED</span><h2>Shop the collection</h2></div><span>'+list.length+' '+(list.length===1?'product':'products')+'</span></div><div class="shop-categories" role="group" aria-label="Filter by category">'+cats.map(c=>'<button type="button" data-category="'+esc(c)+'" class="'+(category===c?'active':'')+'" aria-pressed="'+(category===c)+'">'+esc(c)+'</button>').join('')+'</div><div class="shop-grid" id="shop-grid">'+(list.length?list.map(card).join(''):'<div class="shop-empty"><span>⌕</span><h3>'+(query||category!=='All'?'No matching products':'Your shop is getting ready')+'</h3><p>'+(query||category!=='All'?'Try a different search or category.':'Products will appear here once they are added to the storefront.')+'</p>'+(query||category!=='All'?'<button type="button" data-clear>Clear filters</button>':'')+'</div>')+'</div></section>'+
      '<footer class="shop-footer"><a class="shop-footer-brand" href="/s/'+encodeURIComponent(s.slug)+'">'+esc(s.name)+'</a><div>'+(st.email?'<a href="mailto:'+esc(st.email)+'">'+esc(st.email)+'</a>':'')+(st.address?'<span>'+esc(st.address)+'</span>':'')+'</div><small>Storefront by Strap</small></footer></main></div>';
    const input=root.querySelector('#shop-search');
    input.addEventListener('input',e=>{query=e.target.value;render();const next=root.querySelector('#shop-search');next.focus();next.setSelectionRange(query.length,query.length);});
    root.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;render();}));
    root.querySelectorAll('[data-product]').forEach(b=>b.addEventListener('click',()=>detail(products().find(p=>String(p.id)===b.dataset.product),b)));
    root.querySelector('[data-clear]')?.addEventListener('click',()=>{query='';category='All';render();});
  }
  function detail(p,trigger){
    if(!p)return;
    const tracked=!!p.stock_tracked,stock=Math.max(0,Number(p.stock_qty)||0),out=tracked&&stock<1,max=tracked?Math.max(1,stock):99;
    const box=openSheet('<div class="shop-detail">'+(p.image_url?'<img class="shop-detail-image" src="'+esc(p.image_url)+'" alt="'+esc(p.title)+'">':'')+'<span class="shop-eyebrow">'+esc(p.category||'PRODUCT DETAILS')+'</span><h2>'+esc(p.title)+'</h2><strong class="shop-detail-price">'+money(p.price,store().currency)+'</strong><p>'+esc(p.description||'A closer look at '+p.title+'.')+'</p>'+(out?'<p class="shop-stock">Currently out of stock</p>':'<div class="shop-detail-actions"><label class="shop-detail-qty">Quantity<div class="shop-qty"><button type="button" id="detail-minus" aria-label="Decrease quantity">−</button><input id="detail-qty" type="number" min="1" max="'+Math.min(99,max)+'" value="1" aria-label="Quantity"><button type="button" id="detail-plus" aria-label="Increase quantity">+</button></div></label><button class="shop-order" id="shop-start" type="button">Enquire on WhatsApp <span aria-hidden="true">↗</span></button></div>')+'</div>');
    if(!out){const q=box.querySelector('#detail-qty');box.querySelector('#detail-minus').onclick=()=>q.value=Math.max(1,(Number(q.value)||1)-1);box.querySelector('#detail-plus').onclick=()=>q.value=Math.min(Number(q.max),(Number(q.value)||1)+1);box.querySelector('#shop-start').onclick=()=>form(p,Math.max(1,Math.min(Number(q.max),Math.floor(Number(q.value)||1))));}
  }
  function form(p,initial){
    const st=store(),stg=settings(),wa=digits(stg.whatsappNumber),stock=p.stock_tracked?Math.max(0,Number(p.stock_qty)||0):99;
    if(!wa){openSheet('<div class="shop-form-intro"><span class="shop-eyebrow">CONTACT THE STORE</span><h2>WhatsApp is not set up yet</h2><p>This store has not added a WhatsApp contact number. Please try again later.</p></div>');return;}
    const box=openSheet('<div class="shop-form-intro"><span class="shop-eyebrow">PRODUCT ENQUIRY</span><h2>Let’s talk about it.</h2><p>'+esc(p.title)+' · '+money(p.price,st.currency)+'</p></div><form id="shop-enquiry" novalidate><label>Your name<input name="name" required minlength="2" maxlength="120" autocomplete="name" placeholder="Full name"></label><label>Phone number <span>Optional</span><input name="phone" type="tel" maxlength="40" autocomplete="tel" placeholder="+234…"></label><label>Quantity<div class="shop-qty"><button type="button" id="minus" aria-label="Decrease quantity">−</button><input name="quantity" type="number" min="1" max="'+Math.min(99,stock)+'" value="'+initial+'" inputmode="numeric"><button type="button" id="plus" aria-label="Increase quantity">+</button></div></label><label>Message <span>Optional</span><textarea name="note" maxlength="500" placeholder="Any details we should know?"></textarea></label><label class="shop-hp">Leave empty<input name="website" tabindex="-1" autocomplete="off"></label><p id="shop-error" role="alert"></p><button class="shop-order" type="submit">Continue to WhatsApp <span aria-hidden="true">↗</span></button><p class="shop-privacy-note">Your enquiry is saved to the store before WhatsApp opens.</p></form>');
    const f=box.querySelector('form'),q=f.elements.quantity;
    box.querySelector('#minus').onclick=()=>q.value=Math.max(1,(Number(q.value)||1)-1);
    box.querySelector('#plus').onclick=()=>q.value=Math.min(Number(q.max),(Number(q.value)||1)+1);
    f.onsubmit=async e=>{
      e.preventDefault();const btn=f.querySelector('[type=submit]'),name=f.elements.name.value.trim(),phone=f.elements.phone.value.trim(),quantity=Math.max(1,Math.min(Number(q.max),Math.floor(Number(q.value)||1))),note=f.elements.note.value.trim(),error=box.querySelector('#shop-error');
      if(name.length<2){error.textContent='Please enter your name.';f.elements.name.focus();return;}
      btn.disabled=true;btn.textContent='Preparing WhatsApp…';
      let popup=null;try{popup=window.open('about:blank','_blank');}catch(_){}
      let ref='';
      try{
        const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);let response,payload;
        try{response=await fetch('/api/storefront/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:st.slug,product_id:p.id,customer_name:name,customer_phone:phone,quantity,note,website:f.elements.website.value}),signal:controller.signal});payload=await response.json();}
        finally{clearTimeout(timer);}
        if(!response.ok||!payload.ok)throw Error(payload.msg||'The enquiry could not be saved.');
        ref=payload.enquiry.reference_code;
      }catch(err){error.textContent=(err.name==='AbortError'?'The save request timed out.':'Could not save enquiry: '+err.message)+ ' You can still continue to WhatsApp.';}
      const message='Hello, I would like to enquire about '+p.title+'.\nQuantity: '+quantity+'\nPrice: '+money(p.price,st.currency)+' each\nEstimated total: '+money(p.price*quantity,st.currency)+'\nEnquiry reference: '+(ref||'Not saved')+'\nName: '+name+(phone?'\nPhone: '+phone:'')+(note?'\nMessage: '+note:'');
      const target='https://wa.me/'+wa+'?text='+encodeURIComponent(message);
      if(popup){popup.opener=null;popup.location.href=target;}else location.href=target;
      btn.disabled=false;
    };
  }
  async function load(){
    root.innerHTML='<div class="shop-loading"><span class="shop-loading-mark"></span><p>Opening the shop…</p></div>';
    try{const r=await fetch('/api/storefront/public?slug='+encodeURIComponent(cfg.slug)),j=await r.json();if(!r.ok||!j.ok)throw Error(j.msg||'Shop unavailable');data=j;document.title=(j.store.settings?.seoTitle||j.store.name)+' · Strap';const desc=j.store.settings?.seoDescription;if(desc){let m=document.querySelector('meta[name="description"]');if(!m){m=document.createElement('meta');m.name='description';document.head.append(m);}m.content=desc;}render();}
    catch(e){root.innerHTML='<section class="shop-state"><h1>This shop is unavailable</h1><p>'+esc(e.message)+'</p><a href="/">Return to Strap</a></section>';}
  }
  load();
})();