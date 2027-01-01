/* PinkyShell: reuse Blueishell's rounded multi-bevel 3D crystal chassis.
   The existing PinkyShell app stays in its own live iframe, including all modals. */
(function(){
'use strict';
const T=window.THREE;
window.jyAttachPinkyPhysicalPhone=function(host,frame,back){
 let renderer=null,scene=null,camera=null,group=null,angle=0,phone=false,observer=null,resize=null,drag=null,raf=0,closed=false,brightness=7,sleeping=false,hudTimer=0,expanded=false,sceneName="",pendant=null,bounceAt=0,sugarSound=null;
 const bubbles=document.createElement('div');bubbles.className='jyPinkPhoneBubbles';bubbles.hidden=true;bubbles.setAttribute('aria-hidden','true');
 const bubbleLayout=[[8,16,12],[22,10,7],[80,13,22],[92,26,9],[5,41,18],[93,56,15],[9,78,11],[19,92,8],[75,83,21],[88,91,10],[53,8,10],[46,95,16]];
 for(let i=0;i<bubbleLayout.length;i++){const [x,y,size]=bubbleLayout[i],bubble=document.createElement('i');bubble.style.cssText='--x:'+x+'%;--y:'+y+'%;--size:'+size+'px;--delay:'+(-i*1.7)+'s;--duration:'+(12+i%4*2)+'s';bubbles.append(bubble)}host.prepend(bubbles);
 const stage=document.createElement('div');stage.className='jyPinkPhoneStage';stage.hidden=true;
 const keys=document.createElement('div');keys.className='jyPinkPhoneKeys';stage.append(keys);
 const specs=[{label:'屏幕亮度增加',side:-1,y:2.5,h:.55,delta:1},{label:'屏幕亮度减小',side:-1,y:1.5,h:.86,delta:-1},{label:'息屏或唤醒',side:1,y:1.18,h:.5}];
 const charmHit=document.createElement('button');charmHit.className='jyPinkCharmHit';charmHit.type='button';charmHit.hidden=true;charmHit.setAttribute('aria-label','拨动糖球海星吊坠');host.append(charmHit);
 const expand=document.createElement('button');expand.className='jyPinkExpand';expand.type='button';expand.hidden=true;host.append(expand);
 const hud=document.createElement('span');hud.className='jyPinkBrightness';hud.hidden=true;hud.setAttribute('role','status');
 const sleep=document.createElement('button');sleep.className='jyPinkPhoneSleep';sleep.hidden=true;sleep.type='button';sleep.textContent='✧ 轻触唤醒';sleep.setAttribute('aria-label','唤醒粉手机');
 host.insertBefore(stage,frame);host.append(hud,sleep);
 const style=document.createElement('style');style.textContent=`
 #jyPinkyFrameHost.jyPinkPhoneMode{background:radial-gradient(ellipse at 50% 47%,#c283ad44 0%,#4d275e99 35%,#120b27 77%)!important;overflow:hidden}
 #jyPinkyFrameHost.jyPinkPhoneMode .jyPinkyBack{top:max(10px,env(safe-area-inset-top));left:10px;z-index:7}
 .jyPinkPhoneBubbles{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
 .jyPinkPhoneBubbles[hidden]{display:none!important}
 .jyPinkPhoneBubbles i{position:absolute;left:var(--x);top:var(--y);width:var(--size);height:var(--size);border:1px solid #f8d0f066;border-radius:50%;background:radial-gradient(circle at 29% 24%,#fff9 0 6%,#f2b9ea33 12%,#a9d7f41a 46%,#99c2f20e 65%,#ffd4f266 100%);box-shadow:inset 0 0 3px #d5d8ff45,0 0 7px #ccade333;opacity:.62;animation:jyPinkBubbleDrift var(--duration) ease-in-out var(--delay) infinite alternate;will-change:transform,opacity}
 @keyframes jyPinkBubbleDrift{from{transform:translate3d(-3px,8px,0);opacity:.35}to{transform:translate3d(5px,-24px,0);opacity:.7}}
 @media(prefers-reduced-motion:reduce){.jyPinkPhoneBubbles i{animation:none;will-change:auto}}
 .jyPinkPhoneStage{position:absolute;inset:0;z-index:1;touch-action:none;overflow:hidden}
 .jyPinkPhoneStage canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block}
 .jyPinkyBack[hidden],.jyPinkPhoneStage[hidden],.jyPinkCharmHit[hidden],.jyPinkExpand[hidden],.jyPinkPhoneKeys [hidden],.jyPinkBrightness[hidden],.jyPinkPhoneSleep[hidden]{display:none!important}
 #jyPinkyFrameHost.jyPinkPhoneMode iframe{position:absolute;left:50%;top:50%;max-width:none;max-height:none;transform-origin:center center;z-index:2;border:none;border-radius:13%/7%;overflow:hidden;background:#261a40;box-shadow:0 0 0 1px #f8d3ed80;display:block}
 .jyPinkCharmHit{position:absolute;z-index:6;margin:0!important;padding:0!important;transform:translate(-50%,-50%);border:0!important;box-shadow:none!important;background:transparent!important;touch-action:manipulation;cursor:pointer;border-radius:15px}
 .jyPinkExpand{position:absolute;right:12px;top:max(10px,env(safe-area-inset-top));z-index:9;width:36px;height:36px;display:grid;place-items:center;margin:0!important;padding:6px!important;background:#382348d9!important;border:1px solid #f0c6e6!important;border-radius:12px;color:#ffe7f4;box-shadow:none!important}
 .jyPinkExpand svg{width:19px;height:19px}#jyPinkyFrameHost.jyPinkPhoneMode:not(.jyPinkPhoneExpanded) .jyPinkExpand{width:30px;height:30px;border-radius:9px;padding:5px!important;background:#795b97c9!important}#jyPinkyFrameHost.jyPinkPhoneExpanded .jyPinkExpand{left:auto!important;right:8px!important;top:5px!important;width:32px!important;height:32px!important;min-width:0!important;min-height:0!important;border-radius:10px;padding:5px!important;background:#382348ae!important}
 #jyPinkyFrameHost.jyPinkPhoneExpanded iframe{position:absolute!important;top:0!important;left:0!important;width:100%!important;height:100%!important;transform:none!important;filter:none!important;border-radius:0!important;box-shadow:none!important}
 #jyPinkyFrameHost.jyPinkPhoneExpanded .jyPinkyBack{top:10px}
 .jyPinkPhoneKeys{position:absolute;inset:0;pointer-events:none;z-index:5}
 .jyPinkPhoneKey{position:absolute;transform:translate(-50%,-50%);width:32px;min-width:0;padding:0!important;margin:0!important;border:0!important;background:transparent!important;box-shadow:none!important;pointer-events:auto;touch-action:manipulation}
 .jyPinkBrightness{position:absolute;z-index:8;left:50%;top:15%;transform:translateX(-50%);background:#3c254bde;border:1px solid #ffdbed;color:#fff0f8;padding:8px 14px;border-radius:14px;font-size:12px;white-space:nowrap}
 .jyPinkPhoneSleep{position:absolute;z-index:4;margin:0!important;padding:0!important;left:50%;top:50%;border:none;border-radius:13%/7%;background:radial-gradient(ellipse at center,#45263d,#160e26);color:#ffe6f1;box-shadow:none;font-size:15px;transform-origin:center center}
 .jyPinkFallback{position:absolute;border:2px solid #ffd3eb;border-radius:14%/8%;background:linear-gradient(145deg,#ffe7f2,#bb72ba 35%,#edc4eb 60%,#a967a8);box-shadow:0 0 20px #f6a7d4aa}
 `;host.append(style);
 try{const b=Number(localStorage.getItem('pinkyshell.screen.brightness'));if(b>=1&&b<=10)brightness=b}catch{}
 function contour(w,h,r){
  const out=[],corners=[[w/2-r,h/2-r,0],[-w/2+r,h/2-r,90],[-w/2+r,-h/2+r,180],[w/2-r,-h/2+r,270]];
  for(let k=0;k<4;k++){const [x,y,a]=corners[k];for(let j=0;j<=12;j++){const q=a*Math.PI/180+j*Math.PI/24;out.push([x+r*Math.cos(q),y+r*Math.sin(q)])}const end=out.at(-1),next=corners[(k+1)%4],q=next[2]*Math.PI/180,begin=[next[0]+r*Math.cos(q),next[1]+r*Math.sin(q)];for(let j=1;j<16;j++)out.push([end[0]+(begin[0]-end[0])*j/16,end[1]+(begin[1]-end[1])*j/16]);}return out;
 }
 function shapeFrom(points,Hole){const shape=Hole?new T.Path():new T.Shape();shape.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],points[i][1]);shape.closePath();return shape}
 function build(){
  if(renderer||!T)return;
  try{
   renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));stage.prepend(renderer.domElement);
   scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.1,100);camera.position.z=25;
   scene.add(new T.HemisphereLight(0xffeff8,0x754bab,1.4));let sun=new T.DirectionalLight(0xffe5d1,1.8);sun.position.set(5,10,8);scene.add(sun);let rim=new T.DirectionalLight(0xd8b4ff,1.0);rim.position.set(-5,-2,3);scene.add(rim);
   group=new T.Group();scene.add(group);
   // Exact rounded ring proportions from Blueishell; pearl rose and warm champagne palette.
   const rings=[[-.48,5.96,9.94,.87,0xd291bd],[-.45,6.04,10.03,.91,0xffe8f4],[-.38,6.14,10.13,.97,0xe5a2cf],[-.31,6.18,10.17,.99,0xffcce5],[-.23,6.16,10.15,.98,0xb963a4],[.17,6.16,10.15,.98,0xe996c9],[.27,6.18,10.17,.99,0xfff1f6],[.36,6.14,10.13,.97,0xefb9dc],[.46,6.06,10.05,.93,0xffead8],[.51,6.00,9.99,.89,0xf8d3e9]];
   const positions=[],colors=[],indices=[],N=contour(6.16,10.15,.98).length;
   const hueA=new T.Color(0xffe3f2),hueB=new T.Color(0xce9de8),hueC=new T.Color(0xffdfb8);
   for(let j=0;j<rings.length;j++){const [z,w,h,r,c]=rings[j];contour(w,h,r).forEach(([x,y],i)=>{positions.push(x,y-.06,.51+(z-.51)*.77);const c0=new T.Color(c),l=(1+Math.sin(y*.87+x*.43+z*3))/2;c0.lerp(hueA,.24*l).lerp(hueB,.20*(1-l)).lerp(hueC,.15*Math.pow(Math.max(0,Math.cos(y*1.3-z*2)),3));colors.push(c0.r,c0.g,c0.b);if(j>0){const a=(j-1)*N+i,b=(j-1)*N+(i+1)%N,c=j*N+(i+1)%N,d=j*N+i;indices.push(a,b,d,b,c,d)}})}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
   group.add(new T.Mesh(geo,new T.MeshPhongMaterial({color:0xffffff,vertexColors:true,shininess:115,specular:0xffdff0,emissive:0x582547,emissiveIntensity:.22,transparent:true,opacity:.9,side:T.DoubleSide})));
   for(const [z,w,h,r,c] of [[-.22,6.08,10.07,.94,0xffe7f0],[.34,6.15,10.14,.97,0xffdff7]]){const points=contour(w,h,r).map(([x,y])=>new T.Vector3(x,y-.06,z));group.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points,true),112,.018,5,true),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.7})))}
   // Layered front bevel: the same crystal family continues over the rim.
   const faceRings=[[5.59,9.47,.72,.54,0xf4d3ee],[5.66,9.55,.75,.558,0xfff1f8],[5.76,9.67,.80,.57,0xd98bbd],[5.91,9.88,.86,.55,0xffe0ed],[6.03,10.02,.91,.515,0xd487b6]];
   const fp=[],fc=[],fi=[];
   for(let j=0;j<faceRings.length;j++){const[w,h,r,z,c]=faceRings[j];contour(w,h,r).forEach(([x,y],i)=>{fp.push(x,y,z);const color=new T.Color(c),wave=.5+.5*Math.cos(y*.87+x*.6);color.lerp(hueA,.28*wave).lerp(hueC,.15*Math.pow(Math.max(0,Math.sin(y*.9+x*.3)),4));fc.push(color.r,color.g,color.b);if(j>0){const a=(j-1)*N+i,b=(j-1)*N+(i+1)%N,c=j*N+(i+1)%N,d=j*N+i;fi.push(a,d,b,b,d,c)}})}
   const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(fp,3));fg.setAttribute('color',new T.Float32BufferAttribute(fc,3));fg.setIndex(fi);fg.computeVertexNormals();group.add(new T.Mesh(fg,new T.MeshPhongMaterial({color:0xffffff,vertexColors:true,emissive:0x8b4a70,emissiveIntensity:.2,shininess:125,specular:0xfff9f5,side:T.DoubleSide})));
   const backPlate=new T.Mesh(new T.ShapeGeometry(shapeFrom(contour(5.96,9.94,.87))),new T.MeshPhongMaterial({color:0xcf8fbc,emissive:0x56304e,emissiveIntensity:.2,shininess:100,specular:0xfff3e3,opacity:.85,transparent:true,side:T.DoubleSide}));backPlate.position.z=-.26;group.add(backPlate);
   const sideMat=new T.MeshPhongMaterial({color:0xffe8ca,emissive:0xab6b83,emissiveIntensity:.32,shininess:120,specular:0xffecce,transparent:true,opacity:.95});
   for(const spec of specs){const sh=shapeFrom(contour(.065,spec.h,.031));const mesh=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.19,bevelEnabled:true,bevelSize:.024,bevelThickness:.02,bevelSegments:3,steps:1}),sideMat);mesh.position.set(spec.side*3.085,spec.y,.13);group.add(mesh);spec.mesh=mesh}
   // Reference: upper-right golden eyelet, pearl chain, fluffy spun sugar, bow and a rounded pink starfish.
   pendant=new T.Group();pendant.position.set(3.02,3.70,.45);pendant.scale.setScalar(1.16);group.add(pendant);
   const gold=new T.MeshPhongMaterial({color:0xffd9a5,emissive:0x886046,emissiveIntensity:.19,shininess:140,specular:0xfff6df});
   const rose=new T.MeshPhongMaterial({color:0xfbb3d9,emissive:0x72384f,emissiveIntensity:.10,shininess:26,specular:0xffe3ef});
   const pale=new T.MeshPhongMaterial({color:0xffd8ed,emissive:0x9b4e76,emissiveIntensity:.08,shininess:32,specular:0xfff3f8});
   const cream=new T.MeshPhongMaterial({color:0xffeef8,emissive:0xa06388,emissiveIntensity:.08,shininess:31,specular:0xffffff});
   const pearlMat=new T.MeshPhongMaterial({color:0xfad9ef,emissive:0x824b72,emissiveIntensity:.15,shininess:90,specular:0xfff6ff});
   function charmRing(x,y,z,r,rx=0,tube=.025){const m=new T.Mesh(new T.TorusGeometry(r,tube,8,24),gold);m.position.set(x,y,z);m.rotation.y=rx;pendant.add(m);return m}
   function puff(x,y,z,w,h,d,mat){const m=new T.Mesh(new T.SphereGeometry(1,18,14),mat);m.position.set(x,y,z);m.scale.set(w,h,d);pendant.add(m);return m}
   charmRing(.06,0,.025,.245,0,.043);charmRing(.17,-.245,.045,.075,Math.PI/4);
   puff(.24,-.39,.075,.075,.075,.063,gold);charmRing(.26,-.49,.06,.051,Math.PI/3);
   puff(.30,-.60,.075,.083,.083,.075,gold);charmRing(.32,-.71,.08,.05);
   puff(.35,-.84,.09,.115,.115,.105,pearlMat);charmRing(.36,-.98,.07,.05);
   // Clear rose candy bead, without an internal cord as requested.
   const beadCenter=new T.Vector3(.37,-1.29,.17);
   const beadMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,
     vertexShader:`varying vec3 normalV;varying vec3 viewV;void main(){vec4 p=modelViewMatrix*vec4(position,1.0);normalV=normalize(normalMatrix*normal);viewV=-p.xyz;gl_Position=projectionMatrix*p;}`,
     fragmentShader:`varying vec3 normalV;varying vec3 viewV;void main(){vec3 n=normalize(normalV),v=normalize(viewV);float f=pow(1.0-max(0.0,dot(n,v)),1.7);float hi=pow(max(0.0,dot(n,normalize(vec3(-.45,.65,1.0)))),58.0);float h2=pow(max(0.0,dot(n,normalize(vec3(.75,-.35,1.0)))),75.0);vec3 pink=mix(vec3(.96,.49,.72),vec3(1.,.89,.96),min(1.,.70*f+hi+h2));float alpha=clamp(.12+.62*f+.90*hi+.72*h2,0.,.96);gl_FragColor=vec4(pink,alpha);}`});
   const bead=new T.Mesh(new T.SphereGeometry(.37,40,32),beadMat);bead.position.copy(beadCenter);bead.renderOrder=8;pendant.add(bead);
   // A few fine refracted highlights inside the crystal, subtle enough to read as a transparent bead.
   const fleckMat=new T.MeshBasicMaterial({color:0xffe3ef,transparent:true,opacity:.42});
   for(const [x,y,z,r] of [[-.18,.11,.11,.035],[.16,-.10,.07,.025],[-.09,-.17,.01,.021],[.13,.18,.03,.017]]){const glint=new T.Mesh(new T.OctahedronGeometry(r),fleckMat);glint.position.copy(beadCenter).add(new T.Vector3(x,y,z));glint.rotation.set(.4,1.1,.7);pendant.add(glint)}
   charmRing(.37,-1.66,.08,.065);
   // Satin bow, two soft loops, knot, and tails below the cotton.
   const satin=new T.MeshPhongMaterial({color:0xf19bc9,emissive:0x9b4775,emissiveIntensity:.13,shininess:100,specular:0xffe3f2,side:T.DoubleSide});
   function bowShape(side){const sh=new T.Shape();sh.moveTo(0,0);sh.bezierCurveTo(side*.13,.13,side*.29,.13,side*.31,.045);sh.bezierCurveTo(side*.33,-.08,side*.13,-.055,0,0);sh.closePath();return sh}
   for(const side of [-1,1]){const loop=new T.Mesh(new T.ExtrudeGeometry(bowShape(side),{depth:.022,bevelEnabled:true,bevelSize:.014,bevelThickness:.012,bevelSegments:3,curveSegments:10,steps:1}),satin);loop.position.set(.37,-1.70,.19);pendant.add(loop);const tail=new T.Mesh(new T.BoxGeometry(.11,.23,.045),satin);tail.position.set(.37+side*.12,-1.83,.14);tail.rotation.z=side*.53;pendant.add(tail)}
   puff(.37,-1.70,.22,.09,.075,.06,pale);charmRing(.37,-1.87,.09,.065);
   // Five rounded starfish arms with pearly speckles (not a metallic star).
   const starShape=new T.Shape(),pts=[];
   for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2===0?.385:.175;pts.push([Math.cos(a)*r,Math.sin(a)*r]);}
   starShape.moveTo((pts[9][0]+pts[0][0])/2,(pts[9][1]+pts[0][1])/2);
   for(let i=0;i<10;i++){let j=(i+1)%10;starShape.quadraticCurveTo(pts[i][0],pts[i][1],(pts[i][0]+pts[j][0])/2,(pts[i][1]+pts[j][1])/2)}starShape.closePath();
   const starMat=new T.MeshPhongMaterial({color:0xf49fc4,emissive:0x8b365e,emissiveIntensity:.13,shininess:64,specular:0xffe9f2});
   const star=new T.Mesh(new T.ExtrudeGeometry(starShape,{depth:.105,bevelEnabled:true,bevelSize:.052,bevelThickness:.036,bevelSegments:4,curveSegments:12,steps:1}),starMat);star.position.set(.38,-2.16,.15);star.rotation.z=-.12;pendant.add(star);
   for(let k=0;k<5;k++){let a=Math.PI/2+k*2*Math.PI/5-.12;for(let j=0;j<2;j++){let r=.11+j*.10;puff(.38+Math.cos(a)*r,-2.16+Math.sin(a)*r,.305,.026-j*.005,.026-j*.005,.019,cream)}}puff(.38,-2.16,.305,.042,.042,.024,pearlMat);

  }catch(e){console.warn('Pinky 3D chassis unavailable',e);disposeGL()}
 }
 function disposeGL(){if(scene){const gs=new Set(),ms=new Set();scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material)});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose())}if(renderer){renderer.domElement.remove();renderer.dispose();renderer.forceContextLoss?.()}renderer=scene=camera=group=pendant=null;specs.forEach(x=>x.mesh=null)}
 function draw(){
  raf=0;if(!phone||closed||expanded)return;
  const w=host.clientWidth,h=host.clientHeight,u=Math.max(1,Math.min((w-14)/7.21,(h-60)/10.65)*.98),co=Math.cos(angle),centerOffset=-u*.33,shift=centerOffset+Math.sin(angle)*u*.51;
  const sw=5.6*u,sh=9.48*u,yShift=Math.min(20,h*.035);
  const transform='translate(-50%,-50%) translate('+shift+'px,'+yShift+'px) scaleX('+co+')';
  Object.assign(frame.style,{width:sw+'px',height:sh+'px',transform});
  const screenBox=frame.getBoundingClientRect(),hostBox=host.getBoundingClientRect();Object.assign(expand.style,{left:(screenBox.right-hostBox.left-38)+'px',top:(screenBox.top-hostBox.top+12)+'px',right:'auto'});
  Object.assign(sleep.style,{width:sw+'px',height:sh+'px',transform});
  const fac=brightness<=7?.4+.1*(brightness-1):1+.08*(brightness-7);
  frame.style.filter=brightness===7?'none':'brightness('+fac+')';
  if(renderer&&group){const dpr=Math.min(devicePixelRatio,1.5);if(renderer.domElement.width!==Math.floor(w*dpr)||renderer.domElement.height!==Math.floor(h*dpr)){renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)}Object.assign(camera,{left:-w/u/2,right:w/u/2,top:h/u/2,bottom:-h/u/2});camera.updateProjectionMatrix();group.position.set(centerOffset/u,-yShift/u,0);group.rotation.y=angle;if(pendant){let elapsed=bounceAt?(performance.now()-bounceAt)/1000:2;if(elapsed>1.15){bounceAt=0;elapsed=2}pendant.rotation.z=-.10*Math.sin(angle)+(bounceAt?.34*Math.exp(-elapsed*3.4)*Math.sin(elapsed*20):0);}renderer.render(scene,camera);group.updateMatrixWorld(true);camera.updateMatrixWorld(true);if(pendant){const point=new T.Vector3(.37,-1.35,.2).applyMatrix4(pendant.matrixWorld).project(camera);const cx=w*(point.x+1)/2,cy=h*(1-point.y)/2,fr=frame.getBoundingClientRect(),hr=host.getBoundingClientRect(),right=fr.right-hr.left;charmHit.hidden=expanded;const left=Math.max(right+2,cx-22),hitRight=Math.min(w-1,cx+23);Object.assign(charmHit.style,{left:((left+hitRight)/2)+'px',top:cy+'px',width:Math.max(20,hitRight-left)+'px',height:Math.max(54,2.0*u)+'px'});if(bounceAt)schedule()}for(const spec of specs){spec.el.hidden=spec.side===-1?angle<=.12:angle>=-.12;if(spec.el.hidden)continue;const p=new T.Vector3(spec.side*3.11,spec.y,.225).applyMatrix4(group.matrixWorld).project(camera);Object.assign(spec.el.style,{left:(w*(p.x+1)/2+spec.side*5)+'px',top:(h*(1-p.y)/2)+'px',height:Math.max(38,spec.h*u+8)+'px'});}}
  else {let f=stage.querySelector('.jyPinkFallback');if(!f){f=document.createElement('div');f.className='jyPinkFallback';stage.prepend(f)}Object.assign(f.style,{width:6.08*u+'px',height:10.04*u+'px',left:'50%',top:'50%',transform});specs.forEach(s=>s.el.hidden=true);charmHit.hidden=true}
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
 function setSleep(on){sleeping=on;sleep.hidden=!on;frame.style.visibility=on?'hidden':'';}
 sleep.onclick=()=>setSleep(false);
 charmHit.addEventListener('pointerdown',e=>e.stopPropagation());
 charmHit.onclick=e=>{e.preventDefault();e.stopPropagation();if(!phone||expanded||!pendant)return;bounceAt=performance.now();try{if(!sugarSound){sugarSound=new Audio('./pinkyshell/assets/water-drop-single.wav');sugarSound.preload='auto';sugarSound.volume=.55}sugarSound.currentTime=0;sugarSound.play().catch(()=>{})}catch{}schedule()};

 for(const spec of specs){const b=document.createElement('button');b.type='button';b.className='jyPinkPhoneKey';b.setAttribute('aria-label',spec.label);b.hidden=true;spec.el=b;keys.append(b);b.addEventListener('pointerdown',e=>e.stopPropagation());b.onclick=e=>{e.stopPropagation();if(spec.delta){brightness=Math.max(1,Math.min(10,brightness+spec.delta));try{localStorage.setItem('pinkyshell.screen.brightness',String(brightness))}catch{}hud.textContent='屏幕亮度 '+brightness+'/10';hud.hidden=false;clearTimeout(hudTimer);hudTimer=setTimeout(()=>hud.hidden=true,1100);schedule()}else setSleep(!sleeping)}}
 stage.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0)return;drag={x:e.clientX,angle,id:e.pointerId};stage.setPointerCapture(e.pointerId)});
 stage.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;angle=Math.max(-1,Math.min(1,drag.angle+(e.clientX-drag.x)*.009));schedule()});
 const end=e=>{if(drag?.id===e.pointerId)drag=null};stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);stage.addEventListener('lostpointercapture',end);
 function setExpanded(on){if(!phone)return;expanded=!!on;host.classList.toggle('jyPinkPhoneExpanded',expanded);stage.hidden=expanded;bubbles.hidden=expanded;charmHit.hidden=expanded;setSleep(false);hud.hidden=true;expand.setAttribute('aria-label',expanded?'退出全屏':'全屏阅读');expand.innerHTML=expanded?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>';try{if(expanded)delete frame.contentDocument.documentElement.dataset.pinkyPhysicalPhone;else frame.contentDocument.documentElement.dataset.pinkyPhysicalPhone='1'}catch{}if(!expanded){angle=0;draw()}}
 expand.onclick=()=>setExpanded(!expanded);
 function mode(on){if(closed||phone===on)return;phone=on;host.classList.toggle('jyPinkPhoneMode',on);stage.hidden=!on;bubbles.hidden=!on;expand.hidden=!on;charmHit.hidden=!on;
  if(on){angle=0;build();setExpanded(false)}else{expanded=false;host.classList.remove('jyPinkPhoneExpanded');try{delete frame.contentDocument.documentElement.dataset.pinkyPhysicalPhone}catch{}if(raf)cancelAnimationFrame(raf);raf=0;setSleep(false);hud.hidden=true;clearTimeout(hudTimer);frame.style.removeProperty('width');frame.style.removeProperty('height');frame.style.removeProperty('transform');frame.style.removeProperty('filter');disposeGL();stage.querySelector('.jyPinkFallback')?.remove()}}
 function sync(){try{let r=frame.contentDocument?.querySelector('#container[data-pinky-scene]');if(!r)return;const x=r.dataset.pinkyScene,prev=sceneName;sceneName=x;back.hidden=x!=='map3d';mode(r.dataset.pinkyPhoneOpen==='1'&&x!=='cover'&&x!=='map3d'&&!x.endsWith('-island'));if(phone&&expanded&&x==='main'&&prev!==x)setExpanded(false)}catch(e){console.warn('Pinky scene view',e)}}
 function watch(){observer?.disconnect();try{observer=new MutationObserver(sync);observer.observe(frame.contentDocument.documentElement,{attributes:true,attributeFilter:['data-pinky-scene','data-pinky-phone-open'],childList:true,subtree:true});sync()}catch{}}
 frame.addEventListener('load',watch);if(frame.contentDocument?.readyState!=='loading')watch();
 resize=new ResizeObserver(()=>{if(phone)schedule()});resize.observe(host);
 return ()=>{closed=true;observer?.disconnect();resize?.disconnect();frame.removeEventListener('load',watch);clearTimeout(hudTimer);if(raf)cancelAnimationFrame(raf);if(sugarSound){sugarSound.pause();sugarSound=null}disposeGL()};
};
})();
