(() => {
  const cfg = window.STRAP_STOREFRONT || {};
  const app = document.querySelector("#sf-app");
  const $ = (s, r=document) => r.querySelector(s);
  const safe = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const validUrl = v => /^(https?:\/\/|\/)/i.test(String(v || "")) ? String(v) : "";
  const money = (n, currency) => { try { return new Intl.NumberFormat(undefined,{style:"currency",currency:currency || "NGN",maximumFractionDigits:2}).format(Number(n)||0); } catch(e) { return (currency || "")+" "+(Number(n)||0).toLocaleString(); } };
  const bloomClasses = {
    "bs-shell":"container mx-auto px-4 sm:px-6 lg:px-8",
    "bs-topline":"bg-primary text-primary-foreground text-center text-xs py-2 px-4",
    "bs-header":"sticky top-0 z-50 transition-all duration-300 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm",
    "bs-header-inner":"flex items-center justify-between gap-4 py-4",
    "bs-brand":"text-2xl tracking-tight text-gray-900 hover:text-gray-700 transition-colors flex items-center gap-2 font-semibold",
    "bs-nav":"hidden md:flex items-center space-x-1",
    "bs-search":"hidden lg:flex relative flex-1 max-w-md mx-8",
    "bs-actions":"flex items-center space-x-2 sm:space-x-4",
    "bs-icon-btn":"relative p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-700 border-0 bg-transparent cursor-pointer",
    "bs-count":"absolute -top-1 -right-1 bg-primary text-white text-xs font-bold rounded-full min-w-5 h-5 flex items-center justify-center px-1",
    "bs-menu-btn":"md:hidden",
    "bs-mobile-nav":"md:hidden mt-4 flex flex-col space-y-3 pb-4 border-b border-gray-200",
    "bs-mobile-search":"lg:hidden mt-4",
    "bs-main":"flex-grow bg-background",
    "bs-intro":"text-center mx-auto py-8 sm:py-12 lg:py-16 space-y-3",
    "bs-eyebrow":"inline-flex items-center gap-2 bg-accent/20 text-accent-foreground rounded-full px-3 py-1 text-xs font-semibold mb-3",
    "bs-banner":"max-w-7xl mx-auto mb-10 rounded-xl overflow-hidden bg-muted",
    "bs-section-head":"flex items-end justify-between gap-4 mb-6",
    "bs-catalogue":"max-w-7xl mx-auto pb-16",
    "bs-grid":"grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto",
    "bs-card":"group overflow-hidden bg-card border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1 rounded-xl border text-card-foreground shadow",
    "bs-card-media":"relative overflow-hidden",
    "bs-card-image-link":"block relative aspect-square overflow-hidden bg-muted",
    "bs-no-image":"w-full h-full min-h-40 bg-muted flex items-center justify-center text-muted-foreground text-sm",
    "bs-fav":"absolute top-3 right-3 z-10 bg-background/80 backdrop-blur-sm hover:bg-background rounded-full p-2 border-0 cursor-pointer",
    "bs-quick":"absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2",
    "bs-card-body":"p-4 space-y-3",
    "bs-card-title":"block font-semibold text-foreground line-clamp-2 hover:text-primary transition-colors",
    "bs-category":"text-xs text-muted-foreground uppercase tracking-wider font-medium mb-1",
    "bs-price":"text-lg font-bold text-foreground",
    "bs-add":"inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-medium transition-colors h-10 px-4 py-2 w-full bg-primary text-primary-foreground shadow hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50",
    "bs-empty":"col-span-full flex flex-col items-center justify-center py-16 text-center bg-muted/40 rounded-xl text-muted-foreground",
    "bs-product":"grid lg:grid-cols-2 gap-12 mb-16 py-8",
    "bs-product-image":"rounded-xl shadow-lg overflow-hidden mb-4 w-full min-h-72 flex items-center justify-center bg-muted",
    "bs-product-info":"space-y-6",
    "bs-breadcrumb":"flex items-center gap-2 text-sm text-muted-foreground mb-6 flex-wrap",
    "bs-product-desc":"text-muted-foreground leading-relaxed whitespace-pre-line",
    "bs-product-meta":"border-t border-border mt-7 pt-5 text-sm text-muted-foreground grid gap-2",
    "bs-cart-page":"container mx-auto px-4 sm:px-6 lg:px-8 py-8",
    "bs-cart-head":"flex items-center justify-between gap-4 mb-8",
    "bs-text-link":"text-sm font-medium text-primary hover:underline underline-offset-4",
    "bs-cart-layout":"grid lg:grid-cols-3 gap-8 items-start",
    "bs-panel":"rounded-xl border bg-card text-card-foreground shadow p-6 lg:col-span-2",
    "bs-cart-row":"flex items-start gap-4 py-4 border-b border-border",
    "bs-cart-image-placeholder":"w-24 h-24 rounded-lg bg-muted flex items-center justify-center text-muted-foreground text-xs shrink-0",
    "bs-cart-item-name":"font-semibold text-foreground",
    "bs-cart-item-price":"text-sm text-muted-foreground mt-1",
    "bs-qty":"inline-flex items-center border border-border rounded-lg overflow-hidden mt-3",
    "bs-remove":"text-sm text-muted-foreground hover:text-destructive underline underline-offset-4",
    "bs-line-total":"text-right text-base font-semibold text-foreground ml-auto",
    "bs-summary":"sticky top-4 lg:col-span-1",
    "bs-summary-line":"flex justify-between gap-3 text-sm py-2 text-muted-foreground",
    "bs-summary-total":"flex justify-between border-t border-border pt-4 mt-3 text-lg font-semibold text-foreground",
    "bs-checkout-form":"space-y-5 pt-6 mt-6 border-t border-border",
    "bs-fields":"grid grid-cols-1 sm:grid-cols-2 gap-4",
    "bs-field":"flex flex-col gap-2 text-sm font-medium text-foreground",
    "bs-choice":"flex items-center gap-2 text-sm text-foreground my-3",
    "bs-bank":"bg-accent/20 border border-border rounded-lg p-4 text-sm leading-relaxed my-4",
    "bs-muted":"text-xs text-muted-foreground leading-relaxed",
    "bs-primary-btn":"inline-flex items-center justify-center gap-2 rounded-sm text-sm font-medium h-11 px-5 w-full bg-primary text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50",
    "bs-notice":"hidden rounded-lg bg-accent/20 text-accent-foreground text-sm p-3 my-4",
    "bs-footer":"bg-background border-t border-border mt-16",
    "bs-footer-grid":"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 py-12",
    "bs-footer-brand":"text-2xl tracking-tight text-foreground font-semibold mb-3",
    "bs-footer-bottom":"py-6 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground",
    "bs-loading":"py-20 text-center text-muted-foreground",
    "bs-toast":"fixed z-50 bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-foreground text-background px-5 py-3 text-sm font-medium shadow-lg transition-all",
    "bs-overlay":"fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4",
    "bs-modal":"w-full max-w-lg max-h-[90vh] overflow-auto rounded-xl border bg-card text-card-foreground shadow-2xl p-6"
  };
  const themeMarkup = html => String(html)
    .replace(/class="([^"]*)"/g, (_, value) => {
      const tokens = value.split(/\s+/).filter(Boolean);
      const utilities = tokens.filter(token => !(token === 'bs-panel' && tokens.includes('bs-summary'))).map(token => bloomClasses[token]).filter(Boolean);
      return 'class="' + value + (utilities.length ? ' ' + utilities.join(' ') : '') + '"';
    })
    .replace(/<input(?![^>]*\bclass=)([^>]*)>/gi, (tag, attrs) => /type="(file|radio|checkbox|hidden)"/i.test(attrs) ? tag : '<input class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" ' + attrs + '>')
    .replace(/<textarea(?![^>]*\bclass=)([^>]*)>/gi, '<textarea class="min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" $1>')
    .replace(/<select(?![^>]*\bclass=)([^>]*)>/gi, '<select class="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" $1>')
    .replace(/<button(?![^>]*\bclass=)([^>]*)>/gi, '<button class="inline-flex items-center justify-center gap-2 rounded-sm text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50" $1>')
    .replace(/<h2(?![^>]*\bclass=)/gi, '<h2 class="text-xl font-semibold text-foreground mb-3"')
    .replace(/<h3(?![^>]*\bclass=)/gi, '<h3 class="text-lg font-semibold text-foreground mb-3"')
    .replace(/<ul>/gi, '<ul class="space-y-3 list-none p-0 m-0">')
    .replace(/(<nav\b[^>]*>)([\s\S]*?)(<\/nav>)/gi, (all, open, content, close) => open + content.replace(/<a(?![^>]*\bclass=)/gi, '<a class="relative py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200 text-gray-700 hover:bg-gray-100 hover:text-gray-900"') + close)
    .replace(/<a(?![^>]*\bclass=)/gi, '<a class="text-muted-foreground hover:text-foreground transition-colors"');
  const icon = name => {
    const paths = {
      search:'<circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path>',
      cart:'<circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>',
      menu:'<path d="M4 6h16M4 12h16M4 18h16"></path>',
      close:'<path d="m18 6-12 12M6 6l12 12"></path>',
      heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"></path>',
      eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle>',
      plus:'<path d="M12 5v14M5 12h14"></path>',
      minus:'<path d="M5 12h14"></path>',
      trash:'<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"></path>'
    };
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name] || "")+'</svg>';
  };
  const cartKey = "strap-store-cart-" + cfg.slug;
  let data = null, cart = {}, searchText = "", favourites = {};
  try { cart = JSON.parse(localStorage.getItem(cartKey) || "{}") || {}; } catch(e) {}
  try { favourites = JSON.parse(localStorage.getItem("strap-store-favs-" + cfg.slug) || "{}") || {}; } catch(e) {}
  const saveCart = () => localStorage.setItem(cartKey, JSON.stringify(cart));
  const saveFavs = () => localStorage.setItem("strap-store-favs-" + cfg.slug, JSON.stringify(favourites));
  const cartCount = () => Object.values(cart).reduce((n,v)=>n+(Number(v)||0),0);
  const cartRows = () => Object.entries(cart).map(([id,qty])=>({product:data.products.find(p=>p.id===id),qty:Number(qty)||0})).filter(x=>x.product&&x.qty>0);
  const total = () => cartRows().reduce((n,x)=>n+Number(x.product.price||0)*x.qty,0);
  const baseUrl = "/store/" + encodeURIComponent(cfg.slug);
  const toast = message => {
    let el = $("#bs-toast");
    if (!el) { el=document.createElement("div");el.id="bs-toast";el.className="bs-toast fixed z-50 bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-foreground text-background px-5 py-3 text-sm font-medium shadow-lg transition-all";document.body.appendChild(el); }
    el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2300);
  };
  const updateCount = () => { const el=$("#bs-cart-count");if(el)el.textContent=cartCount()>99?"99+":String(cartCount()); };
  const storeName = () => data.store.name || "Our Store";
  const settings = () => data.store.settings || {};
  const header = () => {
    const s=settings(), logo=validUrl(s.logoUrl);
    return '<div class="bs-topline">'+(s.announcement?safe(s.announcement):"Welcome to "+safe(storeName()))+'</div>'+
      '<header class="bs-header"><div class="bs-shell">'+
      '<div class="bs-header-inner"><a class="bs-brand" href="'+baseUrl+'">'+(logo?'<img src="'+safe(logo)+'" alt="">':'')+'<span>'+safe(storeName())+'</span></a>'+
      '<nav class="bs-nav" aria-label="Store navigation"><a href="'+baseUrl+'" aria-current="'+(!cfg.product?'page':'false')+'">Shop</a><a href="#bs-footer">Contact</a></nav>'+
      '<label class="bs-search">'+icon("search")+'<input id="bs-search" type="search" placeholder="Search products..." value="'+safe(searchText)+'" aria-label="Search products"></label>'+
      '<div class="bs-actions"><button class="bs-icon-btn bs-menu-btn" id="bs-menu" aria-label="Open menu">'+icon("menu")+'</button><button class="bs-icon-btn" id="bs-search-open" aria-label="Search">'+icon("search")+'</button><button class="bs-icon-btn" id="bs-cart-open" aria-label="Shopping cart">'+icon("cart")+'<span class="bs-count" id="bs-cart-count">'+cartCount()+'</span></button></div></div>'+
      '<div class="bs-mobile-search" id="bs-mobile-search" hidden><label class="bs-search" style="display:block;max-width:none">'+icon("search")+'<input id="bs-search-mobile" type="search" placeholder="Search products..." value="'+safe(searchText)+'"></label></div>'+
      '<nav class="bs-mobile-nav" id="bs-mobile-nav"><a href="'+baseUrl+'">Shop</a><a href="#bs-footer">Contact</a></nav></div></header>';
  };
  const footer = () => {
    const s=settings();
    return '<footer class="bs-footer" id="bs-footer"><div class="bs-shell"><div class="bs-footer-grid">'+
      '<div class="lg:col-span-2"><div class="bs-footer-brand">'+safe(storeName())+'</div><p>'+safe(s.description || "Discover our collection and shop directly from our store.")+'</p></div>'+
      '<div><h3>Shop</h3><ul><li><a href="'+baseUrl+'">All products</a></li><li><a href="'+baseUrl+'#bs-products">Browse collection</a></li></ul></div>'+
      '<div><h3>Customer care</h3><ul>'+(s.email?'<li><a href="mailto:'+safe(s.email)+'">'+safe(s.email)+'</a></li>':'')+(s.phone?'<li><a href="tel:'+safe(s.phone)+'">'+safe(s.phone)+'</a></li>':'')+(s.address?'<li>'+safe(s.address)+'</li>':'')+'<li><a href="/">Seller sign in</a></li></ul></div>'+
      '<div><h3>Information</h3><ul><li>Delivery fee: '+money(s.deliveryFee||0,data.store.currency)+'</li><li>Secure order submission</li><li>Powered by Strap</li></ul></div>'+
      '</div><div class="bs-footer-bottom"><span>© '+new Date().getFullYear()+' '+safe(storeName())+'. All rights reserved.</span><p class="text-xs text-muted-foreground mt-2">Template by <a class="font-semibold hover:text-primary" href="https://github.com/bloomtpl" target="_blank" rel="noopener noreferrer">Bloomtpl</a> · Distributed by <a class="font-semibold hover:text-primary" href="https://themewagon.com" target="_blank" rel="noopener noreferrer">ThemeWagon</a></p></div><span>Storefront powered by <a href="/">Strap</a></span></div></div></footer>';
  };
  const productCard = p => {
    const image=validUrl(p.image_url), fav=!!favourites[p.id];
    return '<article class="bs-card"><div class="bs-card-media"><a class="bs-card-image-link" href="'+baseUrl+'/product/'+encodeURIComponent(p.slug)+'">'+
      (image?'<img class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" src="'+safe(image)+'" alt="'+safe(p.title)+'">':'<div class="bs-no-image">Image not available</div>')+
      '</a><span class="bs-quick"><button type="button" data-quick="'+safe(p.id)+'">'+icon("eye")+' Quick view</button></span></div>'+
      '<button class="bs-fav '+(fav?'active':'')+'" data-fav="'+safe(p.id)+'" aria-label="'+(fav?'Remove from':'Add to')+' favourites">'+icon("heart")+'</button>'+
      '<div class="bs-card-body">'+(p.category?'<div class="bs-category">'+safe(p.category)+'</div>':'')+
      '<a class="bs-card-title" href="'+baseUrl+'/product/'+encodeURIComponent(p.slug)+'">'+safe(p.title)+'</a>'+
      '<div class="bs-price">'+money(p.price,data.store.currency)+'</div>'+
      '<button class="bs-add" data-add="'+safe(p.id)+'">Add to cart</button></div></article>';
  };
  const productPage = p => {
    const s=settings(), image=validUrl(p.image_url);
    return '<div class="bs-shell"><section class="bs-product"><div class="bs-product-image">'+(image?'<img class="w-full h-auto max-h-[500px] object-cover rounded-xl" src="'+safe(image)+'" alt="'+safe(p.title)+'">':'<div class="bs-no-image">Image not available</div>')+'</div>'+
      '<div class="bs-product-info"><div class="bs-breadcrumb"><a href="'+baseUrl+'">Home</a><span>/</span><a href="'+baseUrl+'">Shop</a><span>/</span><span>'+safe(p.title)+'</span></div>'+
      (p.category?'<div class="bs-category">'+safe(p.category)+'</div>':'')+'<h1 class="text-3xl lg:text-4xl font-bold text-foreground mb-4">'+safe(p.title)+'</h1><div class="bs-price">'+money(p.price,data.store.currency)+'</div>'+
      '<p class="bs-product-desc">'+safe(p.description||"Contact the store for more information about this product.")+'</p>'+
      '<button class="bs-add" data-add="'+safe(p.id)+'">Add to cart</button><div class="bs-product-meta"><span>Store: '+safe(storeName())+'</span>'+(p.sku?'<span>SKU: '+safe(p.sku)+'</span>':'')+'<span>Orders are submitted securely to the seller.</span></div>'+
      '</div></section><div class="bs-section-head"><div><h2>You may also like</h2><p>Explore more from this store</p></div><a class="bs-text-link" href="'+baseUrl+'">View all products</a></div>'+
      '<div class="bs-grid">'+data.products.filter(x=>x.id!==p.id).slice(0,3).map(productCard).join("")+'</div></div>';
  };
  const cartPage = () => {
    const rows=cartRows(), fee=Number(settings().deliveryFee)||0, sub=total(), sum=sub+fee;
    const items=rows.map(x=>'<div class="bs-cart-row">'+(validUrl(x.product.image_url)?'<img class="w-24 h-24 rounded-lg object-cover bg-muted shrink-0" src="'+safe(validUrl(x.product.image_url))+'" alt="'+safe(x.product.title)+'">':'<div class="bs-cart-image-placeholder">No image</div>')+'<div><p class="bs-cart-item-name">'+safe(x.product.title)+'</p><div class="bs-cart-item-price">'+money(x.product.price,data.store.currency)+' each</div><div class="bs-qty"><button data-qty="'+safe(x.product.id)+'" data-delta="-1" aria-label="Decrease quantity">−</button><span>'+x.qty+'</span><button data-qty="'+safe(x.product.id)+'" data-delta="1" aria-label="Increase quantity">+</button></div></div><div class="bs-line-total">'+money(x.product.price*x.qty,data.store.currency)+'<br><button class="bs-remove" data-remove="'+safe(x.product.id)+'">Remove</button></div></div>').join("");
    return '<div class="bs-shell bs-cart-page"><div class="bs-cart-head"><div><h1 class="text-3xl font-bold text-foreground">Shopping Cart</h1><p>'+cartCount()+' '+(cartCount()===1?'item':'items')+' in your cart</p></div><a class="bs-text-link" href="'+baseUrl+'">← Continue shopping</a></div>'+
      (rows.length?'<div class="bs-cart-layout"><section class="bs-panel"><h2 class="text-lg font-semibold text-foreground">Cart items</h2>'+items+'<button class="bs-remove" id="bs-clear-cart">Clear all items</button></section>'+
      '<aside class="bs-panel bs-summary"><h2 class="text-lg font-semibold text-foreground">Order summary</h2><div class="bs-summary-line"><span>Subtotal ('+cartCount()+' items)</span><strong>'+money(sub,data.store.currency)+'</strong></div><div class="bs-summary-line"><span>Delivery fee</span><strong>'+money(fee,data.store.currency)+'</strong></div><div class="bs-summary-line bs-summary-total"><span>Total</span><strong>'+money(sum,data.store.currency)+'</strong></div>'+
      '<form id="bs-checkout" class="bs-checkout-form"><h3>Delivery details</h3><div class="bs-fields">'+
      '<label class="bs-field">Full name<input name="buyer_name" required minlength="2" maxlength="120"></label><label class="bs-field">Phone number<input name="buyer_phone" required minlength="7" maxlength="40"></label>'+
      '<label class="bs-field">Email (optional)<input name="buyer_email" type="email" maxlength="160"></label><label class="bs-field">City<input name="delivery_city" maxlength="100"></label>'+
      '<label class="bs-field">State / region<input name="delivery_region" maxlength="100"></label><label class="bs-field wide">Delivery address<textarea name="delivery_address" required minlength="5" maxlength="300"></textarea></label>'+
      '<label class="bs-field wide">Delivery note<textarea name="delivery_note" maxlength="500"></textarea></label></div><h3 style="margin-top:20px">Payment option</h3>'+
      '<label class="bs-choice"><input type="radio" name="payment_method" value="bank_transfer" checked> Bank Transfer</label><label class="bs-choice"><input type="radio" name="payment_method" value="pay_on_delivery"> Pay on Delivery</label>'+
      '<div class="bs-bank" id="bs-bank"></div><div id="bs-proof"><div class="bs-fields"><label class="bs-field wide">Transfer receipt (JPG, PNG, WebP or PDF)<input type="file" name="proof" accept="image/jpeg,image/png,image/webp,application/pdf"></label>'+
      '<label class="bs-field">Sender name<input name="sender_name" maxlength="120"></label><label class="bs-field">Transfer reference<input name="transfer_reference" maxlength="120"></label>'+
      '<label class="bs-field wide">Payment note<textarea name="payment_note" maxlength="500"></textarea></label></div></div><p class="bs-muted">Transfers are checked manually by the seller. Strap does not collect card payments or verify transfers automatically.</p>'+
      '<button class="bs-primary-btn" type="submit">Place order</button></form></aside></div>':'<div class="bs-panel bs-empty"><strong>Your cart is empty</strong>Looks like you have not added anything yet.<p><a class="bs-text-link" href="'+baseUrl+'">Continue shopping</a></p></div>')+'</div>';
  };
  const render = () => {
    const selected=data.products.find(p=>p.slug===cfg.product);
    const isCart=location.hash==="#cart";
    let content;
    if(isCart) content=cartPage();
    else if(selected) content=productPage(selected);
    else {
      const s=settings();
      const filtered=data.products.filter(p=>(String(p.title||"")+" "+String(p.description||"")+" "+String(p.category||"")).toLowerCase().includes(searchText.toLowerCase()));
      content='<div class="bs-shell"><section class="bs-intro"><span class="bs-eyebrow">Welcome to '+safe(storeName())+'</span><h1 class="text-primary leading-tight text-4xl font-semibold tracking-tight text-balance lg:leading-[1.1] xl:text-5xl xl:tracking-tight">Discover the collection</h1><p class="text-foreground text-base max-w-3xl mx-auto text-balance sm:text-lg">'+safe(s.description||"Explore our latest products and place your order directly with us.")+'</p></section>'+
        (validUrl(s.bannerUrl)?'<div class="bs-banner"><img class="w-full h-auto max-h-72 object-cover" src="'+safe(validUrl(s.bannerUrl))+'" alt="'+safe(storeName())+'"></div>':'')+
        '<section class="bs-catalogue" id="bs-products"><div class="bs-section-head"><div><h2 class="text-xl font-semibold text-foreground">Our products</h2><p class="text-sm text-muted-foreground">'+filtered.length+' products available</p></div></div>'+
        '<div class="bs-grid">'+(filtered.length?filtered.map(productCard).join(""):'<div class="bs-empty"><strong>No products found</strong>Try a different search or check back soon.</div>')+'</div></section></div>';
    }
    app.innerHTML=themeMarkup(content);
    bind();
  };
  const showQuick = id => {
    const p=data.products.find(x=>x.id===id);if(!p)return;
    const modal=document.createElement("div");modal.className="bs-overlay fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4";modal.innerHTML=themeMarkup('<div class="bs-modal" role="dialog" aria-modal="true"><button type="button" id="bs-modal-close" style="float:right;border:0;background:none;font-size:23px;cursor:pointer" aria-label="Close">×</button><h2>'+safe(p.title)+'</h2><p>'+safe(p.description||"")+'</p><p><strong>'+money(p.price,data.store.currency)+'</strong></p><button class="bs-primary-btn" id="bs-modal-add">Add to cart</button><p><a href="'+baseUrl+'/product/'+encodeURIComponent(p.slug)+'">View full details</a></p></div>');
    document.body.appendChild(modal);$("#bs-modal-close",modal).onclick=()=>modal.remove();modal.addEventListener("click",e=>{if(e.target===modal)modal.remove()});$("#bs-modal-add",modal).onclick=()=>{add(p);modal.remove()};
  };
  const add = p => {if(!p)return;cart[p.id]=(Number(cart[p.id])||0)+1;saveCart();updateCount();toast("Added to cart");};
  const bind = () => {
    updateCount();
    const search=$("#bs-search"), mobileSearch=$("#bs-search-mobile");
    [search,mobileSearch].filter(Boolean).forEach(el=>{if(el.dataset.bound)return;el.dataset.bound="1";el.addEventListener("input",e=>{searchText=e.target.value;render();const a=$("#bs-search"),b=$("#bs-search-mobile");if(a)a.value=searchText;if(b)b.value=searchText;});});
    const menu=$("#bs-menu");if(menu&&!menu.dataset.bound){menu.dataset.bound="1";menu.onclick=()=>$("#bs-mobile-nav").classList.toggle("hidden");}
    const searchOpen=$("#bs-search-open");if(searchOpen&&!searchOpen.dataset.bound){searchOpen.dataset.bound="1";searchOpen.onclick=()=>{const m=$("#bs-mobile-search");m.hidden=!m.hidden;if(!m.hidden)$("#bs-search-mobile").focus()};}
    const cartOpen=$("#bs-cart-open");if(cartOpen&&!cartOpen.dataset.bound){cartOpen.dataset.bound="1";cartOpen.onclick=()=>{location.hash="cart";render();window.scrollTo(0,0)};}
    app.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>add(data.products.find(p=>p.id===b.dataset.add))));
    app.querySelectorAll("[data-quick]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();showQuick(b.dataset.quick)}));
    app.querySelectorAll("[data-fav]").forEach(b=>b.addEventListener("click",()=>{favourites[b.dataset.fav]=!favourites[b.dataset.fav];saveFavs();b.classList.toggle("active",!!favourites[b.dataset.fav])}));
    app.querySelectorAll("[data-qty]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.qty;cart[id]=Math.max(1,(Number(cart[id])||1)+Number(b.dataset.delta));saveCart();render()}));
    app.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{delete cart[b.dataset.remove];saveCart();render()}));
    const clear=$("#bs-clear-cart");if(clear)clear.onclick=()=>{cart={};saveCart();render()};
    const checkout=$("#bs-checkout");if(checkout)bindCheckout(checkout);
  };
  const bindCheckout = form => {
    const bank=settings().bankTransfer||{};
    const bankReady=!!(bank.bankName&&bank.accountNumber&&bank.accountName);
    const bankRadio=form.querySelector('[name="payment_method"][value="bank_transfer"]');
    if(!bankReady){bankRadio.disabled=true;form.querySelector('[name="payment_method"][value="pay_on_delivery"]').checked=true}
    const updatePayment=()=>{
      const method=form.querySelector('[name="payment_method"]:checked').value,isBank=method==="bank_transfer";
      $("#bs-bank").hidden=!isBank;$("#bs-proof").hidden=!isBank;
      $("#bs-bank").innerHTML=bankReady?'<strong>'+safe(bank.bankName)+'</strong><br>'+safe(bank.accountName)+'<br><strong>'+safe(bank.accountNumber)+'</strong><p>'+safe(bank.instructions||"Transfer to this account and upload your receipt below.")+'</p>':'Seller bank details are not configured yet. Choose Pay on Delivery or contact the seller.';
    };
    form.querySelectorAll('[name="payment_method"]').forEach(x=>x.addEventListener("change",updatePayment));updatePayment();
    form.addEventListener("submit",async e=>{
      e.preventDefault();const rows=cartRows();if(!rows.length)return toast("Your cart is empty");
      const fd=new FormData(form),method=fd.get("payment_method"),file=fd.get("proof");let proof=null;
      if(method==="bank_transfer"&&file&&file.size){
        if(file.size>3*1024*1024)return toast("Payment proof must be smaller than 3 MB");
        proof={name:file.name,type:file.type,data:await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(",")[1]);reader.onerror=reject;reader.readAsDataURL(file)})};
      }
      const payload={slug:cfg.slug,items:rows.map(x=>({id:x.product.id,qty:x.qty})),buyer_name:fd.get("buyer_name"),buyer_phone:fd.get("buyer_phone"),buyer_email:fd.get("buyer_email"),delivery_city:fd.get("delivery_city"),delivery_region:fd.get("delivery_region"),delivery_address:fd.get("delivery_address"),delivery_note:fd.get("delivery_note"),payment_method:method,proof,sender_name:fd.get("sender_name"),transfer_reference:fd.get("transfer_reference"),payment_note:fd.get("payment_note")};
      const btn=form.querySelector('button[type="submit"]');btn.disabled=true;btn.textContent="Submitting…";
      try{
        const response=await fetch("/api/storefront/order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)}),result=await response.json();
        if(!response.ok||!result.ok)throw new Error(result.msg||"Order could not be placed");
        cart={};saveCart();app.innerHTML='<div class="bs-shell bs-cart-page"><section class="bs-panel bs-empty"><strong>Order received</strong><p>Your order #'+safe(result.order.order_number)+' has been sent to the seller.</p><p>'+(method==="bank_transfer"?"The seller will manually review your payment proof or transfer details.":"You selected Pay on Delivery.")+'</p><a class="bs-text-link" href="'+baseUrl+'">Continue shopping</a></section></div>';
        history.replaceState(null,"",baseUrl);updateCount();window.scrollTo(0,0);
      }catch(err){toast(err.message||"Please try again");btn.disabled=false;btn.textContent="Place order"}
    });
  };
  const onHash=()=>{if(data){render();window.scrollTo(0,0)}};
  async function load(){
    const response=await fetch("/api/storefront/public?slug="+encodeURIComponent(cfg.slug)),result=await response.json();
    if(!response.ok||!result.ok)throw new Error(result.msg||"Store unavailable");
    data=result;const footerRoot=$("#bs-footer-root");if(footerRoot)footerRoot.innerHTML=themeMarkup(footer());document.title=(cfg.product?((data.products.find(p=>p.slug===cfg.product)||{}).title+" · "):"")+storeName();
    document.body.classList.add("bloom-store");
    render();window.addEventListener("hashchange",onHash);
  }
  load().catch(error=>{app.innerHTML='<div class="bs-shell bs-loading"><h1>Store unavailable</h1><p>'+safe(error.message)+'</p></div>'});
})();