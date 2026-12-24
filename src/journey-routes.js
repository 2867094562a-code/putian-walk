/* Route compression for a virtual tour, not a timetable. Keep numbers and direction in data, never painted into meshes. */
export const stops = {
 mazuPier:{zh:'湄洲岛码头',type:'pier'}, wenjia:{zh:'文甲码头',type:'hub'},
 putianCoach:{zh:'莆田汽车站',type:'hub'}, jinding:{zh:'金鼎广场',type:'stop'},
 nanhu:{zh:'南湖公园',type:'stop'}, busSouth:{zh:'公交南站',type:'hub'},
 xiaming:{zh:'下明路口',type:'transfer'}, jiuli:{zh:'九鲤湖景区',type:'gate'},
 shaolin:{zh:'南少林',type:'gate'}
};
const bus=(line,from,to,direction,view,seconds=15)=>({kind:'bus',line,from,to,direction,view,seconds});
const walk=(from,to,view)=>({kind:'walk',line:null,from,to,direction:to,view,seconds:0});
export const legacyJourneys=[
 {id:'01-02',from:'mazu',to:'xinghua',steps:[
  {kind:'ferry',line:'忠湄轮渡',from:'mazuPier',to:'wenjia',direction:'文甲码头',view:'island-wake',seconds:24},
  bus('361','wenjia','putianCoach','莆田汽车站','coast-in',17),walk('putianCoach','xinghua','city-lanes')
 ]},
 {id:'02-03',from:'xinghua',to:'guanghua',steps:[bus('55','jinding','nanhu','公交南站','old-town-nanhu',15)]},
 {id:'03-04',from:'guanghua',to:'jiulihu',steps:[
  bus('55','nanhu','busSouth','公交南站','city-south',13),
  bus('155','busSouth','xiaming','仙游工艺博览城','country-road',15),
  bus('K699','xiaming','jiuli','九鲤湖景区','mountain-in',18)
 ]},
 {id:'04-05',from:'jiulihu',to:'mulan',steps:[
  bus('K699','jiuli','xiaming','仙游火车站','mountain-out',17),
  bus('155','xiaming','busSouth','莆田汽车站','country-city',15),
  walk('busSouth','mulan','river-approach')
 ]},
 {id:'05-06',from:'mulan',to:'shaolin',steps:[
  walk('mulan','busSouth','river-approach'),
  bus('55','busSouth','jinding','莆田二中','city-north',13),
  bus('90','jinding','shaolin','南少林','temple-road',18)
 ]}
];
// Road services are single rides in V25. Keep the ferry and the optional
// onward bus distinct in the UI: disembark at Wenjia, then choose 361 or map.
const [island,town]=legacyJourneys;
export const linkedJourneys=[
 {...island,id:'01-02-port',optionalConnection:true},
 town,
 {id:'03-04-direct',from:'guanghua',to:'jiulihu',steps:[
  bus('K699','nanhu','jiuli','九鲤湖景区','mountain-in',18)
 ]},
 {id:'04-05-direct',from:'jiulihu',to:'mulan',steps:[
  bus('155','jiuli','busSouth','莆田汽车站','country-city',17),walk('busSouth','mulan','river-approach')
 ]},
 {id:'05-06-direct',from:'mulan',to:'shaolin',steps:[
  walk('mulan','busSouth','river-approach'),bus('90','busSouth','shaolin','南少林','temple-road',19)
 ]}
];
export const journeyFor=scene=>linkedJourneys.find(x=>x.from===scene)??null;
