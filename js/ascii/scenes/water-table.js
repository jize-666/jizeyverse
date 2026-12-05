// Interlude · Water Table (PRD §6c): an underground river of light flowing sideways through a cave.
// Stalactites drip into the river (drop forms, falls, splashes, ripples); the river lights the cave wall.
// Sizes are in scene units (screen height = 1) so the picture holds at any character density.
import { h11 } from '../engine.js';

const SEG = 7; // stalactite slots per screen height

const stalL = k => (h11(k + 13) < .3 ? .15 : 1) * (.03 + .22 * h11(k + 3) ** 1.6);

export default {
  id: 'water-table',
  tint: [.2, .55, .6],
  still: new URL('../../../assets/ascii/water-table.webp', import.meta.url).href,

  // Up to 6 drips, from the longest stalactites on screen. Period and phase are fixed per stalactite.
  layout({ aspect }) {
    const segs = [];
    for (let k = 0; k < Math.ceil(aspect * SEG); k++) segs.push({ k, L: stalL(k) });
    segs.sort((a, b) => b.L - a.L);
    const drips = segs.filter((s, i) => i < 2 || s.L > .06).slice(0, 6).map(s => ({ k: s.k, P: 3 + 3 * h11(s.k + 19), o: h11(s.k + 23) }));
    const u = new Float32Array(24);
    drips.forEach((d, i) => u.set([d.k, d.P, d.o, 0], i * 4));
    return { drips, u };
  },

  uniforms(gl, loc, t, st) {
    gl.uniform4fv(loc('uD'), st.u); gl.uniform1i(loc('uN'), st.drips.length);
  },

  stats(t, fps, st) {
    let drips = 0, ripples = 0;
    for (const d of st.drips) {
      const k = t / d.P + d.o; drips += Math.floor(k);
      if ((t + d.o * d.P) % d.P < 1.6 && k >= 1) ripples++;
    }
    return `water table · drips ${drips} · ripples ${ripples} · flow +${(.8 + .06 * Math.sin(t * .7)).toFixed(2)} m/s · -40 m · ${fps} fps`;
  },

  glsl: `
uniform vec4 uD[6];uniform int uN;
const float SEG=${SEG}.;
float stalL(float k){return (h11(k+13.)<.3?.15:1.)*(.03+.22*pow(h11(k+3.),1.6));}
float ceilY(float x){
 float base=.08+.08*fbm(vec2(x*2.2,1.3));
 float k=floor(x*SEG),f=fract(x*SEG);
 float c=.3+.4*h11(k+7.),w=.14+.14*h11(k+5.);
 float s=max(0.,1.-abs(f-c)/w);
 return base+stalL(k)*pow(s,1.6);}
float surfY(float x,float t){return .585+.012*sin(x*2.1+1.)+.004*sin(x*7.3-t*1.2);}
float botY(float x){return .775+.05*fbm(vec2(x*2.6,7.3));}
float tipX(float k){return (k+.3+.4*h11(k+7.))/SEG;}

vec4 scene(vec2 cell,vec2 uv,float t){
 float x=uv.x,y=uv.y,cw=uCellUV.x;
 float cy=ceilY(x),sy=surfY(x,t),by=botY(x);
 float cn=fbm(vec2(x*3.2+t*.16,y*4.5-t*.06));
 float caus=smoothstep(.78,.97,1.-abs(cn*2.-1.));
 float r1=h21(cell*.91+4.2);
 float rip=0.;
 for(int i=0;i<6;i++){
  if(i>=uN)break;
  vec4 D=uD[i];float ct=mod(t+D.z*D.y,D.y);
  if(ct<1.6){
   float dx=tipX(D.x);
   float dist=length(vec2(x-dx,(y-surfY(dx,t))*3.2));
   rip+=exp(-pow((dist-(.015+ct*.15))/.011,2.))*pow(1.-ct/1.6,1.5);
  }
 }
 vec3 col=vec3(0.);float g=0.;
 if(y<cy){
  // ceiling rock, lit from below at its edge
  float d=cy-y;
  float tex=fbm(vec2(x*9.,y*9.))*.7+fbm(vec2(x*26.,y*26.))*.3;
  float rim=exp(-d*20.);
  col=mix(vec3(.06,.08,.11),vec3(.15,.24,.30),tex);
  col=col*(.7+.6*tex)+vec3(.14,.72,.70)*rim*(.2+.8*caus);
  float idx=floor(r1*2.+tex*4.);
  g=idx<1.?G_PCT:idx<2.?G_HASH:idx<3.?G_AT:idx<4.?G_AMP:idx<5.?G_N8:G_DOL;
  if(d<.008){
   float e=.004,sl=(ceilY(x+e)-ceilY(x-e))/(2.*e);
   float k=floor(x*SEG),f=fract(x*SEG),c=.3+.4*h11(k+7.);
   g=(stalL(k)>.05&&abs(f-c)<cw*SEG*1.2)?G_v:sl>.55?G_BS:sl<-.55?G_SL:G_DASH;
   col+=vec3(.10,.45,.45)*(.3+.7*caus);
  }
 } else if(y>by){
  // near bank: pebbles, lit by the river along the top
  float d=y-by;
  float tex=fbm(vec2(x*10.,y*10.)+5.);
  float peb=vn(vec2(x*34.,y*20.));
  float lit=exp(-d*11.);
  col=mix(vec3(.07,.07,.08),vec3(.19,.21,.23),tex);
  col=col*(.5+.5*lit)+vec3(.10,.58,.60)*lit*(.3+.6*caus);
  float k2=tex+.15*r1;
  g=peb>.74?G_O:peb>.62?G_o:k2>.6?G_HASH:k2>.5?G_PCT:k2>.42?G_COL:G_DOT;
  if(d<.008){
   float e=.004,sl=(botY(x+e)-botY(x-e))/(2.*e);
   g=sl>.55?G_BS:sl<-.55?G_SL:G_DASH;
   col+=vec3(.10,.50,.50)*.7;
  }
 } else if(y>sy){
  // the river: streaks flowing sideways, a white-hot core, ripples from the drips
  float cyy=mix(sy,by,.42)+.012*sin(x*1.7+t*.35);
  float core=exp(-pow((y-cyy)/.04,2.));
  float glow=exp(-pow((y-cyy)/.13,2.));
  float spd=.06+.17*core+.05*glow;
  float s=fbm(vec2((x-t*spd)*2.4,y*26.));
  float ss=smoothstep(.30,.76,s);
  float b=(.12+.45*glow+.62*core)*(.38+1.1*ss)+rip*.9+.25*smoothstep(.012,0.,y-sy);
  vec3 deep=vec3(.02,.09,.28),mid=vec3(.04,.36,.74),teal=vec3(.12,.82,.84),wht=vec3(.86,1.,1.);
  col=mix(deep,mid,smoothstep(.05,.35,b));
  col=mix(col,teal,smoothstep(.32,.66,b));
  col=mix(col,wht,smoothstep(.72,1.1,b));
  col*=.45+.75*min(b,1.2);
  g=b<.13?G_DOT:b<.27?G_DASH:b<.5?G_TIL:G_EQ;
  if(y-sy<.006||rip>.35)g=G_TIL;
  if(core+glow*.4>.35&&h21(cell+floor(t*9.)*1.37)>.994){g=G_STAR;col=wht;}
 } else {
  // cave wall, lit from the river below, with thin moving caustics and dark recesses
  float up=sy-y;
  float near=exp(-up*3.2);
  float tex=fbm(vec2(x*5.,y*7.)+2.);
  float rec=fbm(vec2(x*1.8+4.,y*2.4));
  float cn2=fbm(vec2(x*7.+t*.3,y*9.-t*.1));
  float cl=smoothstep(.86,.98,1.-abs(cn2*2.-1.))*smoothstep(.05,.75,near);
  float lit=.36+.9*near;
  col=mix(vec3(.17,.22,.29),vec3(.32,.52,.60),tex)*lit+vec3(.10,.62,.80)*cl*.9;
  float k2=tex+.18*r1;
  if(up<.009){g=r1<.5?G_o:G_DOT;col=vec3(.12,.58,.62)*(.65+.6*caus);}
  else if(rec<.29){g=r1<.4?G_DOT:r1<.7?G_COM:G_COL;col*=.55;}
  else if(cl>.4){g=r1<.5?G_COL:G_TIL;}
  else g=k2<.40?G_DOT:k2<.47?G_COM:k2<.53?G_COL:k2<.58?G_SEM:k2<.63?G_PLUS:k2<.7?G_PCT:G_HASH;
  // motes drifting up from the water, each a tiny glowing cluster
  vec2 q=uv+vec2(-.012,.022)*t;
  float S=.075;vec2 id=floor(q/S);
  if(h21(id+.71)>.62&&y>cy+.01&&rec>.29){
   vec2 p=(id+.15+.7*vec2(h21(id+1.3),h21(id+2.9)))*S+.006*vec2(sin(t*1.3+id.x*3.1),cos(t*1.1+id.y*2.3));
   float dd=length(q-p);
   float tw=.5+.5*sin(t*2.2+h21(id+5.)*6.28);
   if(dd<.0045){g=tw>.6?G_STAR:G_PLUS;col=vec3(.5,1.,.92)*(.45+.7*tw);}
   else if(dd<.008){g=G_DOT;col=mix(col,vec3(.4,.9,.85),(.35+.4*tw)*(1.-dd/.008));}
  }
 }
 // drips: a drop swells at the tip, falls, splashes
 for(int i=0;i<6;i++){
  if(i>=uN)break;
  vec4 D=uD[i];float P=D.y,ct=mod(t+D.z*P,P);
  float dx=tipX(D.x);
  if(abs(x-dx)>.08)continue;
  float tipY=ceilY(dx),sY=surfY(dx,t);
  bool here=abs(x-dx)<max(cw,.003);
  if(ct<.35){
   float a=ct/.35,hgt=.035*sin(a*3.1416)+.004;
   if(y<sY&&sY-y<hgt&&abs(x-dx)<.006+a*.04&&h21(cell+floor(t*24.))>.6){g=r1<.5?G_APO:G_DOT;col=vec3(.7,1.,1.)*(1.-a*.5);}
  } else if(ct>1.6&&ct<P-.55){
   float gr=(ct-1.6)/(P-.55-1.6);
   if(here&&y>tipY&&y<tipY+.004+.006*gr){g=gr>.6?G_o:G_DOT;col=vec3(.55,.95,1.)*(.35+.65*gr);}
  } else if(ct>=P-.55){
   float s=(ct-(P-.55))/.55,dy=tipY+(sY-tipY)*s*s,rel=dy-y;
   if(here&&abs(rel)<.005){g=G_BAR;col=vec3(.85,1.,1.);}
   else if(here&&rel>0.&&rel<.008+.035*s){g=G_APO;col=vec3(.4,.85,.95)*(.9-rel*12.);}
  }
 }
 return vec4(col,g);
}`
};
