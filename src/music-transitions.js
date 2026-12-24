// Musical route decisions use physical ride phases, not whether the transit dialog is visible.
const entering=new Set(['reveal','station','boarding']);
const riding=new Set(['cabin','travel','docking','arrived','exiting','origin-exit','fade','loading','landing']);
export function transitMusicState(phase,step,route,leg=0){
 if(!step||phase==='closed')return null;
 const nextSite=route?.to??null;
 if(phase==='port'||phase==='port-walk'||(route?.optionalConnection&&leg>0&&entering.has(phase)))
  return {kind:'port',nextSite,warmKind:'bus',warmLine:step.kind==='bus'?String(step.line):'361'};
 if(entering.has(phase))return {kind:'street',nextSite,warmKind:step.kind,warmLine:step.line};
 if(riding.has(phase))return {kind:step.kind,line:String(step.line),nextSite,underway:phase==='travel',docking:phase==='docking',landing:phase==='landing'};
 return null;
}
export function rideCue(state,catalog,speed=0){
 if(state?.kind==='ferry'||state?.kind==='port'){
  const cue=catalog.ferry;
  if(cue)return {id:cue.id,kind:'ferry',gain:cue.mix*(state.kind==='port'?.57:state.underway?.83:1)};
 }
 if(state?.kind==='bus'){
  const cue=catalog.bus?.[state.line]??catalog.bus?.['*'];
  if(cue)return {id:cue.id,kind:'bus',gain:.53*cue.mix*(speed>.15?.71:1)};
 }
 return null;
}
export function transitionSeconds(from,to){
 if(from==='ferry'||to==='ferry')return 2.15;
 if(from==='bus'||to==='bus')return 1.38;
 return .88;
}
