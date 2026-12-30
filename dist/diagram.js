/* Top-down footprint. Two drawing units per centimetre on every model.
   Outer dimensions and usable belt are to scale, fittings are illustrative. */
function padDiagram(p) {
  const [l,w,bl,bw] = [...p.open.slice(0,2), ...p.belt].map(Number);
  if (![l,w,bl,bw].every(n => Number.isFinite(n) && n > 0) || l <= bl || w <= bw) return '';
  padDiagram.serial = (padDiagram.serial || 0) + 1;
  const id = 'pad-plan-' + padDiagram.serial + '-';
  const L = 2*l, W = 2*w, B = 2*bl, H = 2*bw;
  const x = Math.max(6, (L-B)*0.17), y = (W-H)/2, m = x+B+2;
  const folding = ['c2','a1','r2'].includes(p.id);
  const r = p.id === 'c2' ? 12 : p.id === '5l' ? 9 : 7;
  const tones = ({
    q2:['#616461','#323532'], q1:['#474946','#242522'],
    '5l':['#535a5e','#292d31'], c2:['#a2a6a7','#56595b'],
    a1:['#737779','#3b3e40'], r2:['#858789','#404448']
  })[p.id] || ['#636664','#343735'];
  const rail = side => `<g transform="${side ? 'translate(0 '+W+') scale(1 -1)' : ''}">
    <rect x="3" y="1" width="${L-6}" height="${y-2}" rx="${(y-2)/2}" fill="url(#${id}rail)"/>
    <path d="M9 3H${L-9} M12 ${y-2}H${m}" fill="none" stroke="#fff" stroke-width=".7" opacity=".26"/>
    <path d="M${x+3} ${y/2}H${m-6}" fill="none" stroke="#171a1a" stroke-width="${y*.4}" stroke-linecap="round" opacity=".48"/>
    <path d="M${x+4} ${y/2}H${m-7}" fill="none" stroke="#fff" stroke-width="${y*.28}" stroke-dasharray="1 2.5" opacity=".17"/>
    ${folding ? `<path d="M${L/2} 0v${y}" stroke="#151718" stroke-width="2"/><path d="M${L/2+1.4} 1v${y-2}" stroke="white" opacity=".35"/>` : ''}
    ${p.id==='r2' ? `<rect x="12" y="4" width="${L-33}" height="15" rx="7.5" fill="url(#${id}case)"/><circle cx="${L-23}" cy="11.5" r="9" fill="#262a2d" stroke="#838889"/><circle cx="${L-23}" cy="11.5" r="5" fill="#55595c"/>` : ''}
  </g>`;
  const measure = (span,cm) => {
    const label = cm+' cm', gap = label.length*3.65+4;
    return `<path d="M0 -5v10 M${span} -5v10 M0 0H${span/2-gap} M${span/2+gap} 0H${span}" stroke="currentColor" fill="none" stroke-width=".85" opacity=".74"/>
      <text x="${span/2}" y="4.8" fill="currentColor" text-anchor="middle" style="font:500 15px 'Helvetica Neue',Arial,sans-serif;letter-spacing:0;text-transform:none">${label}</text>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" class="pad-diagram" viewBox="0 0 354 190" width="100%" style="display:block;height:auto" role="img" aria-label="Footprint ${l} by ${w} cm, walking belt ${bl} by ${bw} cm" focusable="false">
    <defs>
      <filter id="${id}soft" x="-15%" y="-20%" width="130%" height="155%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="3.2"/></filter>
      <linearGradient id="${id}case" x2="0" y2="1">
        <stop stop-color="${tones[0]}"/><stop offset=".1" stop-color="${tones[1]}"/>
        <stop offset=".78" stop-color="${tones[1]}"/><stop offset="1" stop-color="#141718"/>
      </linearGradient>
      <linearGradient id="${id}rail" x2="0" y2="1">
        <stop stop-color="#ffffff" stop-opacity=".36"/><stop offset=".2" stop-color="${tones[0]}"/>
        <stop offset=".75" stop-color="${tones[1]}"/><stop offset="1" stop-color="#1b1d1d"/>
      </linearGradient>
      <linearGradient id="${id}belt" x1="0" y1="0" x2=".35" y2="1">
        <stop stop-color="#1b1b1b"/><stop offset=".34" stop-color="#303232"/><stop offset="1" stop-color="#1b1d1d"/>
      </linearGradient>
      <linearGradient id="${id}hood" x1="0" y1=".15" x2="1" y2=".32">
        <stop stop-color="#1a1c1d"/><stop offset=".07" stop-color="${tones[0]}"/><stop offset=".27" stop-color="${tones[1]}"/>
        <stop offset=".89" stop-color="${tones[1]}"/><stop offset="1" stop-color="#202221"/>
      </linearGradient>
      <pattern id="${id}mesh" width="2.8" height="2.8" patternUnits="userSpaceOnUse">
        <path d="M0 0v2.8 M1.4 0v2.8" stroke="#000" opacity=".42" stroke-width=".6"/>
        <path d="M.7 0v1.4 M2.1 1.4v1.4" stroke="#fff" opacity=".12" stroke-width=".65"/>
      </pattern>
    </defs>
    <g transform="translate(${164-L/2} ${83-W/2})">
      <rect x="1" y="5" width="${L-1}" height="${W-1}" rx="${r}" fill="#152820" opacity=".24" filter="url(#${id}soft)"/>
      <rect width="${L}" height="${W}" rx="${r}" fill="url(#${id}case)"/>
      ${rail(false)}${rail(true)}
      <rect x="${x-2}" y="${y-1}" width="${B+4}" height="${H+2}" rx="2" fill="#080b0c"/>
      <rect x="${x}" y="${y}" width="${B}" height="${H}" fill="url(#${id}belt)"/>
      <rect x="${x}" y="${y}" width="${B}" height="${H}" fill="url(#${id}mesh)"/>
      <rect x="1" y="${y-1}" width="${x-3}" height="${H+2}" rx="1.5" fill="url(#${id}hood)"/>
      <rect x="${m}" y="${y-1}" width="${L-m-1}" height="${H+2}" rx="4" fill="url(#${id}hood)"/>
      <path d="M${L-4} ${y+3}v${H-6}" stroke="#fff" opacity=".13"/>
      <g color="#bf0d47">
        <g transform="translate(0 ${W+19})">${measure(L,l)}</g>
        <g transform="translate(${L+19} ${W}) rotate(-90)">${measure(W,w)}</g>
      </g>
    </g>
  </svg>`;
}

/* Parallel projection in centimetres. Dimensions follow the catalogue.
   The casework conveys orientation only. No CAD or test measurements are implied. */
function machineView(p,view='footprint'){
 const store=view==='storage', folded=store && !!p.fold, surface=view==='belt';
 const [L,W,H]=folded?p.fold:p.open, [B,U]=p.belt;
 const depth=p.id==='r2'&&!folded?13:H;
 const id='ax'+(machineView.sid=(machineView.sid||0)+1)+'-';
 const col='#bf0d47', ink='#4e112a', dark=p.id==='q1'||p.id==='5l';
 const fix=n=>Math.round(n*1000)/1000;
 const paint=n=>n[0]==='@'?'url(#'+id+n.substring(1)+')':n;
 const rect=(x,y,w,h,r,c,a='')=>'<rect x="'+fix(x)+'" y="'+fix(y)+'" width="'+fix(w)+'" height="'+fix(h)+'" rx="'+fix(r)+'" fill="'+paint(c)+'" '+a+'/>';
 const line=(x,y,X,Y,c,t=.18,attr='')=>'<path d="M'+fix(x)+' '+fix(y)+'L'+fix(X)+' '+fix(Y)+'" stroke="'+c+'" stroke-width="'+t+'" '+attr+'/>';
 const grad=(name,cols,horizontal=true)=>'<linearGradient id="'+id+name+'" x2="'+(horizontal?1:0)+'" y2="'+(horizontal?0:1)+'">'+cols.map((c,i)=>'<stop offset="'+(i/(cols.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
 const defs='<defs>'+
 grad('shell',dark?['#737980','#424a52','#2d363f','#1f2832']:['#ededed','#ffffff','#edf0f3','#dbdfe3'],false)+
 grad('sill',dark?['#202733','#4c545c','#181c20','#252931']:['#a5aaaf','#e1e5e8','#c5cbd0','#929aa3'])+
 grad('lower',['#232830','#414750','#12181d','#373c40','#20232a'])+
 grad('roller',['#22272c','#757d86','#393f46','#1e2329'])+
 grad('rubber',['#16191c','#292d30','#393c40','#2a2e32','#212427','#191e23'],false)+
 grad('edge',['#11161b','#57606a','#1d2227','#171b21'],false)+
 grad('cap',dark?['#222a33','#373e45','#303741','#494f57','#24282f']:['#b2bac3','#e3e6eb','#f6f7f8','#ffffff','#e4e8ea'])+
 '<pattern id="'+id+'texture" width=".84" height=".84" patternUnits="userSpaceOnUse"><path d="M.1 .1h.38m-.03 .42h.33" stroke="#fff" opacity=".24" stroke-width=".145"/><path d="M.12 .34h.35m.02 .41h.27" stroke="#000" opacity=".76" stroke-width=".19"/></pattern>'+
 '<pattern id="'+id+'grip" width=".64" height=".64" patternUnits="userSpaceOnUse"><path d="M.12 0V.64" stroke="#fff" opacity=".3" stroke-width=".14"/></pattern>'+
 '<pattern id="'+id+'hatch" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 0L2 2" stroke="#dae9ff" opacity=".58" stroke-width=".15"/></pattern>'+
 '<filter id="'+id+'bl" x="-18%" y="-34%" width="140%" height="180%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="2.5"/></filter>'+
 '<filter id="'+id+'ao" x="-10%" y="-15%" width="125%" height="145%"><feGaussianBlur stdDeviation=".75"/></filter></defs>';
 // x points to the motor, y across the deck, z above the ground plane.
 const a=.847,b=-.318,c=.532,d=.506,e=.802;
 const sw=a*L+c*W,sh=-b*L+d*W+depth*e;
 const k=Math.min(664/sw,340/sh), ox=425-k*sw/2, oy=218+k*(sh/2-d*W);
 const proj=(x,y,z=0)=>[ox+k*(a*x+c*y),oy+k*(b*x+d*y-e*z)];
 const affine=(x,y,z)=>'matrix('+[a,b,c,d,a*x+c*y,b*x+d*y-e*z].map(fix).join(' ')+')';
 const at=(x,y,z,s)=>'<g transform="'+affine(x,y,z)+'">'+s+'</g>';
 const deck=(z,s)=>at(0,0,z,s);
 const side=(y,s)=>'<g transform="matrix('+[a,b,0,-e,c*y,d*y].join(' ')+')">'+s+'</g>';
 const rear=(x,s)=>'<g transform="matrix('+[c,d,0,-e,a*x,b*x].join(' ')+')">'+s+'</g>';
 const edge='stroke="#252d37" stroke-width=".18"';
 // Rounded extrusions have a continuous visible perimeter, even when zoomed.
 function casework(x,y,len,w,r,z,h,wall,top){
  // Continuous backing behind both tangent arcs.
  const [X,Y]=[a*x+c*y,b*x+d*y-e*z],P=(u,v)=>[X+a*u+c*v,Y+b*u+d*v];
  const pts=[P(0,r),P(0,w-r),P(r,w),P(len-r,w),P(len,r)];
  let s=at(x,y,z,rect(0,0,len,w,r,wall,edge));
  s+='<path d="M'+[...pts,...pts.slice().reverse().map(([u,v])=>[u,v-e*h])].map(q=>q.map(fix).join(' ')).join('L')+'Z" fill="'+paint(wall)+'"/>';
  s+=rear(x,rect(y+r,z,w-2*r,h,0,wall==='@sill'?'#858c95':'#21272e'));
  // Fill only the visible half of each fillet, following its tangent.
  const corners=[[r,r,Math.PI+Math.atan(c/a),Math.PI],[r,w-r,Math.PI,Math.PI/2],[len-r,w-r,Math.PI/2,0],[len-r,r,0,-Math.atan(a/c)]];
  for(const [cx,cy,t0,t1] of corners){
   const sweep=Array.from({length:12},(_,i)=>{const t=t0+(t1-t0)*i/11;return P(cx+r*Math.cos(t),cy+r*Math.sin(t))});
   s+='<path d="M'+[...sweep,...sweep.slice().reverse().map(([u,v])=>[u,v-e*h])].map(q=>q.map(fix).join(' ')).join('L')+'Z" fill="'+paint(wall)+'"/>';
  }
  s+=side(y+w,rect(x+r,z,len-2*r,h,0,wall));
  return s+at(x,y,z+h,rect(0,0,len,w,r,top,edge));
 }
 const bolt=(x,z,r=.56)=>'<g transform="translate('+x+' '+z+')"><circle r="'+r+'" fill="#2b3036" stroke="#d2dae1" stroke-width=".13"/><circle r="'+(r*.55)+'" fill="#79838b"/><circle r="'+(r*.27)+'" fill="#131a1e"/></g>';
 const bodyZ=folded?(depth-1.35)/2:Math.min(depth*.63,8.2);
 const start=folded?1:Math.max(2.8,(L-B)*.15), hood=folded?L-(p.open[0]-B)*.78:start+B+.7;
 const margin=(W-U)/2, gap=bodyZ-2.2, hinge=L-(p.fold?p.fold[0]:0);
 const r=p.id==='c2'?3.75:2.45;
 let model=deck(0,rect(-.2,1,L-1,W+.3,r,'#2e3843','opacity=".19" filter="'+paint('@bl')+'"')+rect(.4,1.8,L-2.5,W-2.4,r,ink,'opacity=".23" filter="'+paint('@ao')+'"'));
 for(const x of [4,hood-5,L-8])for(const y of [1,W-4.4]){
  model+=casework(x,y,4.7,3.3,.8,0,1.5,'@lower','#272d34');
  model+=side(y+3.3,line(x+.55,.65,x+4.05,.65,'#737980',.13));
 }
 model+=casework(.5,.55,L-1,W-1,r,1.35,1.13,'@lower','#191d22');
 model+=casework(0,0,L,W,r,2.45,gap,'@sill','@shell');
 model+=side(W,line(r,bodyZ-.18,L-r,bodyZ-.18,'#fff',.19,'opacity=".62"')+line(r,2.73,L-r,2.73,'#4e5660',.19)+bolt(r+1.5,4.25)+bolt(hood-4,4)+bolt(L-r-2,4.05));
 if(!folded){
  // Belt. The visible rectangle spans exactly B x U, with a narrow return at the tail.
  model+=rear(0,rect(margin,2.76,U,bodyZ-2.59,.42,'@edge')+line(margin,3.1,margin+U,3.1,'#8f9aa4',.12));
  model+=deck(bodyZ+.31,rect(.1,margin-.48,start+B+.47,U+.96,.32,'#11151b')+
   rect(.16,margin,start,U,.2,'@roller')+rect(start,margin,B,U,0,'@rubber')+rect(start,margin,B,U,0,'@texture')+
   line(start,margin+.32,start+B,margin+.32,'#0a0f11',.17)+line(start,margin+U-.32,start+B,margin+U-.32,'#010203',.17));
  for(const y of [0,W-margin]){
   let rail='';
   const inset=1.25;
   for(const [x,w] of p.fold?[[3,hinge-3.6],[hinge+.6,hood-hinge-.85]]:[[3,hood-3.3]]){
    rail+=rect(x,y+inset,w,margin-2*inset,.59,'@edge')+rect(x+.3,y+inset+.16,w-.6,margin-2*inset-.32,.26,'@grip');
    rail+=line(x+.55,y+.6,x+w-.66,y+.6,'#aab1bb',.11);
   }
   if(p.fold)rail+=rect(hinge-.33,y,.66,margin,0,ink);
   if(p.id==='r2')rail+=rect(8,y+1.95,L-13,margin-3.9,3.2,'@cap',edge);
   model+=deck(bodyZ+.32,rail);
  }
  if(p.fold)model+=side(W,rect(hinge-2.75,2.5,5.5,gap+.25,1.05,'@lower')+bolt(hinge,bodyZ*.65,1.97)+bolt(hinge,bodyZ*.65,.71));
 }else{
  // Folded section sits belt-to-belt. The folded envelope follows the listed size.
  model+=casework(.24,.28,hood-.5,W-.56,r,bodyZ+.21,1.26,'@lower','#1b1d20');
  model+=casework(0,0,hood-.2,W,r,bodyZ+1.42,depth-bodyZ-1.42,'@sill','@shell');
  model+=deck(depth+.03,rect(2,2,hood-4.4,W-4,2.7,'@lower',edge)+rect(3.15,3.2,hood-6.55,W-6.4,2.2,'#363c43',edge)+rect(4,4,hood-8.25,W-8,2.2,'@texture'));
  for(const y of [3,W-6])for(const x of [4,hood-11])model+=deck(depth+.07,rect(x,y,7,3,.9,'@edge',edge));
  model+=side(W,rect(r-.75,2.5,5.3,depth-2.51,1.55,'@lower')+bolt(r+1.9,depth-2,1.48)+bolt(r+1.9,4.4,1.48)+bolt(hood-5,depth-2));
 }
 // Motor casing.
 const M=L-hood, rise=depth-bodyZ-.25;
 model+=casework(hood,0,M,W,r,bodyZ+.25,rise-.7,'@sill','@shell');
 model+=casework(hood+.24,.24,M-.48,W-.48,r,depth-.7,.7,'@sill','@cap');
 model+=side(W,line(hood+r,depth-.93,L-r,depth-.93,'#3c4652',.13)+bolt(L-r-.75,bodyZ+1.6,.42));
 let vents='';
 for(let j=0;j<12;j++)vents+=line(hood+r+.43*j,bodyZ+.88,hood+r+.43*j+.65,bodyZ+2.17,ink,.15);
 model+=side(W,vents);
 model+=deck(depth+.04,rect(hood+1.1,1.1,M-2.2,W-2.2,r-.55,'none','stroke="#727981" stroke-width=".1"')+
 rect(hood+M*.39,W*.305,M*.245,W*.39,1.05,'@edge',edge)+line(hood+M*.41,W*.325,hood+M*.41,W*.67,'#adb7c0',.12));
 if(surface)model+=deck(bodyZ+.42,rect(start,margin,B,U,0,col,'opacity=".72"')+rect(start,margin,B,U,0,'@hatch','stroke="#1345bb" stroke-width=".6"'));
 let dimensions='';
 function dimension(p0,p1,dist,value){
  const [x,y]=p0,l=Math.hypot(p1[0]-x,p1[1]-y),angle=Math.atan2(p1[1]-y,p1[0]-x)*180/Math.PI;
  const dir=Math.sign(dist),off=dir*7,stop=dist+dir*10;
  const label=value+' cm',g=label.length*6.15+9;
  const ruled=l>2*g+25;
  let rules=line(0,off,0,stop,col,1.15)+line(l,off,l,stop,col,1.15);
  if(ruled)rules+=line(0,dist,l/2-g,dist,col,1.4)+line(l/2+g,dist,l,dist,col,1.4);
  else rules+=line(0,dist,l,dist,col,1.4);
  for(const i of [0,l])rules+=line(i-4.1,dist+5.35,i+4.1,dist-5.35,col,2.1);
  dimensions+='<g transform="translate('+fix(x)+' '+fix(y)+') rotate('+fix(angle)+')">'+rules+'<text x="'+fix(l/2)+'" y="'+(dist+7+(ruled?0:dir*21))+'" text-anchor="middle" fill="'+col+'" font-size="21" font-weight="500" font-family="SFMono-Regular,Menlo,monospace" letter-spacing="-.8">'+label+'</text></g>';
 }
 if(surface){
  const Z=bodyZ+.42;
  dimension(proj(start,margin,Z),proj(start+B,margin,Z),-68,B);
  dimension(proj(start,margin,Z),proj(start,margin+U,Z),72,U);
 }else{
  dimension(proj(0,W),proj(L,W),39,L);
  dimension(proj(0,0),proj(0,W),43,W);
 }
 if(store){
  const [x,y]=proj(L,W),[tx,ty]=proj(L,W,depth);
  const end=x+32;
  dimensions+=line(x+3,y,end+7,y,col,1.1)+line(tx+3,ty,end+7,ty,col,1.1)+line(end,y,end,ty,col,1.4)+
    line(end-5,y+4,end+5,y-4,col,2)+line(end-5,ty+4,end+5,ty-4,col,2)+
    '<text transform="translate('+(end+28)+' '+((y+ty)/2)+') rotate(-90)" text-anchor="middle" fill="'+col+'" font-size="20" font-family="SFMono-Regular,Menlo,monospace">'+H+' cm</text>';
 }
 const label=p.brand+' '+p.name+(surface?', walking surface '+B+' × '+U:store?', '+(folded?'folded ':'full size ')+[L,W,H].join(' × '):', footprint '+L+' × '+W)+' cm';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 460" role="img" aria-label="'+label+'" class="axon"><title>'+label+'</title>'+defs+'<g transform="translate('+fix(ox)+' '+fix(oy)+') scale('+fix(k)+')">'+model+'</g>'+dimensions+'</svg>';
}

/* Printable three-view sheet. All dimensions are drawn from the same records as the finder. */
function sheetDiagram(p){
const views=['footprint','belt','storage'].map(k=>machineView(p,k));
const visual=(i,x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+views[i].split('</title>')[1].replace('</svg>','')+'</g>';
const logo="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 92 68\" x=\"0\" y=\"0\" width=\"88\" height=\"65\" fill=\"none\" stroke=\"#c00949\" stroke-width=\"2.85\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n<g transform=\"rotate(-8 48 39)\">\n<path d=\"M4 48Q4 43 10 42C24 42 30 39 39 29L54 9Q57 5 60 10L62 16Q70 22 76 13Q78 10 81 15L86 37Q87 41 82 43L45 56Q26 63 8 56Q3 54 4 48Z\"/>\n<path d=\"M5 48Q24 56 41 50L84 35M66 41Q67 32 82 24M54 14Q69 26 79 16M47 17L57 21M43 22L54 26M39 27L49 31M35 32L45 36M30 37L37 40M43 51L49 48\"/>\n</g>\n<path d=\"M7 29L21 28M15 14L26 20M28 7L32 13M73 56L86 50M81 63L89 60\"/>\n</svg><text x=\"95\" y=\"27\" font-family=\"Fraunces,Georgia,serif\" font-size=\"30\" font-weight=\"700\">Walking Pad<tspan x=\"95\" dy=\"30\">Calculator</tspan></text>";
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 844" width="1440" height="844" role="img" aria-label="${p.brand} ${p.name} dimensions">
<rect width="1440" height="844" role="img" aria-label="${p.brand} ${p.name} dimensions" fill="#ffede5"/>
<g fill="#520d2a" font-family="DM Sans, Helvetica Neue, Arial, sans-serif">
<g transform="translate(49 24) scale(.945)">${logo}</g>
<text font-family="Menlo,monospace" font-size="17" x="1388" y="66" fill="#664151" text-anchor="end" letter-spacing="1">DIMENSIONS IN CM</text>
<path d="M50 108H1390 M50 760H1390 M873 142V726 M915 434H1390" stroke="#dac5bb"/>
<text x="48" y="193" font-family="Fraunces, Georgia, serif" font-size="60" font-weight="400" letter-spacing="-2.4">${p.brand} ${p.name}</text>
<text x="50" y="238" font-size="24" letter-spacing="-.5" fill="#664151">Footprint</text>
<text x="822" y="236" font-size="23" text-anchor="end" font-family="Menlo,monospace" letter-spacing="-.9">${p.open.slice(0,2).join(' × ')}</text>
<text x="916" y="166" font-weight="600" font-size="25" letter-spacing="-.7">Walking belt</text>
<text x="1388" y="166" text-anchor="end" font-family="Menlo,monospace" font-size="20" letter-spacing="-.7">${p.belt.join(' × ')}</text>
<text x="916" y="485" font-weight="600" font-size="25" letter-spacing="-.7">${p.fold?'Folded':'Full size'}</text>
<text x="1388" y="485" text-anchor="end" font-family="Menlo,monospace" font-size="20" letter-spacing="-.7">${(p.fold||p.open).join(' × ')}</text>
${visual(0,6,250,1.022)}${visual(1,912,173,.565)}${visual(2,921,491,.55)}
<text x="50" y="807" font-size="19" letter-spacing="-.25" fill="#664151">Dimensions from ${p.brand} UK. Casing details are illustrative.</text>
<text x="1390" y="807" text-anchor="end" font-size="19" letter-spacing="-.25" fill="#664151">Views use different scales.</text>
</g></svg>`
}
