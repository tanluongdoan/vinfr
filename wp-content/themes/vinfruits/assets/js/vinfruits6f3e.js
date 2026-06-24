/* VinFruits — tương tác chrome: menu mobile + accordion (không phụ thuộc thư viện) */
(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }
  ready(function () {
    var btn = document.getElementById('vfMenuBtn');
    var panel = document.getElementById('vfMenuPanel');
    var close = document.getElementById('vfMenuClose');
    function openMenu() { if (panel) { panel.hidden = false; document.body.style.overflow = 'hidden'; if (btn) btn.setAttribute('aria-expanded', 'true'); } }
    function shutMenu() { if (panel) { panel.hidden = true; document.body.style.overflow = ''; if (btn) btn.setAttribute('aria-expanded', 'false'); } }
    if (btn) btn.addEventListener('click', openMenu);
    if (close) close.addEventListener('click', shutMenu);

    // Accordion trong menu mobile
    document.querySelectorAll('.mp-acc').forEach(function (a) {
      a.addEventListener('click', function () {
        var sub = a.nextElementSibling;
        if (!sub) return;
        var open = sub.classList.toggle('open');
        a.setAttribute('aria-expanded', open ? 'true' : 'false');
        var sp = a.querySelector('span');
        if (sp) sp.textContent = open ? '–' : '+';
      });
    });

    // Accordion footer (chỉ mobile)
    document.querySelectorAll('.foot-head').forEach(function (h) {
      h.addEventListener('click', function () {
        if (window.innerWidth > 768) return;
        var list = h.nextElementSibling;
        if (!list) return;
        var open = list.classList.toggle('open');
        var t = h.querySelector('.foot-toggle');
        if (t) t.textContent = open ? '–' : '+';
      });
    });

    // Mega menu (desktop): mở/đóng có độ trễ để vượt khoảng hở link→panel
    document.querySelectorAll('.has-mega').forEach(function (hm) {
      var timer;
      hm.addEventListener('mouseenter', function () { clearTimeout(timer); hm.classList.add('open'); });
      hm.addEventListener('mouseleave', function () { timer = setTimeout(function () { hm.classList.remove('open'); }, 200); });
    });

    // Product: bộ tăng/giảm số lượng
    document.querySelectorAll('.pdp-qty').forEach(function (q) {
      var input = q.querySelector('input');
      var minus = q.querySelector('.qminus'), plus = q.querySelector('.qplus');
      function clamp(v) { v = parseInt(v, 10) || 1; return Math.max(1, Math.min(99, v)); }
      if (minus) minus.addEventListener('click', function () { input.value = clamp(input.value) - 1 < 1 ? 1 : clamp(input.value) - 1; });
      if (plus) plus.addEventListener('click', function () { input.value = clamp(input.value) + 1; });
    });
    // Product: accordion mô tả
    document.querySelectorAll('.pdp-acc .h').forEach(function (h) {
      h.addEventListener('click', function () {
        var it = h.parentElement, open = it.classList.toggle('open');
        var sp = h.querySelector('span'); if (sp) sp.textContent = open ? '–' : '+';
      });
    });

    // Shop: nút lọc (mobile) mở/đóng sidebar
    var sf = document.getElementById('vfShopFilter'), aside = document.getElementById('vfShopAside');
    if (sf && aside) sf.addEventListener('click', function () { aside.classList.toggle('open'); });

    // Đóng menu khi chuyển về desktop
    window.addEventListener('resize', function () {
      if (window.innerWidth > 768 && panel && !panel.hidden) shutMenu();
    });
  });
})();

/* ===== Cart drawer + Gift modal (VinFruits) ===== */
(function(){
  function $(s,r){return (r||document).querySelector(s);}
  // Query tại thời điểm gọi (modal/drawer in ra ở wp_footer có thể sau script)
  function openDrawer(){var drawer=$('#vfDrawer');if(drawer){drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}}
  function closeDrawer(){var drawer=$('#vfDrawer');if(drawer){drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');document.body.style.overflow='';}}
  function openGift(){var gift=$('#vfGift');if(gift){gift.classList.add('open');gift.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}}
  function closeGift(){var gift=$('#vfGift');if(gift){gift.classList.remove('open');gift.setAttribute('aria-hidden','true');document.body.style.overflow='';}}
  document.addEventListener('click',function(e){
    if(e.target.closest('[data-vfdrawer-close]')){e.preventDefault();closeDrawer();}
    var cb=e.target.closest('.cartbtn'); if(cb){e.preventDefault();openDrawer();}
    if(e.target.closest('[data-vfgift-close]')){e.preventDefault();closeGift();}
    var card=e.target.closest('.vf-gift-card'); if(card){document.querySelectorAll('.vf-gift-card').forEach(function(c){c.classList.remove('sel');});card.classList.add('sel');}
    if(e.target.closest('.vf-gift-remove')){e.preventDefault();giftAjax('remove');}
    var go=e.target.closest('#vfGiftOpen'); if(go){e.preventDefault();openGift();}
    var ga=e.target.closest('#vfGiftAdd'); if(ga){e.preventDefault();giftAjax('add');}
    var gc=e.target.closest('#vfGiftCheckout'); if(gc){e.preventDefault();giftAjax('add').then(function(){window.location.href='checkout/index.html';});}
  });
  // Đếm ký tự lời chúc trong modal (delegation — modal in ở wp_footer)
  document.addEventListener('input',function(e){if(e.target&&e.target.id==='vfGiftMsg'){var c=$('#vfGiftCount');if(c)c.textContent='('+e.target.value.length+'/150)';}});
  if(window.jQuery){jQuery(document.body).on('added_to_cart',function(){openDrawer();});}
  // Simple product form → AJAX add → drawer
  document.querySelectorAll('form.pdp-add').forEach(function(form){
    form.addEventListener('submit',function(e){
      var pid=form.querySelector('[name=add-to-cart]'); if(!pid)return;
      e.preventDefault();
      var qty=(form.querySelector('[name=quantity]')||{}).value||1;
      var fd=new URLSearchParams(); fd.append('product_id',pid.value); fd.append('quantity',qty);
      fetch('indexb25e.html?wc-ajax=add_to_cart',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:fd.toString(),credentials:'same-origin'})
        .then(function(r){return r.json();}).then(function(res){
          if(res&&res.fragments&&window.jQuery){jQuery.each(res.fragments,function(k,v){jQuery(k).replaceWith(v);});jQuery(document.body).trigger('wc_fragments_refreshed');}
          openDrawer();
        }).catch(function(){form.submit();});
    });
  });
  function giftAjax(act){
    var sel=document.querySelector('.vf-gift-card.sel');
    var d=new URLSearchParams();
    d.append('action','vinfruits_gift'); d.append('act',act||'add');
    d.append('design',sel?sel.getAttribute('data-design'):'');
    d.append('greeting',($('#vfGiftGreeting')||{}).value||'');
    d.append('msg',($('#vfGiftMsg')||{}).value||'');
    d.append('from',($('#vfGiftFrom')||{}).value||'');
    var url=(window.VF&&VF.ajaxurl)||'/wp-admin/admin-ajax.php';
    return fetch(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:d.toString(),credentials:'same-origin'})
      .then(function(r){return r.json();}).then(function(res){
        if(res&&res.success&&res.data&&res.data.fragments&&window.jQuery){jQuery.each(res.data.fragments,function(k,v){jQuery(k).replaceWith(v);});}
        closeGift(); openDrawer();
      });
  }
})();

/* ===== Mobile: bottom-sheet (cửa hàng) + sticky add (sản phẩm) ===== */
(function(){
  function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn);}
  ready(function(){
    function openSheet(id){var s=document.getElementById(id);if(s){s.hidden=false;document.body.style.overflow='hidden';}}
    function closeSheets(){document.querySelectorAll('.vf-sheet').forEach(function(s){s.hidden=true;});document.body.style.overflow='';}
    document.addEventListener('click',function(e){
      var t=e.target.closest('[data-vfsheet]'); if(t){e.preventDefault();openSheet(t.getAttribute('data-vfsheet'));return;}
      if(e.target.closest('[data-vfsheet-close]')){e.preventDefault();closeSheets();}
    });
    document.addEventListener('keydown',function(e){if(e.key==='Escape')closeSheets();});
    // Sticky buy-bar: bấm "Thêm vào giỏ" -> kích hoạt nút thật trên trang
    var sb=document.querySelector('button.vf-pdp-sb-add');
    if(sb){sb.addEventListener('click',function(){
      var real=document.querySelector('form.pdp-add .pdp-addbtn, .pdp-varform .single_add_to_cart_button, form.cart button[type=submit]');
      if(real){real.scrollIntoView({block:'center'});real.click();}else{window.location.href='tel:0914411293';}
    });}
  });
})();
