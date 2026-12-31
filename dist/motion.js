const mountMotion=(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 let gl,program,uniform,stop=()=>{};
 function init(){
  gl=canvas.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
  if(!gl)return;
  program=gl.createProgram();
  function shader(type,source){
   const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(program,s);gl.deleteShader(s)
  }
  shader(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv; void main(){uv=pos;gl_Position=vec4(pos,0.,1.);}');
  shader(gl.FRAGMENT_SHADER,`precision mediump float;
  varying vec2 uv;uniform vec3 phase;
  void main(){
    vec2 p=uv-phase.yz*.15;
    float t=phase.x;
    float f=p.y+.38*sin(p.x*2.3+t)+.22*cos(p.x*3.-t*.6)+.23*p.x;
    float silk=.5+.5*sin(f*6.+t+sin(f*4.2-t));
    float shine=pow(silk,5.);
    vec3 c=mix(vec3(.93,.77,.60),vec3(1.,.942,.852),.18+.34*silk+.42*shine);
    float stripe=abs(fract(f*52.+t)-.5);
    c+=vec3(.054,.046,.023)*(1.-smoothstep(.02,.16,stripe))*shine;
    gl_FragColor=vec4(c,1.);
  }`);
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('WebGL link failed');
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  uniform=gl.getUniformLocation(program,'phase');
 }
 function mount(){
  stop();stop=()=>{};
  const hero=document.querySelector('.campaign'),disc=hero?.querySelector('.sun');
  if(!disc||motion.matches)return;
  if(gl===undefined)try{init()}catch{gl=null}
  if(gl&&!gl.isContextLost())disc.append(canvas);
  let x=0,y=0,tx=0,ty=0,raf,last=-100;
  const move=e=>{if(e.pointerType!=='mouse')return;const r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1};
  const reset=()=>{tx=ty=0};
  function paint(ms){
   raf=requestAnimationFrame(paint);if(ms-last<32)return;last=ms;
   x+=(tx-x)*.11;y+=(ty-y)*.11;
   disc.style.translate=x*11+'px '+y*8+'px';
   if(!gl||gl.isContextLost())return;
   const w=Math.min(850,Math.ceil(disc.clientWidth*devicePixelRatio));
   if(canvas.width!==w){canvas.width=canvas.height=w;gl.viewport(0,0,w,w)}
   gl.uniform3f(uniform,ms*.00044,x,-y);gl.drawArrays(gl.TRIANGLES,0,3)
  }
  const watch=new IntersectionObserver(([entry])=>{cancelAnimationFrame(raf);if(entry.isIntersecting)raf=requestAnimationFrame(paint)});
  watch.observe(hero);hero.addEventListener('pointermove',move);hero.addEventListener('pointerleave',reset);
  stop=()=>{watch.disconnect();cancelAnimationFrame(raf);hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerleave',reset);disc.style.translate='';canvas.remove()}
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.remove()});
 canvas.addEventListener('webglcontextrestored',()=>{gl=undefined;mount()});
 motion.addEventListener?.('change',mount);
 return mount
})();
