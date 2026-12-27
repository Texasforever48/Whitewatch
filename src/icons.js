// Small manuscript ornaments. Paths only, so repetitions need no shared identifiers.
globalThis.icon = (() => {
  const ink='#28241c', gold='#e9cc86', pearl='#f7e6b7', brass='#b38544',
        shell='#fffae2', red='#993e2b', indigo='#153c56', pine='#113932';
  const stroke=(c,w)=>w?' stroke="'+c+'" stroke-width="'+w+'"':'';
  const path=(d,c=gold,w=0,s=ink)=>'<path d="'+d+'" fill="'+c+'"'+stroke(s,w)+'/>';
  const line=(d,c=gold,w=1.7)=>path(d,'none',w,c);
  const dot=(x,y,r,c=pearl,w=0,s=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"'+stroke(s,w)+'/>';
  const group=(t,body)=>'<g transform="'+t+'">'+body+'</g>';
  const mirror=body=>group('translate(48 0) scale(-1 1)',body);
  const wheel=(n,body,angle=0)=>Array.from({length:n},(_,i)=>group('rotate('+(angle+i*360/n)+' 24 24)',body)).join('');
  const four=(body,angle=0)=>wheel(4,body,angle);
  // The light counter and collectable share a compass rose with alternating rays.
  const sun=dot(24,24,16.7,ink,1.2,ink)+dot(24,24,15.2,'#f1c460')
    +dot(24,24,13.5,'#9e5325',.9,ink)
    +wheel(8,path('M21.7 11L24 4.1L26.3 11L24 14Z','#efb94d',1.05),22.5)
    +four(path('M17 18L24 1 31 18 24 26Z','#d08c2f',1.25)+path('M24 3.2V24L18.1 18Z','#ffe48a'))
    +four(path('M19.3 18L24 4.5 28.7 18 24 23Z',gold,1.2)
      +path('M24 6.6L24 22 20.4 17.8Z',shell),45)
    +dot(24,24,8.3,'#e6aa36',1.3)+dot(24,24,6.2,pearl,.9,'#8c461a')
    +path('M24 16.9L25.5 22.4 31.1 24 25.5 25.6 24 31.1 22.5 25.6 16.9 24 22.5 22.4Z',shell,.85,'#8f5e25');
  // Silver tree. The crown forks into leaves and ends in a single lozenge.
  const boughs=path('M23 31Q24 25 17 24Q11 23 12 17Q13 21 18 21.5Q21 22 23 24Q22.6 19 18 17.4Q15 16.3 15.3 12.2Q16.5 15.1 19 15Q19 13 18.4 10.7Q21.4 12.1 20.9 16.6L24 19.5 24 31Z',shell)
    +path('M17 26Q20.5 26 21 30Q17.9 29.9 17 26ZM12.5 13.1Q16.7 15.6 15.9 18.8Q12 18 12.5 13.1Z',pearl)
    +path('M24 24Q24 31 18.4 31.7L21.8 32.2 20.2 34.8 24 32.4Z',shell);
  const shield=path('M4 5.5Q14 6 24 2.1Q34 6 44 5.5L42.6 21.4Q41 35.9 24 46Q7 36 5.4 21.4Z',gold,1.9)
    +path('M7.8 8.6Q17.3 8 24 5.4Q30.7 8 40.2 8.6L39 21.2Q37 34 24 42Q11 34 9 21.2Z',indigo,1.15)
    +path('M24 8L26.4 12.6 24 17.1 21.6 12.6Z',shell)+boughs+mirror(boughs)
    +path('M23.1 16H24.9L26.2 31 24 36.4 21.8 31Z',shell)
    +dot(24,39,1.15)+dot(11.3,11.7,.9)+dot(36.7,11.7,.9);
  const sword=path('M4 40L14 30 18 34 8 44Z',red,1.4)
    +line('M7.2 38.1L10.2 41.1M9.7 35.6L12.7 38.6',gold,1.3)
    +path('M11 31L36 6 45 3 42 12 17 37Z',pearl,1.7)
    +path('M42.7 5.3L41 11 17 35 14 34Z',brass)
    +line('M17.6 30.4L38.7 9.3',ink,1.05)
    +path('M4.5 23L10 24.6 10 27 21 38H23.5L25 43.5 19.6 42.3 17 38 10 31 5.7 28.4Z',gold,1.5)
    +path('M2.4 42.5L5.5 38.6 9.4 42.5 5.5 45.7Z',gold,1.1)
    +dot(14.2,33.8,3.1,gold,1.2)+dot(14.2,33.8,1.3,red);
  const book=group('rotate(-8 24 24)',
    path('M40 4H13Q7 4 7 10V38Q7 43 13 43H40Z',red,1.8,gold)
    +path('M39 34H13Q7.2 34 8 38.1Q8.6 41 12.7 41H39Z',pearl,1.15)
    +line('M12 37H38M15 39H35',brass,.8)
    +line('M13.2 5V33M17 8H36V29.6H17Z',gold,1.35)
    +path('M6 10H14V13H6ZM6 25H14V28H6ZM32 4H40V12ZM32 33H40V25Z',gold)
    +path('M26.5 9.3L29 15.8 35.2 19 29 22.1 26.5 28.2 24 22.1 17.8 19 24 15.8Z',gold)
    +path('M26.5 14.7L29.2 19 26.5 23.2 23.8 19Z',pine)
    +path('M17 36H23V46.3L20 43.6 17 46.3Z',red,1.1));
  const horn=path('M2.2 14Q2 35 15 38Q25 41 36 31L23.4 15Q18 25 12 25Q5 24 5.3 13Z',gold,1.45)
    +path('M5.6 25Q14 37 27.3 23L31.8 29Q17 44 5.6 25Z',brass)
    +line('M8.1 29Q18 39 30.2 26.5',ink,1.15)
    +path('M21 15.8L25.6 12.5 39.1 30.8 34.6 34.3Z',pearl,1.6)
    +line('M23.8 16.5L34.8 31.1',brass,1.4)
    +path('M16 23L20 21 26.2 36.1 21.4 38Z',pearl,1.2)
    +line('M18.6 23.6L23.1 35.2',red,1.4)
    +path('M1.2 11.6L6.8 11 7.4 15 1.5 15.8Z',pearl,1);
  const sound=horn+line('M32.5 11.6Q38.4 13 39.4 20.1M34.6 5Q45.2 8.3 45.8 20.2',pearl,2.7);
  const mute=horn+line('M33.6 6.2L45.5 18.3M45.5 6.2L33.6 18.3',pearl,3.5);
  const pillar=path('M7 6H21L18 11V37L21 42H7L10 37V11Z',gold)
    +line('M10 10H18M10 38H18M15.8 13.1V34.9',pine,1.3)
    +path('M10 24L14 19 18 24 14 29Z',pearl);
  const full=four(path('M4.4 4.4L20 5 16 9H11.7L20.4 17.7 17.7 20.4 9 11.7V16L5 20Z',gold));
  const exit=four(path('M20 20L4 19 8 15H12.7L4.2 6.5 6.5 4.2 15 12.7V8L19 4Z',gold));
  const cross=wheel(4,path('M4.5 8.9L8.9 4.5 11 9 26.4 23.4 23.4 26.4 9 11Z',pearl))
    +path('M24 17L31 24 24 31 17 24Z',gold,1.3)+dot(24,24,2.45,red);
  const undo=path('M3 21L20 6 17.3 16Q42 12 44.6 38Q35 22 17.5 25.3L20 35Z',gold,1.6)
    +line('M8 21Q30 12 40 29',ink,1.5)
    +path('M11 27L17.2 26.9 18.4 32Z',brass)+dot(11,21,1.55,pearl);
  const star=path('M24 2L30 16 45.6 17.6 34.3 28.3 37.5 44.5 24 36 10.5 44.5 13.7 28.3 2.4 17.6 18 16Z',gold,2.1)
    +wheel(5,path('M24 5.6L29.6 17.6 24 24Z',brass)+line('M24 7L24 22',ink,1.1))
    +dot(24,24,5.4,pearl,1.15)+path('M24 20L27.6 24 24 28 20.4 24Z',red);
  const icons={sun,shield,swords:mirror(sword)+sword,book,sound,mute,pause:pillar+mirror(pillar),
    play:path('M10 5L43 24 10 43Z',gold)+path('M14 11L36 24 14 37Z',pine)+path('M17 16L31 24 17 32Z',pearl),
    full,exit,close:cross,undo,star};
  const svg=Object.create(null);
  for(const [name,body] of Object.entries(icons))
    svg[name]='<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 48 48" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
  return name=>svg[name]||'';
})();
