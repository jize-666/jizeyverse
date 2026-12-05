// Dev-only calibration scene for the ASCII engine: brightness ramp, colour sweep and live noise.
export default {
  id: 'test-card',
  tint: [.3, .6, .65],
  glsl: `
vec4 scene(vec2 cell, vec2 uv, float t){
 float W=uGrid.x*uCellUV.x, u=uv.x/W;
 float n=fbm(vec2(uv.x*3.+t*.25,uv.y*3.-t*.12));
 float b=clamp(u*.75+(n-.45)*.9,0.,1.);
 float i=floor(b*9.99);
 float g=i<1.?G_DOT:i<2.?G_COL:i<3.?G_DASH:i<4.?G_EQ:i<5.?G_PLUS:i<6.?G_STAR:i<7.?G_HASH:i<8.?G_PCT:i<9.?G_AT:G_N8;
 vec3 col=mix(vec3(.06,.14,.22),vec3(.35,.95,.88),b)*(.35+.85*b);
 if(uv.y>.64&&uv.y<.8){col=(.55+.45*cos(6.2832*(u+vec3(0.,.33,.67))+t*.6))*(.5+.6*n);g=n>.5?G_HASH:G_PCT;}
 return vec4(col,g);
}`,
  stats: (t, fps) => `ascii engine · test card · ${fps} fps`
};
