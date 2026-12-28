// A spring at each stalk root follows the delayed gust. Project the gently
// tilting stems and leaf canopy into the same view as the stationary hills.
(()=>{
 const canvas=document.querySelector('#air'),photo=document.querySelector('#photo'),home=document.querySelector('#home');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const gl=canvas.getContext('webgl',{antialias:false,alpha:true,preserveDrawingBuffer:false});
 if(!gl)return;
 const program=gl.createProgram();
 function attach(type,code){
  const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader)
 }
 attach(gl.VERTEX_SHADER,`
 attribute vec2 p;
 uniform vec4 stem[10];
 uniform float time;
 varying vec2 uv;
 void main(){
   uv=p;
   vec2 world=p;
   float h=1.-p.y;
   float wind=sin(9.0*p.x-time*1.5)+0.4*sin(29.*p.x-time*2.7);
   float leaf=smoothstep(.57,.84,p.y)*h;
   world.x+=leaf*.011*wind;
   for(int i=0;i<10;i++){
     vec4 s=stem[i];
     float dx=(p.x-s.x)/s.z;
     float blend=(1.-smoothstep(.64,1.3,abs(dx)))*smoothstep(s.y-.08,s.y,p.y);
     float angle=s.w*blend;
     float lengthToRoot=h*.563;
     float radius=p.x-s.x;
     float x=radius*cos(angle)+lengthToRoot*sin(angle);
     float y=lengthToRoot*cos(angle)-radius*sin(angle);
     float z=lengthToRoot*angle*.16;
     world+=vec2(x/(1.+z)-radius,(lengthToRoot-y/(1.+z))*1.776);
   }
   gl_Position=vec4(world.x*2.-1.,1.-world.y*2.,0,1);
 }`);
 attach(gl.FRAGMENT_SHADER,`
 precision mediump float;
 uniform sampler2D scene;
 varying vec2 uv;
 void main(){gl_FragColor=texture2D(scene,uv);}`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
 gl.useProgram(program);
 const V=[],I=[],nx=144,ny=81;
 for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
   V.push(x/nx,y/ny);const k=x+y*(nx+1);
   if(x<nx&&y<ny)I.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1)
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 const stems=gl.getUniformLocation(program,'stem[0]'),time=gl.getUniformLocation(program,'time');
 const joints=grains.map(g=>({x:g.pos[0]/1672,level:(g.pos[1]-g.pos[3]*.54)/941,r:g.pos[2]/3100,angle:0,v:0}));
 const coords=new Float32Array(grains.length*4);
 let last=0;
 function draw(now){
   requestAnimationFrame(draw);
   if(home.hidden||reduce.matches||now-last<32)return;
   if(canvas.width!==1672){canvas.width=1672;canvas.height=941;gl.viewport(0,0,1672,941)}
   const dt=Math.min(.05,(now-last)*.001),t=now*.001;last=now;
   joints.forEach((s,i)=>{
     const f=t*1.4-s.x*6;
     const target=(.012*Math.sin(f)+.006*Math.sin(f*1.64+i)+.002*Math.cos(f*3.1))*(1+s.level*.45);
     s.v+=((target-s.angle)*19-s.v*5.6)*dt;s.angle+=s.v*dt;
     coords.set([s.x,s.level,s.r,s.angle],i*4);
   });
   gl.uniform4fv(stems,coords);gl.uniform1f(time,t);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0)
 }
 function init(){
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
   for(const flag of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,flag,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);
   if(gl.getError()===gl.NO_ERROR)requestAnimationFrame(draw)
 }
 reduce.onchange=()=>canvas.hidden=reduce.matches;reduce.onchange();
 if(photo.complete&&photo.naturalWidth)init();else photo.onload=init
})();
