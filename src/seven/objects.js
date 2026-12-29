// Warm paper, cinnabar, indigo-green and ochre. Shapes are local to each
// drawing, so the same SVG can be used inline and in the souvenir export.
const ink='#382820',brown='#87442b',rust='#a22e24',red='#d93e2f',coral='#fa7551';
const gold='#efa52d',sun='#ffda73',paper='#fff0c9',white='#fff9e5',tan='#dfa964';
const pine='#164e46',jade='#28755c',leaf='#88a642',mist='#b8d6b1',sea='#30645f';
const none='none';
const repeat=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('');
const stroke=(color,width)=>color?` stroke="${color}" stroke-width="${width}"`:'';
const path=(d,fill=none,line=ink,w=3)=>`<path d="${d}" fill="${fill}"${stroke(line,w)}/>`;
const flat=(d,fill)=>path(d,fill,null);
const line=(d,color=ink,w=2)=>path(d,none,color,w);
const oval=(x,y,a,b,fill,line=ink,w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}"${stroke(line,w)}/>`;
const dot=(x,y,r,color)=>oval(x,y,r,r,color,null);
const group=(transform,art)=>`<g transform="${transform}">${art}</g>`;
const turn=(degrees,art,x=60,y=60)=>group(`rotate(${degrees} ${x} ${y})`,art);
const at=(x,y,scale,art)=>group(`translate(${x} ${y}) scale(${scale})`,art);
const shadow=(y=101,r=42)=>`<g opacity=".19">${oval(62,y,r,6,brown,null)}${oval(60,y-1,r*.74,4,ink,null)}</g>`;
const stem=(d,color,width)=>line(d,ink,width+4)+line(d,color,width);
const flower=(x,y,k=1,color=paper)=>at(x,y,k,
 repeat(5,i=>turn(i*72,path('M-3-1C-16-7-11-21 0-20S15-7 3-1Q0 2-3-1Z',color,ink,2.2),0,0))+
 oval(0,0,6,6,gold,ink,2)+dot(0,0,2.8,rust));
const sprig=(x,y,deg=0,k=1)=>at(x,y,k,turn(deg,
 path('M0 0Q14-25 40-10Q29 8 0 0Z',jade,ink,2.8)+
 flat('M2 0Q15-21 37-10Q18-10 2 0',leaf)+line('M1 0Q15-9 29-9',pine,2),0,0));
const steam=()=>line('M47 29C31 20 54 18 45 8M63 25C56 18 72 15 64 6M77 27Q74 22 81 18',brown,2.9);

// Wrapped square sheaves and a long folded skein have distinct silhouettes.
function riceNoodles(){
 const mat=path('M13 47Q11 42 20 40L72 24Q80 22 84 28L105 48L105 56Q102 61 94 61L44 75Q35 79 29 71L12 56Z',tan)+
   path('M13 45Q13 42 21 40L72 24Q79 22 85 29L104 48L98 52L43 68Q35 71 30 65Z',white,ink,2.5)+
   line('M16 53L34 71L99 54',paper,2.6);
 const curls=group('matrix(.89 -.24 .51 .47 15 44)',repeat(6,i=>at(0,7.5*i,1,
   line('M3 3Q8-2 15 3T27 3T39 3T51 3T63 3L68 2',tan,2.8))));
 return shadow(100)+at(0,22,1,mat)+at(1,11,1,mat)+mat+curls+
   path('M31 37L51 31L79 58L79 88L60 94V63Z',red)+
   flat('M34 37L50 33L75 57L61 61Z',coral)+
   line('M39 38L63 61L64 89M48 35L74 58L75 84',sun,2.2)+
   flower(69,74,.51,sun);
}
function thread(){
 return shadow(102,31)+turn(24,
   path('M33 94Q43 67 38 40C32 0 88-3 82 37Q76 63 87 95L77 98L74 94L70 101L62 98L58 103L52 99L46 101L43 96Z',paper)+
   repeat(6,i=>line(`M${36+3*i} 95Q${47+2*i} 66 ${41+2*i} 37C${33+3*i} ${4+3*i} ${87-3*i} ${4+3*i} ${79-2*i} 37Q${73-2*i} 67 ${84-3*i} 95`,i%2?white:tan,2.2))+
   path('M55 55Q52 12 60 21Q69 19 65 57Z',brown,brown,2.2)+
   line('M55 96L58 58M61 60V99M65 64L68 94',tan,1.8)+
   path('M38 45Q56 49 82 43L81 67Q57 72 38 67Z',red)+
   line('M41 49Q59 53 79 47M41 63Q56 67 78 63',sun,2.2)+
   path('M50 58Q28 43 29 55Q31 68 50 58Q37 78 35 72Q51 77 55 60Q68 74 77 70Q73 64 54 57Q70 46 59 45Q52 44 50 58Z',coral,ink,2.2)+
   oval(51,57,5,5,gold,ink,2.1));
}
function pomelo(){
 return shadow(99)+sprig(53,25,7,1.14)+stem('M50 34Q57 20 46 12',brown,3)+
   path('M31 41C39 30 35 23 51 24Q63 24 68 39C72 46 88 53 89 72Q88 99 53 99C18 101 9 84 12 68Q14 51 31 41Z',gold)+
   flat('M31 43Q42 27 49 27Q62 24 68 44Q90 69 69 83Q39 103 17 79Q9 62 31 43Z',sun)+
   line('M24 66Q25 55 39 43',white,5)+line('M44 29Q52 35 58 28',jade,2.5)+
   path('M42 80Q69 65 101 56Q116 90 88 101Q61 112 42 80Z',leaf)+
   path('M42 79Q70 57 102 55Q109 81 83 94Q59 103 42 79Z',white,ink,2.5)+
   flat('M51 79Q73 64 97 61Q98 81 81 88Q64 96 51 79',coral)+
   line('M74 70L64 88M74 69L81 89M74 69L96 77',white,2.7)+
   dot(37,77,2,tan)+dot(33,72,1.3,tan)+dot(34,82,1.5,tan);
}
function longan(){
 const nut=(x,y,s)=>at(x,y,s,
   oval(0,0,18,17,brown)+oval(-2,-2,15,14,tan,null)+
   line('M-12-6Q-9-12-2-12',sun,3)+
   oval(4,-6,4,2.5,brown,ink,1.7)+dot(7,5,1.6,brown)+dot(2,8,1.3,brown));
 return shadow(98)+sprig(52,32,-14,1.32)+stem('M37 12Q56 24 50 50M49 31L72 41M49 29L31 42',brown,2.5)+
   nut(35,45,1)+nut(66,40,1)+nut(87,61,.94)+nut(54,61,1.13)+nut(27,74,1.03)+nut(51,86,.93)+
   path('M62 79Q73 68 91 69L102 76L99 93Q90 108 73 99Q62 96 62 79Z',tan)+
   path('M62 79L68 71L75 73L82 66L92 70L101 69L102 80Q93 98 76 92Q67 89 62 79Z',gold,ink,2.3)+
   oval(82,78,14,12,brown,ink,2.2)+oval(84,77,9.5,9,ink,null)+dot(80,73,2.7,white);
}
function abalone(){
 return shadow(97)+turn(-30,
   path('M7 59Q7 33 43 24Q93 12 109 42Q119 70 90 90Q59 110 22 92Q7 83 7 59Z',pine)+
   path('M9 55Q11 29 47 23C83 13 105 29 109 43Q116 69 86 84Q40 104 15 77Q6 66 9 55Z',mist,ink,2.7)+
   line('M14 50Q26 20 78 26M18 69Q39 96 82 80Q102 72 105 54',sea,3.5)+
   path('M20 54Q21 40 47 35Q80 24 96 41Q106 55 86 72C68 86 24 84 20 63Z',brown)+
   path('M25 52Q29 40 55 38Q82 32 92 47Q99 64 76 72Q42 83 28 69Q20 60 25 52Z',gold,ink,2.4)+
   flat('M27 54Q33 39 61 39Q85 36 89 51Q90 62 74 64Q31 77 27 54Z',sun)+
   line('M34 53Q45 43 67 43',white,4)+line('M42 61Q65 68 80 55',tan,2)+
   repeat(6,i=>oval(26+i*12,38-10*Math.sin((i+1)*.44),3.4,2.8,pine,paper,1.4))+
   line('M28 85L30 91M39 88L40 96M51 90L51 96M63 89L64 94M75 87L77 91M87 81L90 85',mist,2));
}
function clam(){
 const piece=path('M-9-31Q-8-45 3-39Q11-37 9-25L6-7Q2 8 11 21L7 39L1 36L-3 40L-11 32Q-14 20-8 4L-5-13Z',tan,ink,2.6)+
   flat('M-2-36Q7-37 6-27Q1-15 0 2L4 26Q-4 29-5 20L-2-10Z',gold)+
   line('M-3-27Q1-19-3 3Q-9 22-1 30M2-33L4-26',paper,2.4)+
   line('M-7-30L-6-37M5 25L3 34M-4 36L-7 29M5-14Q1-2 4 8',brown,2.2);
 return shadow(99)+turn(-12,at(35,54,1.03,piece))+turn(8,at(58,53,1.08,piece))+turn(28,at(77,50,1,piece))+
   turn(-12,path('M12 81Q16 73 39 76L94 75Q106 76 108 90Q106 100 93 102L23 100Q10 100 12 81Z',sea)+
     path('M13 81Q16 74 37 75L96 75Q110 77 107 90Q102 95 88 94L23 93Q13 93 13 81Z',mist,ink,2.5)+
     line('M20 82L99 82M21 88L99 88',white,2.4)+
     turn(90,at(60,82,1.02,piece),60,82),60,87);
}
function cake(){
 const square=path('M-24-10L-1-20L23-12L23 8L0 20L-24 11Z',tan)+
   path('M-24-10L0-1V20L-24 11Z',paper,ink,2.2)+
   path('M-24-10L-1-21L23-12L0 0Z',white,ink,2.5)+
   line('M-16-10L-11-12M4-8L9-10M-1-16L5-14',red,3)+line('M-8-8L-4-6M12-11L15-12',jade,2.6)+
   line('M-19 0L-16 1M-9 8L-6 9M8 9L11 7M15 3L17 2',brown,1.8)+
   dot(-7,-14,1.6,ink)+dot(1,-9,1.2,brown)+dot(-17,6,1.6,gold);
 return shadow(100)+oval(60,81,51,19,pine)+oval(60,77,51,19,mist,ink,2.5)+
   at(59,48,1.1,square)+at(34,68,1.02,square)+at(82,68,1.05,square)+at(58,39,1.12,square);
}

function dumpling(){
 const fold=path('M-24-17L-9-12Q0-26 12-12L24-14Q27 0 15 11Q2 23-12 15L-24 5Q-17-5-24-17Z',tan)+
   path('M-15-2Q-12-18 2-17Q15-18 16-1Q14 11 2 14Q-11 13-15-2Z',paper,ink,2.2)+
   path('M-24-17Q-3-12-2 3Q15-10 23-13Q14 7 4 14Q-8 18-13 11Q-4 7-12-1Z',white,ink,2.2)+
   line('M-3 5L1 12M10-9Q14-6 13-3',tan,2.3);
 return shadow(98)+oval(60,74,51,26,pine)+oval(60,70,51,25,mist)+
   turn(-13,at(39,47,1.05,fold),39,47)+turn(23,at(81,44,1.03,fold),81,44)+at(59,73,1.1,fold)+
   line('M21 68L28 72M84 75L93 69M70 57L76 55',jade,4);
}
function loquat(){
 return shadow(101)+
   path('M31 30H76V42Q87 45 87 57V89Q87 102 52 102Q18 102 18 89V57Q18 46 31 42Z',brown)+
   flat('M21 66V89Q25 100 57 99Q83 98 84 88V67Z',ink)+
   line('M28 54L28 84M33 47L37 45',tan,3)+
   path('M17 44Q21 31 29 26L26 18Q48 8 81 17L78 27Q85 32 90 43L78 40L69 45L58 40L48 46L36 40L25 45Z',red)+
   oval(53,18,27,6,coral,ink,2.5)+line('M29 26Q53 32 78 26M31 30L27 36M64 31L67 38',sun,3)+
   path('M43 50Q53 44 65 50L71 70L65 88Q54 94 41 88L35 68Z',paper,brown,2.6)+
   flower(53,69,.75,red)+sprig(76,77,-30,.98)+sprig(80,76,-91,.83)+
   oval(73,87,12,16,gold,ink,2.5)+oval(94,87,12,16,sun,ink,2.5)+
   line('M66 84L69 80M88 85L91 80',white,3.4)+line('M70 98L75 97M91 98L96 98',brown,2.9);
}
function redCake(){
 const stamp=repeat(8,i=>turn(45*i,
   path('M0-10Q-13-19 0-29Q13-19 0-10Z',coral,rust,2.2)+dot(0,-22,1.8,sun),0,0));
 return shadow(99)+
   path('M9 88Q26 25 92 24L110 50Q94 97 49 103Z',jade)+
   line('M15 87L95 43M29 80L22 70M38 76L58 97M68 58L89 78',leaf,3)+
   path('M21 54Q26 22 60 21Q102 22 104 59L102 74Q92 99 52 94Q17 91 21 54Z',rust)+
   oval(61,52,41,34,red)+
   oval(61,52,36,29,coral,rust,1.7)+oval(61,52,32,26,red,rust,2.1)+
   group('translate(61 52) scale(1 .82)',stamp)+
   oval(61,52,10,8,sun,rust,2.5)+dot(61,52,5,rust)+
   line('M30 53Q30 38 50 30',paper,2.7);
}
function orange(){
 return shadow(99,39)+
   path('M17 61Q20 34 50 35Q60 41 74 35Q100 36 104 63Q108 98 64 102Q18 104 17 61Z',red)+
   flat('M19 61Q24 35 48 38Q63 44 75 38Q93 38 97 59Q94 91 57 93Q17 90 19 61',gold)+
   flat('M26 62Q30 40 48 42Q60 45 63 51Q64 61 43 66T26 62Z',sun)+
   line('M31 56Q34 47 45 46',white,4)+line('M46 41Q57 48 70 40',brown,3)+
   stem('M58 41Q57 23 69 15',pine,3)+sprig(57,33,-6,1.19)+sprig(57,31,207,1.02)+
   [[75,76],[80,71],[84,78],[89,66],[69,83],[78,84]].map(([x,y])=>dot(x,y,1.6,brown)).join('');
}
function cane(){
 const stalk=path('M-8 0Q0-4 9 0L8 78Q2 84-7 80Z','#754042')+
   line('M-4 3L-3 77','#c58267',3.5)+repeat(3,i=>at(0,9+i*24,1,
     path('M-9 0Q1-3 10 0L9 5Q0 3-10 5Z',tan,ink,2)+line('M3 7L5 10',ink,1.7)))+
   oval(.5,79,7.5,3,paper,ink,2.1);
 return shadow(105,30)+
   path('M69 35Q50 14 22 17Q42 24 56 40M71 34Q63 8 46 6Q58 20 60 38M68 31Q77 4 101 7Q87 13 80 34Z',jade)+
   path('M63 31Q96 13 113 38Q95 32 77 47Z',leaf)+
   turn(26,at(53,28,1,stalk))+turn(13,at(76,27,.99,stalk))+
   path('M39 55L79 65L75 77L35 67Z',red)+line('M39 62L76 72',sun,2)+
   path('M57 66L80 89L83 77L66 67M58 66L52 93L44 85L51 66',red,ink,2.6)+oval(57,66,6,6,gold);
}
function basket(){
 return shadow(102)+
   stem('M18 57C18-5 100-5 102 57',tan,6)+line('M24 34L28 37M30 24L35 29M40 17L44 23M76 17L72 23M89 24L84 29M96 34L91 37',brown,2.5)+
   path('M10 54L19 89Q26 105 60 104Q95 104 102 88L110 54Z',brown)+
   path('M12 55L20 85Q31 98 61 97Q91 97 101 85L108 54Z',tan,ink,2.5)+
   repeat(3,i=>line(`M${17+i} ${64+8*i}Q60 ${88+8*i} ${104-i} ${64+8*i}`,brown,2.8))+
   repeat(8,i=>line(`M${20+11.4*i} ${66+Math.round(7*Math.sin(i*.45))}l${4.2-1.2*i} 19`,brown,2.2))+
   oval(60,54,50,16,gold)+oval(60,53,45,11,brown,ink,2.3)+
   flat('M23 56Q59 42 97 56Q58 69 23 56',ink)+
   path('M14 44L7 36Q10 24 24 42L35 33Q43 35 39 46L26 49L35 64L25 60L20 50L15 62L8 58Z',red,ink,2.5)+
   oval(22,45,6,5,sun,ink,2.2);
}

const lanternPatterns=[
 ()=>flower(60,55,1.08,white)+repeat(5,i=>turn(72*i,dot(60,30,2.4,sun),60,55)),
 ()=>path('M67 34C44 42 53 67 80 60Q73 79 51 73Q31 65 40 46Q48 32 67 34Z',sun,ink,2.8)+
    path('M76 33L80 42L89 45L80 48L76 57L73 48L65 45L73 42Z',white,ink,2.2)+dot(33,62,2.9,white),
 ()=>path('M60 30L86 55L60 79L34 55Z',pine,ink,3)+
    path('M60 35L80 55L60 74L40 55Z',gold,white,2.8)+path('M60 45L70 55L60 65L50 55Z',rust,ink,2.3)+
    line('M24 47L32 55L24 63M96 47L88 55L96 63',white,3.5),
 ()=>path('M30 51Q43 35 61 43L67 36L68 47L74 52L90 41L86 54L91 64L74 57Q57 73 37 59Z',sun,ink,2.7)+
    line('M48 44Q55 53 47 62M59 47L64 52L58 58',rust,2.7)+dot(41,51,3,ink)+
    line('M39 67Q45 61 52 67T65 67T78 67',white,3.3)
];
function lantern(color,pattern){
 const base=typeof color==='string'&&/^#[0-9a-f]{6}$/i.test(color)?color:red;
 const mark=lanternPatterns[Number.isInteger(pattern)?pattern&3:0];
 return stem('M46 21Q60-9 74 21',gold,2.6)+
   path('M40 17Q60 12 80 17V28H40ZM42 79H78V91Q60 95 42 91Z',pine)+
   path('M51 90L69 90Q66 100 72 113L63 111L60 116L57 111L48 113Q54 104 51 90Z',red,ink,2.6)+
   line('M57 95L55 107M62 95L64 107',sun,2)+
   path('M40 24Q60 20 80 24C112 29 111 75 80 83Q60 88 40 83C9 75 8 29 40 24Z',base,ink,3.5)+
   `<g opacity=".22">${flat('M19 58Q62 93 101 54Q93 92 42 82Q22 76 19 58',ink)}${flat('M24 48Q29 27 51 26Q94 21 98 42Q58 32 24 48',white)}</g>`+
   `<g opacity=".38">${line('M41 25Q18 52 41 81M52 24Q39 53 52 84M68 24Q81 53 68 84M79 25Q102 52 79 81',ink,2.2)}</g>`+
   line('M42 20Q60 17 78 20M45 89Q60 91 75 89',sun,3)+mark();
}

function egg(){
 const shell=(base,tint)=>path('M0-35C19-34 29-1 27 11Q24 34 0 35Q-24 35-27 12C-29-5-18-35 0-35Z',tint)+
   flat('M-1-33C15-32 23-5 19 9Q14 27-9 26Q-29 19-25 1Q-17-32-1-33',base)+
   line('M-17-3Q-16-15-8-21',white,5)+dot(-18,5,2.1,white)+dot(11,17,1.5,tan)+dot(15,12,1.6,tan);
 return shadow(97)+turn(-24,at(43,54,1.08,shell(tan,brown)),43,54)+turn(23,at(75,66,1.02,shell(paper,tan)),75,66);
}
function pork(){
 return shadow(98)+
   path('M43 39C21 19 41 5 56 13Q74 20 57 40L51 38C70 13 25 12 48 35Z',red)+
   path('M10 59Q7 48 21 43C42 26 63 25 86 33Q108 37 109 56L106 81C91 105 75 102 59 95Q49 89 27 93Q12 92 10 76Z',rust)+
   path('M12 56Q11 41 37 42Q50 27 71 30C98 31 109 47 107 55Q100 69 81 71C55 72 49 59 27 66Q15 71 12 56Z',coral,ink,2.8)+
   path('M16 56Q13 46 36 46C55 45 61 56 84 54Q96 53 100 45Q110 60 87 66C63 71 55 55 32 61Q20 65 16 56Z',red,null)+
   flat('M13 64C26 80 33 58 64 73Q90 84 106 63L105 73Q86 92 60 81Q40 71 28 78Q18 80 13 75Z',paper)+
   path('M13 79Q17 88 34 85Q53 81 66 91C86 99 95 88 106 78L106 85Q86 110 59 97Q52 92 36 94Q15 99 13 79Z',tan,ink,2.2)+
   line('M25 49Q34 47 44 54M52 38Q55 43 63 44L80 42M68 43Q72 51 82 52L88 60M30 53L28 59',paper,3)+
   line('M23 83Q36 79 52 84M69 85Q79 89 86 84',coral,2.6)+
   oval(47,38,9,4,rust,ink,2.1)+line('M49 37L54 27',rust,4.6);
}
function candle(){
 const wax=path('M-11 0H11V50Q0 55-11 50Z',red)+
   flat('M4 2H10V49L4 51Z',rust)+oval(0,0,11,4,coral,ink,2.6)+
   line('M-6 7V26M-6 32V38',sun,3.1)+
   path('M-9 3Q-5 4-4 10Q-1 15 1 8Q3 2 7 9L8 3Q0 6-9 3Z',coral,rust,1.5)+
   line('M-9 43Q0 47 9 43',gold,2.5)+line('M0-1V-9',ink,3)+
   path('M0-6Q-14-10-7-22Q-1-28-1-35Q17-15 0-6Z',gold,ink,2.7)+
   flat('M0-8Q-6-12-1-22Q6-14 0-8Z',paper);
 return shadow(102)+path('M13 82H107L97 96Q65 108 23 97Z',rust)+
   oval(60,82,47,12,gold)+oval(60,82,40,8,brown,ink,2)+at(42,39,1,wax)+at(78,42,.92,wax)+
   line('M25 92Q55 101 93 93',sun,2.4);
}
function candy(){
 const twist=(base,foil)=>path('M-14-4L-35-17L-33-5L-38 1L-34 6L-36 16L-14 6M15-5L35-15L33-7L37-1L33 6L36 15L16 6',foil)+
   line('M-31-5L-20-1L-30 5M31-5L21-1L31 6',brown,2.4)+
   path('M-21-10Q0-24 21-10L20 10Q0 23-21 10Z',base)+
   path('M-13-12L-3 14L5 15L-4-15ZM4-15L13 12L20 9L13-13Z',paper,ink,1.7)+
   line('M-17-7L-12-9',white,3);
 return shadow(98)+turn(20,at(58,38,1.23,twist(jade,sun)),58,38)+turn(-23,at(58,74,1.38,twist(red,gold)),58,74);
}
function box(){
 return shadow(101)+
   path('M17 48L100 36V87L62 105L18 88Z',red)+
   path('M63 64L101 48V87L63 105Z',rust)+
   path('M12 41L54 26L107 38V54L63 72L12 56Z',coral)+
   path('M12 41L54 25L107 38L62 59Z',red)+
   path('M35 32L47 28L91 45L91 92L80 97V50Z',tan,ink,2.2)+
   path('M30 94V48L72 29L84 32L43 52V98Z',sun,ink,2.3)+
   line('M63 60V102M16 52L27 55M46 61L61 66L77 60M93 54L103 50',ink,2.1)+
   path('M57 36C32 14 25 40 47 40L57 37Q39 27 41 16Q53 5 60 31Q70 5 82 16Q84 27 61 37C90 43 95 20 73 31L61 35Z',gold)+
   oval(59,35,8,7,sun,ink,2.5)+dot(57,32,2,white);
}
function bag(){
 const latch=path('M-6-9H6V6L3 9H-3L-6 6Z',gold,ink,2.5)+line('M-3-3H3M0 2V5',ink,2);
 return shadow(101,46)+turn(-6,
   path('M38 32V23Q38 15 47 15H71Q80 15 80 24V33H70V25H48V33Z',brown)+
   path('M13 43Q11 37 22 31L100 31Q108 32 108 44V87L98 98H18L11 91Z',tan)+
   path('M10 46Q10 38 18 38H91Q99 38 99 47V90Q99 99 90 99H19Q10 99 10 90Z',jade)+
   flat('M12 49H97V70H12Z',pine)+
   path('M26 39H36V98H26ZM73 39H83V98H73Z',brown,ink,2.4)+
   line('M10 55H98L106 48M13 86Q26 85 23 97M86 97Q85 85 97 86',ink,2.5)+
   line('M28 70V91M76 70V91M46 83H65',tan,2.6)+at(31,55,1,latch)+at(78,55,1,latch)+
   turn(14,path('M45 40L49 31L58 30L65 39L65 62H45Z',paper,ink,2.3)+flower(55,50,.44,red)+dot(54,35,2,brown),55,38));
}

// Ceramics share their foot and glaze. The rim and contents remain separate
// so the empty place at the table is recognisable at the smallest size.
function porcelain(glaze,broth){
 return shadow(100)+
   path('M40 89H80V99Q60 107 40 99Z',glaze)+
   path('M13 54C16 110 102 110 107 54Z',paper)+
   flat('M22 75Q81 96 101 60Q93 95 60 94Q31 91 22 75Z',mist)+
   line('M18 68Q60 86 102 68',glaze,4.2)+
   line('M27 79Q60 94 93 79',glaze,2.5)+
   oval(60,54,47,19,glaze)+oval(60,53,42,15,white,ink,1.9)+
   oval(60,55,38,11,broth,null);
}
function bowl(){
 return steam()+porcelain(jade,gold)+
   repeat(5,i=>at(0,i*3,1,line('M28 49Q41 40 54 48T85 47',i%2?tan:paper,3)))+
   path('M38 55Q33 47 41 26L59 23Q58 33 56 38Q51 46 56 55Z',paper,brown,2.3)+
   repeat(5,i=>line(`M${38+4*i} 55C${25+6*i} 48 ${48+4*i} 39 ${43+4*i} 26`,paper,i===2?5:3.3))+
   line('M37 53Q34 43 43 36L44 30M52 53Q48 46 56 35L56 28',brown,1.7)+
   stem('M34 25L103 10',rust,3.4)+stem('M36 30L107 19',red,3.4)+
   sprig(69,55,-12,.67)+dot(69,57,4,red)+line('M29 53L35 54M77 62L84 60',jade,3.6);
}
function tofu(){
 const curd=path('M-14-4L-3-11L14-5L12 7L0 12L-13 6Z',paper,ink,2.2)+
   flat('M1 0L13-5L11 6L0 11Z',tan)+line('M-10-3L1 1L1 9',tan,2)+dot(-4,-4,1.3,gold);
 return shadow(99)+steam()+
   path('M20 52Q6 41 6 57Q6 71 23 72M98 52Q114 42 114 57Q114 72 98 72',brown)+
   path('M16 58Q15 100 60 100Q105 100 104 58Z',rust)+
   line('M25 82Q55 99 94 82',gold,3.4)+oval(60,59,45,22,brown)+oval(60,58,40,17,gold,ink,2.1)+
   at(44,45,1.07,curd)+at(70,43,1.09,curd)+at(84,56,.93,curd)+at(36,59,1,curd)+at(60,63,1.12,curd)+
   line('M32 52L39 49M69 56L75 52M51 43L57 47M60 66L67 64M78 43L82 47',jade,3.7)+
   dot(56,53,3.5,red)+dot(43,62,3,red)+dot(79,60,2.7,red);
}
function noodles(){
 return steam()+porcelain(red,brown)+
   repeat(4,i=>at(0,i*4,1,line('M25 46Q39 39 53 46T81 45Q89 42 94 50',gold,3.4)+line('M31 45Q41 41 55 46T79 46',sun,1.6)))+
   path('M30 47Q34 26 53 36Q59 41 54 47Z',brown,ink,2.2)+
   line('M37 39L45 36M40 36L44 41',paper,2)+
   path('M76 55C58 48 73 30 87 42Q94 51 86 55L82 51Q84 43 76 46L80 51Z',coral,ink,2.3)+
   line('M72 41L76 44M82 41L81 45M86 48L90 47',white,2.1)+
   line('M42 56L53 49M67 59L78 54M56 43L62 39M57 55L64 62M33 49L40 54',jade,4.3)+
   line('M29 70Q60 81 91 70',sun,2);
}
function chopsticks(){
 return porcelain(sea,white)+
   line('M25 54Q31 43 54 44M78 45Q91 47 94 54',mist,3.7)+
   stem('M19 85L95 18',rust,4)+stem('M26 89L103 24',red,4)+
   line('M82 28L85 31M88 23L91 26M92 31L95 34M96 27L99 30',sun,2.4);
}

function stamp(){
 return shadow(100)+
   path('M15 74L43 60L91 70L103 90L74 107L17 92Z',red,ink,2.5)+
   path('M19 57L46 42L94 55V83L66 98L19 84Z',brown)+
   path('M19 58L66 70V98L19 85Z',tan)+
   path('M19 57L46 42L94 55L66 70Z',gold)+
   path('M36 56Q34 51 42 46Q45 42 40 35C27 8 82 7 74 32Q68 43 74 47Q81 49 77 56Q62 64 36 56Z',jade)+
   flat('M66 19Q77 22 71 34Q65 47 73 51Q61 56 52 54Q65 44 63 34Z',pine)+
   line('M43 28Q46 21 55 21',mist,3.6)+line('M41 50Q56 55 72 50M24 80L60 88M74 88L89 79',sun,2.5)+
   line('M29 89L61 96M71 99L94 86',rust,2.6);
}
function slippers(){
 const shoe=path('M-19-16C-22-54 23-54 20-15L18 26C18 50-20 50-18 26Z',paper)+
   path('M-18-17C-18-50 19-50 18-17L15 26C14 42-15 42-15 26Z',rust,ink,2.2)+
   path('M-12-7H12L11 24C11 36-12 36-11 24Z',tan,ink,2)+
   path('M-21-10C-25-52 24-56 21-10L18 8Q0-3-18 8Z',jade)+
   line('M-17 3Q0-6 17 3',sun,2.6)+flower(0,-20,.62,red);
 return shadow(101)+turn(8,at(34,58,1.04,shoe),34,58)+turn(11,at(83,58,1.04,shoe),83,58);
}
function pillow(){
 return shadow(95)+turn(-12,
   path('M14 39L9 29Q9 19 24 26Q61 14 96 27Q112 20 110 32L107 42Q115 61 106 77Q116 98 95 91Q61 105 23 92Q3 99 11 81Q5 60 14 39Z',rust)+
   path('M14 36L10 27L26 28Q63 16 95 28L108 27L103 41Q111 59 103 72L108 85L93 81Q63 94 25 82L11 87L16 73Q8 55 14 36Z',red,ink,2.3)+
   path('M28 28Q59 17 90 28Q83 56 90 82Q58 92 28 82Q35 53 28 28Z',paper,ink,2.3)+
   line('M33 30Q39 56 33 80M85 30Q79 56 85 80',gold,2.3)+
   line('M42 68Q61 66 75 40',pine,3)+sprig(56,61,153,.37)+sprig(64,52,11,.43)+
   flower(54,48,.71,coral)+dot(70,67,4,red)+
   line('M15 35L23 42M14 81L22 71M99 40L105 32M96 70L105 80',sun,2.5));
}
function dream(){
 const scales=repeat(3,i=>at(0,i*7,1,line('M43 44Q48 53 55 45Q60 55 68 47Q72 54 78 48',rust,2)));
 return line('M15 77Q3 69 14 61Q7 73 25 73M82 17Q103 15 99 31Q96 38 90 32',jade,3)+
   dot(20,52,3,sea)+dot(27,38,2.8,jade)+dot(107,40,2.8,jade)+
   path('M47 42Q63 18 91 29Q109 40 103 63Q91 49 77 51Z',coral)+
   path('M59 77Q78 87 100 71Q101 84 89 91Q102 97 100 110Q73 108 59 92Z',red)+
   line('M72 88Q86 87 93 80M72 92Q87 94 94 103',sun,2.7)+
   path('M76 89C55 102 18 83 30 44Q35 23 55 16L67 11L77 22Q92 39 71 61Q53 77 76 89Z',gold)+
   flat('M32 46Q36 25 57 18L66 14Q83 27 77 45Q67 54 59 70Q58 87 70 89C51 92 30 79 32 46Z',coral)+
   flat('M65 57Q37 69 40 41L34 42Q27 81 60 87Q48 78 65 57Z',sun)+scales+
   path('M53 40Q67 52 80 38Q88 26 67 11Q45 13 33 38Q41 46 53 40Z',red,ink,2.7)+
   path('M45 48Q53 55 37 71Q25 66 24 55Q38 57 45 48Z',gold,ink,2.3)+
   line('M33 61L42 56M67 17Q45 22 37 39M57 44Q65 60 79 48',paper,2.6)+
   oval(52,29,8,8,paper,ink,2.4)+dot(54,28,4.4,ink)+dot(55,26,1.6,white)+
   line('M63 15Q51 2 37 14Q30 21 25 17M72 19Q92 15 83 7',brown,2.4);
}
function bell(){
 return shadow(103)+
   path('M46 30C33 4 87 1 75 30H66Q72 12 58 17Q49 18 55 30Z',gold)+
   path('M20 87Q29 75 30 47Q30 26 51 23H69Q88 26 90 47Q90 74 100 87L106 96Q61 110 14 96Z',pine)+
   flat('M25 86Q32 67 33 44Q39 24 61 25Q78 39 70 91Z',jade)+
   path('M28 41Q59 33 92 41L93 49Q65 41 27 49Z',gold,ink,2.3)+
   path('M23 71Q59 64 97 71L99 79Q63 72 21 79Z',tan,ink,2.3)+
   path('M16 86Q58 76 104 86L106 94Q62 103 14 94Z',gold)+
   oval(60,95,46,7,ink)+oval(60,95,39,4,brown,null)+
   line('M38 38Q59 32 81 38M37 69V50M83 69V50',sun,2.2)+
   repeat(5,i=>oval(40+10*i,57+Math.abs(i-2),3.2,4.2,gold,ink,1.8))+
   line('M46 30Q53 26 64 28M27 88L52 86',paper,2.9);
}
function drum(){
 return shadow(100)+
   path('M18 46H102Q111 62 102 87Q60 111 18 87Q8 62 18 46Z',red)+
   flat('M74 54L100 48Q109 68 100 85L82 92Q89 68 74 54Z',rust)+
   path('M18 74Q60 97 102 74L101 87Q60 109 18 87Z',gold,ink,2.6)+
   oval(60,47,44,19,brown)+oval(60,43,43,18,white)+oval(60,44,38,14,paper,tan,1.9)+
   repeat(9,i=>{const x=22+9.5*i;return oval(x,59+11*Math.sin(i*Math.PI/8),2.8,3,sun,ink,1.7)})+
   stem('M18 14L66 45',tan,4.1)+stem('M101 12L49 50',gold,4.1)+
   oval(66,45,6,5,red,ink,2.2)+oval(48,50,6,5,red,ink,2.2);
}
function gong(){
 return shadow(106)+
   path('M15 26H24V96H33V105H8V96H15ZM96 26H105V96H112V105H87V96H96Z',red)+
   path('M10 30Q2 12 20 18L27 21Q35 10 47 17Q60 1 74 17Q84 11 94 21L105 17Q116 17 110 30Z',rust)+
   line('M16 24H104M19 36V81M100 36V82',gold,2.5)+
   line('M39 30L42 47M81 30L78 47M26 77L37 72M94 77L84 73',ink,3)+
   oval(60,65,34,34,brown)+oval(60,63,32,32,gold,ink,2.6)+
   oval(60,62,26,26,sun,brown,2)+oval(60,62,14,14,tan,ink,2.4)+
   oval(57,59,9,8,gold,null)+line('M42 53Q46 43 60 42M51 60Q52 54 58 54',white,3.3)+
   stem('M106 101L76 74',pine,4.3)+oval(75,73,8,9,red,ink,2.5)+dot(73,70,2.5,coral);
}

const objects={riceNoodles,thread,pomelo,longan,abalone,clam,cake,dumpling,loquat,redCake,orange,cane,egg,pork,candle,candy,basket,box,bag,lantern,bowl,tofu,noodles,chopsticks,stamp,slippers,pillow,dream,bell,drum,gong};
export function objectArt(id,{color,pattern=0}={}){
 const part=typeof id==='string'&&Object.prototype.hasOwnProperty.call(objects,id)?objects[id]:null;
 const art=part?part(color,pattern):'';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${art}</svg>`;
}
