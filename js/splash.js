/* Splash / layar pembuka: tampil seketika dan memudar setelah aplikasi siap */
/* Splash: tampil sekarang juga, tampil minimal ~1 detik agar animasi selesai, lalu memudar halus. */
/* v5.14.2: menu bawah disembunyikan selama splash (kelasnya dilepas bersamaan dengan splash memudar) */
try{document.documentElement.classList.add('ej-boot');setTimeout(function(){document.documentElement.classList.remove('ej-boot');},9000);}catch(e){}
window.__splashStart=(window.performance&&performance.now)?performance.now():0;
window.__splashMin=1350;
/* v5.18.7: logo tidak lagi berpindah atau mengecil. Di APK ia muncul di posisi, ukuran, dan warna yang sama dengan splash Android.
   Animasinya bisa dipilih di Tampilan > Animasi pembuka (disimpan di ej3-spl). Semua pilihan berangkat dari logo diam yang sama. */
(function(){
  var LIST=[['standar','Standar','Animasi yang sekarang: logo mengecil, lalu nama muncul'],['cincin','Cincin','Dua cincin memancar dari logo'],['kilat','Kilat','Petir menyala dan memercik'],['orbit','Orbit','Garis cahaya mengelilingi logo'],['lilin','Lilin trading','Grafik lilin naik di bawah nama'],['polos','Polos','Hanya nama aplikasi yang muncul']];
  /* lilin: [sumbu atas, badan atas, badan bawah, sumbu bawah, naik], satuan persen dari tinggi grafik, diukur dari dasar */
  var CANDLES=[[38,30,12,4,1],[46,38,30,22,1],[44,40,26,18,0],[58,52,27,22,1],[60,55,42,34,0],[72,66,43,38,1],[78,70,62,54,1],[76,72,58,52,0],[98,92,60,54,1]];
  var sp=document.getElementById('splash'),TPL=sp?sp.innerHTML:'';
  function pick(){var k='';try{k=localStorage.getItem('ej3-spl')||'';}catch(e){}return LIST.some(function(x){return x[0]===k;})?k:((window.EJ_DEF&&window.EJ_DEF.spl)||'standar');}
  function el(cls,parent){var d=document.createElement('div');d.className=cls;parent.appendChild(d);return d;}
  function extras(sp,anim){
    var i,x,c,mark=sp.querySelector('.sp-mark');
    if(anim==='kilat'&&mark){var r=el('sp-rays',mark);for(i=0;i<8;i++){x=document.createElement('i');x.style.setProperty('--a',(i*45+22)+'deg');r.appendChild(x);}}
    if(anim==='lilin'){var g=el('sp-candles',sp);g.setAttribute('aria-hidden','true');
      for(i=0;i<CANDLES.length;i++){c=CANDLES[i];x=document.createElement('i');x.className=c[4]?'up':'dn';
        x.style.cssText='--hi:'+c[0]+'%;--top:'+c[1]+'%;--bot:'+c[2]+'%;--lo:'+c[3]+'%;--i:'+i;g.appendChild(x);}}
  }
  function setup(sp,anim){
    sp.setAttribute('data-anim',anim);
    extras(sp,anim);
    var cap=window.Capacitor;
    var native=false; try{native=!!(cap&&cap.isNativePlatform&&cap.isNativePlatform());}catch(e){}
    var standalone=false; try{standalone=!!((window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone);}catch(e){}
    /* ukuran lingkaran = lingkaran di splash Android (64/108 x 288dp pada APK; 47,2% lebar layar pada PWA terpasang) */
    sp.style.setProperty('--sz',native?'170.7px':standalone?Math.min(innerWidth*0.4722,520).toFixed(1)+'px':'clamp(84px,25vw,104px)');
    /* splash Android berpusat di tengah layar penuh: samakan titik tengahnya */
    var d=(native||standalone)?(innerHeight-screen.height)/2:0;
    if(d<0&&d>-90)sp.style.setProperty('--dy',d.toFixed(1)+'px');
    if(native){
      /* warna lingkaran dan petir sama dengan yang dipakai gen-splash.js saat membuat splash Android */
      var root=document.documentElement,cs=getComputedStyle(root),v=function(n){return cs.getPropertyValue(n).trim();};
      var ac=v('--ej-pr'),ink=root.getAttribute('data-mode')==='dark'?v('--ej-cv'):v('--ej-ik'),ink0='';
      var lum=function(h){var c=[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)/255;}).map(function(x){return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);});return .2126*c[0]+.7152*c[1]+.0722*c[2];};
      var cr=function(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
      var hex=/^#[0-9a-f]{6}$/i;
      if(root.getAttribute('data-theme')==='custom'){var dk=root.getAttribute('data-mode')==='dark';ac=dk?'#F4F4F5':'#1C1D1F';ink0=dk?'#0B0B0C':'#FFFFFF';if(anim!=='standar'){sp.style.setProperty('--ej-spg',ac);sp.style.setProperty('--ej-spf',ink0);}}
      else if(hex.test(ac)&&hex.test(ink)){ink0=cr(ac,'#ffffff')<cr(ac,ink)?ink:'#ffffff';if(anim!=='standar'){sp.style.setProperty('--ej-spg',ac);sp.style.setProperty('--ej-spf',ink0);}}
      /* Standar: warna petir berubah halus dari warna splash Android ke warna biasanya, bukan berganti mendadak */
      if(anim==='standar'&&ink0)sp.style.setProperty('--spf0',ink0);
    }
    if(anim==='standar')morph(sp,native,standalone);
    return native;
  }
  /* Standar: animasi sebelum v5.18.7. Logo mulai dari lingkaran splash Android di tengah layar, lalu menyusut ke tempatnya. */
  function morph(sp,native,standalone){
    var mk=sp.querySelector('.sp-mark'); if(!mk||!mk.offsetParent)return;
    var lk=mk.offsetParent.getBoundingClientRect(),w=mk.offsetWidth; if(!w)return;   /* ukuran layout, tidak terpengaruh transform */
    var mx=lk.left+mk.offsetLeft+w/2,my=lk.top+mk.offsetTop+w/2;
    var size=native?170.7:Math.min(innerWidth*0.4722,520);
    var sy=innerHeight/2-my; if(native||standalone){var d=(innerHeight-screen.height)/2; if(d<0&&d>-90)sy+=d;}
    sp.style.setProperty('--ss',(size/w).toFixed(4));
    sp.style.setProperty('--sx',(innerWidth/2-mx).toFixed(1)+'px');
    sp.style.setProperty('--sy',sy.toFixed(1)+'px');
    if(native||standalone)sp.classList.add('sp-android');
    sp.classList.add('sp-morph');
  }
  window.__splashList=LIST;
  /* contoh layar penuh dari halaman Tampilan: tampil sekitar 2 detik, ketuk untuk menutup lebih cepat */
  window.__previewSplash=function(anim){
    if(!TPL||document.getElementById('splash'))return;
    var d=document.createElement('div');d.id='splash';d.setAttribute('aria-label','Contoh animasi pembuka');d.innerHTML=TPL;
    d.style.zIndex='100100'; /* di atas lembar pilihan Tampilan */
    var st=d.querySelector('.sp-status');if(st)st.parentNode.removeChild(st);
    document.body.appendChild(d);setup(d,anim);
    var done=function(){if(d.__going)return;d.__going=true;d.classList.add('sp-out');setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d);},400);};
    d.addEventListener('click',done);setTimeout(done,2200);
  };
  try{
    if(!sp)return;
    requestAnimationFrame(function(){ if(window.__splashAnimStart==null)window.__splashAnimStart=performance.now(); });
    if(setup(sp,pick())){
      /* APK 1.15.0: splash Android ditahan sampai halaman ini siap digambar, jadi tidak ada layar kosong di antaranya */
      var cap=window.Capacitor;
      try{var t=(cap.Plugins&&cap.Plugins.EjTheme)||(cap.registerPlugin&&cap.registerPlugin('EjTheme'));var r=t&&t.ready&&t.ready();if(r&&r.catch)r.catch(function(){});}catch(e){}
    }
  }catch(e){}
})();
window.__hideSplash=function(){
  var sp=document.getElementById('splash');
  if(!sp||sp.__going)return; sp.__going=true;
  sp.classList.add('sp-out');
  try{document.documentElement.classList.remove('ej-boot');}catch(e){}
  setTimeout(function(){if(sp&&sp.parentNode)sp.parentNode.removeChild(sp);},520);
};
