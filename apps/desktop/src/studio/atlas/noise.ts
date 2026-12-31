// The land's own dice, as the graphics chip throws them: the land (engine.ts) and the trees on it (forest.ts) must throw the same, or a tree would not stand where its dome was.
export const NOISE = `
uvec2 pcg(uvec2 v){ v=v*1664525u+1013904223u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; return v; }
vec2 h2(ivec2 p){ return vec2(pcg(uvec2(p+ivec2(8192))+uvec2(uint(seed)*7919u)))*(1./4294967295.); }
float gn(vec2 p){ ivec2 i=ivec2(floor(p)); vec2 f=fract(p), u=f*f*f*(f*(f*6.-15.)+10.); 
  float a=dot(h2(i)*2.-1.,f), b=dot(h2(i+ivec2(1,0))*2.-1.,f-vec2(1,0)), c=dot(h2(i+ivec2(0,1))*2.-1.,f-vec2(0,1)), d=dot(h2(i+ivec2(1,1))*2.-1.,f-vec2(1,1));
  return mix(mix(a,b,u.x),mix(c,d,u.x),u.y)*1.5; }
float fbm(vec2 p,int n){ float s=0.,a=.5; for(int i=0;i<n;i++){ s+=a*gn(p); p=mat2(1.62,1.18,-1.18,1.62)*p+17.3; a*=.5; } return s; }
float ridged(vec2 p,int n){ float s=0.,a=.5,w=1.; for(int i=0;i<n;i++){ float v=1.-abs(gn(p))*1.6; v=max(v,0.); v*=v; s+=a*v*w; w=clamp(v*1.4,0.,1.); p=mat2(1.6,1.2,-1.2,1.6)*p+9.1; a*=.5; } return s; }`;
