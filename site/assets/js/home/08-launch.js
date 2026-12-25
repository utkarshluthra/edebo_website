/* Edebo home: launch moment. A scanned face breaks into contour points and rebuilds as the launch date,
   with a live countdown. Switches itself to the "live" state at 00:00 IST on 1 Jan 2027.
   Loaded in order from index.html; uses the globals THREE, EDEBO, clamp and smooth. */
(function(){
  var AT=Date.parse('2027-01-01T00:00:00+05:30'),sec=document.getElementById('launch');if(!sec)return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var live=Date.now()>=AT,tickAt=-9,retarget=null;
  function two(n){return (n<10?'0':'')+n;}

  /* ---------- countdown ---------- */
  var cells={};[].slice.call(sec.querySelectorAll('[data-cd]')).forEach(function(c){cells[c.getAttribute('data-cd')]=c;});
  var mini=document.querySelectorAll('.js-launch-mini'),timer=null;
  function put(c,t){
    if(!c||c.getAttribute('data-v')===t)return;var first=!c.hasAttribute('data-v');c.setAttribute('data-v',t);
    var n=document.createElement('i');n.textContent=t;
    if(first||reduce){c.textContent='';c.appendChild(n);return;}
    var o=c.lastElementChild;[].slice.call(c.children).forEach(function(k){if(k!==o)k.remove();});
    o.className='out';n.className='in';c.appendChild(n);setTimeout(function(){if(o.parentNode)o.remove();},480);
  }
  function count(){
    var s=Math.ceil((AT-Date.now())/1000);
    if(s<=0){
      clearInterval(timer);
      if(!live){live=true;document.querySelectorAll('[data-when]').forEach(function(el){el.hidden=el.getAttribute('data-when')!=='live';});
        window.dispatchEvent(new Event('edebo:launch'));if(retarget)retarget();}
      return;
    }
    var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);
    put(cells.d,two(d));put(cells.h,two(h));put(cells.m,two(m));put(cells.s,two(s%60));
    [].forEach.call(mini,function(e){e.textContent=(d?d+(d===1?' day ':' days '):'')+two(h)+':'+two(m)+':'+two(s%60);});
    tickAt=performance.now()/1000;
  }
  if(!live){count();timer=setInterval(count,1000);document.addEventListener('visibilitychange',function(){if(!document.hidden)count();});}

  /* ---------- particles ---------- */
  var cv=document.getElementById('launchCanvas'),stage=cv.parentNode;
  function flat(){sec.classList.add('is-flat');}
  if(typeof THREE==='undefined'||typeof EDEBO==='undefined'){flat();return;}
  var gl;try{gl=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:false,powerPreference:'high-performance'});}catch(e){flat();return;}
  var N=innerWidth<760?9000:20000,scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,0.1,50),group=new THREE.Group();cam.position.z=7;scene.add(group);

  function facePoints(C){
    var S=C.segs,n=S.length/6,cum=new Float32Array(n),t=0,out=new Float32Array(N*3),i;
    for(i=0;i<n;i++){var q=i*6;t+=Math.hypot(S[q+3]-S[q],S[q+5]-S[q+2]);cum[i]=t;}
    for(i=0;i<N;i++){var r=Math.random()*t,a=0,b=n-1;while(a<b){var m=(a+b)>>1;if(cum[m]<r)a=m+1;else b=m;}
      var k=Math.random(),p=a*6;out[i*3]=S[p]+(S[p+3]-S[p])*k;out[i*3+1]=S[p+1];out[i*3+2]=S[p+2]+(S[p+5]-S[p+2])*k;}
    return out;
  }
  /* the word as an extruded solid, cut into the same horizontal contour slices as the face */
  function wordPoints(txt){
    var c=document.createElement('canvas'),x=c.getContext('2d'),W=c.width=1000,H=c.height=360;
    x.font='700 300px Outfit, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';if('letterSpacing' in x)x.letterSpacing='14px';
    var w=x.measureText(txt).width;if(w>960)x.font='700 '+Math.floor(300*960/w)+'px Outfit, sans-serif';
    x.fillText(txt,W/2,H/2+12);
    var D=x.getImageData(0,0,W,H).data,rows=[],edge=[],y,xx;
    function on(a,b){return a>=0&&b>=0&&a<W&&b<H&&D[(b*W+a)*4+3]>128;}
    for(y=2;y<H;y+=7)for(xx=0;xx<W;xx++)if(on(xx,y)){rows.push(xx,y);if(!on(xx-3,y)||!on(xx+3,y))edge.push(xx,y);}
    var out=new Float32Array(N*3),sc=4.3/W,dp=0.2;
    for(var i=0;i<N;i++){
      var side=Math.random()<0.34&&edge.length,L=side?edge:rows,j=Math.floor(Math.random()*L.length/2)*2;
      out[i*3]=(L[j]+Math.random()-W/2)*sc;out[i*3+1]=(H/2-L[j+1])*sc;
      out[i*3+2]=side?(Math.random()*2-1)*dp:(Math.random()<0.9?dp:-dp);
    }
    return out;
  }
  function start(E){
    var geo=new THREE.BufferGeometry(),A=facePoints(E.C),R=new Float32Array(N*4),i;
    for(i=0;i<R.length;i++)R[i]=Math.random();
    geo.setAttribute('position',new THREE.BufferAttribute(A,3));
    geo.setAttribute('aB',new THREE.BufferAttribute(wordPoints(live?'LIVE':'1 JAN'),3));
    geo.setAttribute('aR',new THREE.BufferAttribute(R,4));
    var U={uP:{value:reduce?1:0},uT:{value:0},uK:{value:9},uPx:{value:1},uBurst:{value:0}};
    var mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:[
      'attribute vec3 aB;attribute vec4 aR;uniform float uP,uT,uK,uPx,uBurst;varying vec3 vC;varying float vA;',
      'void main(){',
      ' float dl=0.42*(0.5-position.y/2.8)+0.12*aR.x;',
      ' float p=smoothstep(dl,dl+0.46,uP);',
      ' float fly=sin(3.14159*p);',
      ' vec3 q=mix(position,aB,p);',
      ' float an=aR.y*6.2832+uT*0.35+p*2.6;',
      ' q+=fly*vec3(cos(an)*(0.5+1.5*aR.z),(aR.w-0.5)*1.5,sin(an)*(0.5+1.5*aR.z));',
      ' q+=uBurst*normalize(aB+vec3(aR.x-0.5,aR.y-0.5,aR.z))*(0.6+2.4*aR.w);',
      /* each second sends a ripple out through the date */
      ' float rr=uK*4.2,rip=exp(-pow((length(aB.xy)-rr)*3.2,2.0))*exp(-uK*1.9)*p;',
      ' q.z+=rip*0.34;',
      /* a scan line keeps passing over whatever the points have formed */
      ' float sy=1.5-mod(uT*0.55,3.6),beam=exp(-pow((q.y-sy)*9.0,2.0));',
      ' vec4 mv=modelViewMatrix*vec4(q,1.0);gl_Position=projectionMatrix*mv;',
      ' gl_PointSize=uPx*(1.0+0.9*aR.z+1.6*beam+1.4*rip)*(7.0/-mv.z);',
      ' vec3 c=mix(vec3(0.49,0.27,0.95),vec3(0.70,0.60,0.99),clamp(p*0.6+0.35*aR.w,0.0,1.0));',
      ' vC=mix(c,vec3(1.0),clamp(beam*0.8+rip*0.9,0.0,1.0));',
      ' vA=mix(0.5,0.42+0.3*smoothstep(-0.2,0.2,q.z),p)*(1.0-0.45*fly)*(1.0-uBurst*0.7);',
      '}'].join('\n'),
      fragmentShader:'varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-0.5);if(d>0.5)discard;gl_FragColor=vec4(vC,vA*smoothstep(0.5,0.2,d));}'});
    var pts=new THREE.Points(geo,mat);pts.frustumCulled=false;group.add(pts);
    var burst=0;
    retarget=function(){geo.setAttribute('aB',new THREE.BufferAttribute(wordPoints('LIVE'),3));burst=1;if(reduce)draw(0);};

    var w=0,h=0,fit=1;
    function size(){
      var r=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width||!r.height||(w===r.width&&h===r.height))return;w=r.width;h=r.height;
      gl.setPixelRatio(d);gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();U.uPx.value=(w<760?1.5:1.9)*d;
      fit=2*7*Math.tan(16*Math.PI/180)*cam.aspect;
      if(reduce)draw(0);
    }
    var mx=0,my=0,rx=0,ry=0,cur=0;
    if(!reduce)window.addEventListener('pointermove',function(e){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;},{passive:true});
    function draw(t){
      var top=sec.getBoundingClientRect().top,run=Math.max(1,sec.offsetHeight-innerHeight),want=reduce?1:clamp((-top/run+0.12)/0.82,0,1);
      cur+=(want-cur)*(reduce?1:0.09);U.uP.value=cur;U.uT.value=t;U.uK.value=live||reduce?9:t-tickAt;
      burst*=0.965;U.uBurst.value=burst<0.002?0:burst;
      var k=smooth(0.35,0.9,cur);
      rx+=(my*0.12-rx)*0.05;ry+=(mx*0.32-ry)*0.05;
      group.rotation.x=rx;group.rotation.y=ry+Math.sin(t*0.45)*(0.55*(1-k)+0.2*k);
      var word=Math.min(1.75,fit*0.9/4.3),face=Math.min(1.25,fit*0.9/2.2);
      group.scale.setScalar(face+(word-face)*k);
      gl.render(scene,cam);
    }
    size();window.addEventListener('resize',size,{passive:true});
    if('ResizeObserver' in window)new ResizeObserver(size).observe(stage);
    if(reduce){draw(0);return;}
    var on=false,raf=0;function loop(){if(!on){raf=0;return;}draw(performance.now()/1000);raf=requestAnimationFrame(loop);}
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){on=e[0].isIntersecting;if(on&&!raf)loop();}).observe(sec);else{on=true;loop();}
  }
  var font=document.fonts&&document.fonts.load?document.fonts.load('700 200px Outfit','1 JANLIVE'):Promise.resolve();
  var wait=new Promise(function(r){setTimeout(r,3000);});
  EDEBO.onReady(function(E){Promise.race([font,wait]).catch(function(){}).then(function(){try{start(E);}catch(e){console.error(e);flat();}});});
})();
