// [name, color, weight, length, power, control, sides]  (1-10 game stats, not real-world measurements)
export const PENS = [
 ['Reynolds Trimax',0x2a5bd6,4,6,6,5],['Reynolds Trimax Gold',0xe0a800,4,6,7,5],['Uniball Eye',0x2b3a55,5,6,6,8],
 ['Pilot V5',0x3aa0ff,3,7,6,8],['Pilot V7',0xff8c1a,4,7,7,7],['Pentel EnerGel',0x00b894,5,6,7,7],
 ['Hauser XO',0x19e6ff,2,5,5,6],['Rorito Teramax',0xe63946,4,6,6,5],['Rorito Fantaglide',0x9b5de5,3,5,6,7],
 ['Cello Gripper',0x2ecc71,5,6,6,9],['Cello Pinpoint',0x5dade2,3,6,5,8],['Linc Glycer',0xff5fa2,3,5,5,7],
 ['Flair Carbonix',0x4b4f58,6,7,8,5],['Classmate Octane',0xffc400,4,6,7,6],['Flair Writometer',0x1abc9c,5,8,6,6],
 ['Cello Butterflow',0xf39c12,3,5,5,8],['Reynolds 045',0x1e90ff,3,6,5,6],['Cello Technotip',0xc0392b,4,6,6,7],
 ['Nataraj Classic',0xd35400,4,7,5,5],['Reynolds Liquiflo',0x3498db,4,6,6,7],['Flair Fighter',0xff2e2e,7,7,8,4],
 ['DOMS Hexel',0x8e44ad,4,7,6,6,6],['Cello Tri-Mate',0x27ae60,4,6,6,6,3],['Parker Vector',0xbfc5cf,8,7,7,8],['Parker Jotter',0xe0e4ea,8,6,7,7]
].map(([name,col,w,l,p,c,s],i)=>({id:i,name,col,w,l,p,c,s:s||24,
  L:1.9+.12*l, R:.12+.004*w, m:.6+.15*w, pow:.85+.03*p, ctrl:c}));
