// UK manufacturer price snapshot, 30 December 2026. Dimensions in cm, weights in kg.
// Storage is only reduced if the manufacturer supplies separate folded dimensions.
const pads = [
 {id:'q2',brand:'DeerRun',name:'Q2 Urban',price:149,open:[108.2,50,10],belt:[90,38],weight:15.9,load:136,speed:6,hill:'7% manual',lead:'Smallest footprint',note:'At 50 cm wide, the Q2 takes up the least room between desk legs. The belt itself is only 38 cm wide.',url:'https://uk.deerruntreadmill.com/products/walking-pad-q2-urban'},
 {id:'q1',brand:'DeerRun',name:'Q1 Classic Pro',price:189,open:[118.5,51.2,11.9],belt:[100,40],weight:19.5,load:159,speed:8,lead:'100 × 40 cm walking belt',note:'The 100 cm version gives you 10 cm more belt than the Q2. Allow for its full length when you put it away.',url:'https://uk.deerruntreadmill.com/products/deerrun-q1-classic-pro-walking-pad-longer-size-with-remote-control'},
 {id:'5l',brand:'UREVO',name:'SpaceWalk 5L',price:349.99,open:[124,51.6,15.5],belt:[100.1,40.1],weight:23,load:181,speed:6,hill:'0–9% automatic',lead:'Adjustable incline',note:'The 5L adjusts its incline automatically up to 9%. At 15.5 cm high, it won’t fit under a sofa with a 15 cm gap.',url:'https://uk.urevo.com/products/urevo-spacewalk-5l-smart-walking-pad'},
 {id:'c2',brand:'WalkingPad',name:'C2',price:369,open:[144.5,51.8,12.5],fold:[82.5,51.8,13.6],belt:[120,40],weight:25,load:100,speed:6,lead:'Long belt, smaller storage',note:'The C2 folds to 82.5 cm long. Open it out and you get a 120 cm belt, the same length as the A1 Pro and R2.',url:'https://uk.walkingpad.com/products/walkingpad-c2-foldable-walking-machine-for-uk'},
 {id:'a1',brand:'WalkingPad',name:'A1 Pro',price:429,open:[143.2,54.7,12.9],fold:[82.2,54.7,12.9],belt:[120,41.5],weight:28.5,load:136,speed:6,lead:'Shortest when folded',note:'It folds 7 mm flatter than the C2, but weighs 3.5 kg more. Worth checking if you plan to move it twice a day.',url:'https://uk.walkingpad.com/products/walkingpad-a1-pro-folding-treadmill-for-uk'},
 {id:'r2',brand:'WalkingPad',name:'R2',price:599,open:[145.2,72,103.2],fold:[100,72,16.2],belt:[120,44],weight:36,load:110,speed:12,lead:'Walking and running',note:'Walk at up to 6 km/h with the rail lowered or run up to 12 km/h with it raised away from the desk. It weighs 36 kg.',url:'https://uk.walkingpad.com/products/walkingpad-r2-walk-run-2in1-folding-treadmill-for-uk'}
];
const defaults={minutes:60,speed:2.4,days:4,step:60,weight:75,price:200,weeks:48,goal:10000,usual:0};
function estimate(v) {
 const hrs=v.minutes/60, km=v.speed*hrs, steps=Math.round(km*100000/v.step);
 // Level treadmill walking codes 17346, 17349, 17352, 17355, 17358
 const met=v.speed<3.2?2.8:v.speed<4?3:v.speed<4.8?3.5:v.speed<5.6?3.8:4.8;
 const gross=met*v.weight*hrs, seated=1.3*v.weight*hrs;
 const total=v.usual+steps, uses=v.days*v.weeks;
 return {km,steps,total,met,gross,seated,net:Number((gross-seated).toFixed(8)),uses,per:uses?v.price/uses:null,remaining:Math.max(v.goal-total,0)};
}
function exclusions(p,a) {
 const why=[], needs=padNeeds(a);
 if(p.price>a.budget)why.push('£'+p.price+' exceeds your £'+a.budget+' budget');
 if(a.load && p.load<a.load)why.push(p.load+' kg limit, '+fitDelta(a.load,p.load)+' kg below your requirement');
 if(a.width && a.day!=='off' && p.open[1]>=a.width)why.push(p.open[1]+' cm wide for a '+a.width+' cm desk gap');
 if(a.length && p.open[0]>a.length)why.push(p.open[0]+' cm long, '+fitDelta(p.open[0],a.length)+' cm over your limit');
 const stored=storageSize(p,a);
 if(a.height && stored[2]>=a.height){
  const alt=p.fold && !needs.includes('fold') && p.open[2]<a.height;
  why.push(stored[2]+' cm high'+(p.fold?' folded':'')+' for a '+a.height+' cm gap'+(alt?'. At full length it is '+p.open[2]+' cm high. Tick “Also consider the C2 unfolded” if you can store all '+p.open[0]+' cm':''));
 }
 if(needs.includes('fold')&&!p.fold)why.push('no verified half-fold size');
 if(needs.includes('hill')&&!p.hill)why.push('no verified incline');
 if(needs.includes('run')&&p.id!=='r2')why.push('no dedicated running mode with a rail');
 if(needs.includes('long')&&p.belt[0]<120)why.push(p.belt[0]+' cm belt, below 120 cm');
 return why;
}
function padNeeds(a){return Array.isArray(a.need)?a.need:(a.need?[a.need]:[])}
function fitDelta(larger,smaller){return Number((larger-smaller).toFixed(1))}
function storageSize(p,a){
 // Prefer shorter folded storage. Offer the full machine only with explicit room for it.
 if(!p.fold)return p.open;
 if(a.height && p.fold[2]>=a.height && a.fullLength && !padNeeds(a).includes('fold') && p.open[2]<a.height)return p.open;
 return p.fold;
}
function matches(a){return pads.filter(p=>!exclusions(p,a).length).sort((a,b)=>a.open[1]-b.open[1])}
