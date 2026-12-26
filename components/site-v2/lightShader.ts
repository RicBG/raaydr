/*
 * The light field shader, copied byte for byte from prototype v0.21 (`site-prototype/main.js`, the
 * `LF` constant). Signed off, so it is ported and not tuned: change the prototype first, then this.
 * Uniforms: uR resolution, uC centre, uT time, uF size, uE hollow edge, uW strength, uK tint mix,
 * uX horizontal stretch, uTi tint colour, uP[10] and uL[10] the pointer trail.
 */
export const LIGHT_FRAGMENT = `precision highp float;uniform vec2 uR,uC;uniform float uT,uF,uE,uW,uK,uX;uniform vec3 uTi;uniform vec4 uP[10];uniform float uL[10];
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float fl(vec2 p,float k){return .5+.25*(sin(p.x*1.7+p.y*.9+k+1.35*sin(p.y*1.3-k*.6))+sin(p.y*1.9-p.x*1.1-k*.8+1.2*sin(p.x*1.5+k*.7)));}
float body(vec2 p,float i,float k,float rr){float a=k*(.42+.07*i)+i*1.31;vec2 c=vec2(cos(a),sin(a*1.17+i))*(.44+.14*sin(k*.5+i*2.));float b=a*.6+i;vec2 z=p-c;z=vec2(z.x*cos(b)+z.y*sin(b),z.y*cos(b)-z.x*sin(b));z*=vec2(1.,1.55+.35*sin(k*.6+i));float l=mix(smoothstep(-.95,.75,sin(k*(.85+.09*i)+i*2.4)),1.,.72);return exp(-dot(z,z)*rr)*l;}
void main(){vec2 fc=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);vec2 s=(fc-.5*uR)/uR.y,q=s-uC;float ht=0.;
 for(int i=0;i<10;i++){vec2 d=s-uP[i].xy;float g=exp(-dot(d,d)*16.)*uL[i];q-=uP[i].zw*g*.62;ht+=g*min(1.,length(uP[i].zw)*2.6);}
 ht=1.-exp(-ht*.9);float k=uT*.62;vec2 p=q/max(uF,.04);p.x*=uX;
 vec2 w=vec2(fl(p*1.1,k*.9),fl(p.yx*1.1+4.,-k*.8))-.5;p+=w*.62;w=vec2(fl(p*1.9+2.,k*1.2),fl(p.yx*1.9-3.,k))-.5;p+=w*.30;
 vec3 VI=vec3(.47,.25,1.),BL=vec3(.16,.46,1.),CY=vec3(.10,.82,.92),MA=vec3(1.,.22,.74),AM=vec3(1.,.56,.26);
 vec3 c=vec3(0.);float m=0.,b;b=body(p,0.,k,3.5)*1.1;c+=BL*b;m+=b;b=body(p,1.,k,4.0)*1.05;c+=CY*b;m+=b;b=body(p,2.,k,3.4)*1.1;c+=VI*b;m+=b;b=body(p,3.,k,3.7)*1.1;c+=MA*b;m+=b;b=body(p,4.,k,4.2)*1.0;c+=AM*b;m+=b;
 b=exp(-dot(p,p)*3.)*.34;c+=mix(VI,BL,.5+.5*sin(k))*b;m+=b;c/=max(m,.001);c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.42));
 float fd=fl(p*2.1+vec2(k*.25,0.),k*1.1),gone=smoothstep(.12,.52,fl(p*.95+vec2(6.,k*.2),k*.7));
 c=mix(c,uTi*(.72+.62*fd),uK);
 float A=(1.-exp(-(m+ht*.9)*2.1))*(1.-smoothstep(.72,1.75,length(q*vec2(uX,1.))/max(uF,.01)))*mix(.55,1.,gone)*(.74+.42*fd);A=max(A,ht*.8*uW);c*=.86+.42*fd*fd+ht*.55;c+=ht*ht*.22;
 float r=length(q)+(fl(q*2.4,k)-.5)*.10;if(uE>.001)A*=smoothstep(uE-.14,uE+.07,r);
 float g=h(fc+fract(uT*7.)*61.)-.5;gl_FragColor=vec4(clamp(c*A*uW+g*.045*smoothstep(0.,.12,A*uW),0.,1.),1.);}`;

export const FULLSCREEN_VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
