/* Generadores de cálculos: cada llamada crea una pregunta con números nuevos. */
(function(g){
const R=(a,b,s=1)=>a+s*Math.floor(Math.random()*(Math.floor((b-a)/s)+1)),P=a=>a[Math.floor(Math.random()*a.length)];
const Z=(x,d)=>Math.sign(x)*Math.round(Math.abs(x)*10**d+1e-7)/10**d;
const N=(x,d=0)=>((x=Z(x,d))<0?'−':'')+Math.abs(x).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const E=(x,d=0)=>{x=Z(x,d);const s=Math.abs(x).toFixed(d).split('.');s[0]=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return(x<0?'−':'')+s.join(',')};
const U=(u,d=0)=>x=>N(x,d)+(u?(u==='%'?'%':' '+u):''),D=(d=0)=>x=>(x<0?'−':'')+'$'+N(Math.abs(x),d);
// opciones: [valor correcto, porqué], errores [[valor, porqué]...]; descarta repetidos y ordena
function mk(base,ok,bad,f){
  bad=[bad[0],...bad.slice(1).sort(()=>Math.random()-.5)];
  const o=[[ok[0],ok[1],1]],seen=new Set([f(ok[0])]);
  for(const b of bad){if(o.length===4)break;const t=f(b[0]);if(!isFinite(b[0])||seen.has(t)||(b[0]<0&&!base.neg))continue;seen.add(t);o.push([b[0],b[1],0])}
  if(o.length<4)return null;
  const dir=Math.random()<.5?1:-1;o.sort((a,b)=>dir*(a[0]-b[0]));
  return Object.assign(base,{o:o.map(x=>[f(x[0]),x[1]]),c:o.findIndex(x=>x[2]),num:true,calc:true});
}
const G={};
const def=(id,cap,tema,fn)=>{G[id]={id,cap,s:cap.slice(0,2),tema,fn}};

def('c2c','1D2','Cash-to-cash cycle',()=>{const i=R(30,80,5),r=R(20,60,5),p=R(20,55,5);
 return mk({neg:1,q:`A company holds ${i} days of inventory, collects from customers in ${r} days on average, and pays suppliers in ${p} days. What is its cash-to-cash cycle time?`,pasos:[`Inventory days + AR days − AP days`,`${i} + ${r} − ${p} = **${i+r-p} days**`]},
 [i+r-p,'Suma los días con el dinero atrapado (inventario y cobro) y resta los días que financian los proveedores.'],
 [[i+r+p,'Suma los días de pago. Pagar más tarde acorta el ciclo, así que se restan.'],[i-r+p,'Intercambia los signos de accounts receivable y accounts payable.'],[i+r,'Es el ciclo sin descontar los días de pago a proveedores.'],[i-p,'Olvida los días que tardan en pagar los clientes.']],U('days'))});

def('nivel','2B2','Level production (MTS)',()=>{const n=P([4,6,12]),a=R(6,20)*100,z=R(2,18)*100,rate=R(8,30)*100,d=rate*n+a-z;if(a===z||d<=0)return null;
 return mk({q:`A make-to-stock product family has total forecast demand of ${N(d)} units over the next ${n} months. Opening inventory is ${N(a)} units and the target ending inventory is ${N(z)} units. Under a level strategy, what is the monthly production rate?`,pasos:[`Producción total = demanda − inventario inicial + inventario final deseado`,`${E(d)} − ${E(a)} + ${E(z)} = ${E(rate*n)}`,`${E(rate*n)} / ${n} meses = **${E(rate)}**`]},
 [rate,'Se produce la demanda, menos lo que ya hay, más lo que debe quedar, repartido por igual.'],
 [[d/n,'Es la demanda media. Olvida ajustar el inventario inicial y el final.'],[(d+a-z)/n,'Tiene los signos al revés: suma el inventario inicial y resta el final.'],[(d-a)/n,'Resta el inventario inicial, pero olvida añadir el final deseado.'],[(d+z)/n,'Añade el inventario final, pero no descuenta el inicial.']],U('units'))});

def('nivelinv','2B2','Ending inventory (level plan)',()=>{const a=R(3,9)*100,p=R(5,9)*100,d=[R(4,11)*100,R(4,11)*100,R(4,11)*100],e=a+3*p-d[0]-d[1]-d[2];if(e<=0||a+p<d[0]||a+2*p<d[0]+d[1])return null;
 return mk({q:`A family follows a level production plan of ${N(p)} units per month. Opening inventory is ${N(a)} units. Based on the sales plan below, what is the ending inventory in month 3?`,tb:[['Month','1','2','3'],['Sales plan',...d.map(x=>N(x))]],pasos:[`Inventario final = inventario anterior + producción − ventas`,`Mes 1: ${E(a)} + ${E(p)} − ${E(d[0])} = ${E(a+p-d[0])}`,`Mes 2: ${E(a+p-d[0])} + ${E(p)} − ${E(d[1])} = ${E(a+2*p-d[0]-d[1])}`,`Mes 3: ${E(a+2*p-d[0]-d[1])} + ${E(p)} − ${E(d[2])} = **${E(e)}**`]},
 [e,'Arrastra el inventario mes a mes hasta el tercero.'],
 [[a+2*p-d[0]-d[1],'Es el inventario al final del mes 2. Falta un periodo.'],[e-a,'Olvida el inventario inicial.'],[a+p-d[2],'Solo calcula el mes 3 y parte del inventario inicial, sin arrastrar los meses anteriores.'],[e+p,'Suma una producción de más.'],[e+100,'Error de suma: repasa el arrastre mes a mes.']],U('units'))});

def('mto','2B2','Level production (MTO, backlog)',()=>{const n=P([4,6,12]),a=R(6,20)*100,z=R(2,18)*100,rate=R(8,30)*100,d=rate*n-a+z;if(a===z||d<=0)return null;
 return mk({q:`A make-to-order family expects ${N(d)} units of new orders over ${n} months. The opening backlog is ${N(a)} units and management wants a closing backlog of ${N(z)} units. What level monthly production rate is required?`,pasos:[`Producción total = pedidos nuevos + backlog inicial − backlog final`,`${E(d)} + ${E(a)} − ${E(z)} = ${E(rate*n)}`,`${E(rate*n)} / ${n} = **${E(rate)}**`]},
 [rate,'El backlog inicial está pendiente de producir, así que suma. El que se deja al final resta.'],
 [[(d-a+z)/n,'Trata el backlog como si fuera inventario. Los signos son los contrarios.'],[d/n,'Ignora el cambio de backlog.'],[(d+a)/n,'Elimina todo el backlog, pero el objetivo es dejar una parte.'],[(d-z)/n,'Olvida producir el backlog inicial.']],U('units'))});

def('sma','3B4','Moving average',()=>{const v=[0,0,0,0,0].map(()=>R(80,160,5)),m=(v[2]+v[3]+v[4])/3;if(m%1)return null;
 return mk({q:`Using a three-period moving average, what is the forecast for period 6?`,tb:[['Period','1','2','3','4','5'],['Demand',...v]],pasos:[`Media de los **tres últimos** periodos`,`(${v[2]} + ${v[3]} + ${v[4]}) / 3 = **${m}**`]},
 [m,'Usa los tres periodos más recientes: 3, 4 y 5.'],
 [[Math.round((v[0]+v[1]+v[2])/3),'Usa los tres periodos más antiguos.'],[Math.round(v.reduce((a,b)=>a+b)/5),'Es la media de los cinco periodos.'],[v[4],'Es el último dato: naive forecast.'],[Math.round((v[3]+v[4])/2),'Es una media de solo dos periodos.']],U('units'))});

def('wma','3B4','Weighted moving average',()=>{const v=[R(80,160,10),R(80,160,10),R(80,160,10)],w=P([[.5,.3,.2],[.6,.3,.1],[.5,.4,.1]]),m=v[2]*w[0]+v[1]*w[1]+v[0]*w[2];
 return mk({q:`Demand in January, February and March was ${v[0]}, ${v[1]} and ${v[2]} units. A weighted moving average uses weights of ${w[0].toFixed(1)}, ${w[1].toFixed(1)} and ${w[2].toFixed(1)}, with the largest weight on the most recent month. What is the April forecast?`,pasos:[`El peso mayor va al mes más reciente`,`${v[2]} × ${E(w[0],1)} + ${v[1]} × ${E(w[1],1)} + ${v[0]} × ${E(w[2],1)} = **${E(m)}**`]},
 [m,'Marzo lleva el peso mayor y enero el menor.'],
 [[v[0]*w[0]+v[1]*w[1]+v[2]*w[2],'Invierte los pesos: da el mayor al mes más antiguo.'],[Math.round((v[0]+v[1]+v[2])/3),'Es una media simple, sin pesos.'],[v[2],'Es solo el dato de marzo.'],[v[2]*w[0]+v[0]*w[1]+v[1]*w[2],'Cruza los pesos de enero y febrero.']],U('units'))});

def('ses','3B4','Exponential smoothing',()=>{const f=R(10,30)*10,a1=f+P([-1,1])*R(2,8)*10,a2=f+P([-1,1])*R(2,8)*10,al=P([.1,.2,.3]),f2=f+al*(a1-f),f3=f2+al*(a2-f2);
 return mk({q:`The forecast for period 1 was ${f} units. Actual demand was ${a1} units in period 1 and ${a2} units in period 2. Using exponential smoothing with α = ${al}, what is the forecast for period 3?`,pasos:[`Forecast nuevo = anterior + α × (actual − anterior)`,`Periodo 2: ${f} + ${E(al,1)} × (${a1} − ${f}) = ${E(f2,1)}`,`Periodo 3: ${E(f2,1)} + ${E(al,1)} × (${a2} − ${E(f2,1)}) = **${E(f3,1)}**`]},
 [f3,'Encadena los dos periodos: el forecast del periodo 2 es la base del 3.'],
 [[f2,'Es el forecast del periodo 2. Falta actualizarlo con la demanda real del periodo 2.'],[f+al*(a2-f),'Salta el periodo 2 y corrige directamente el forecast del periodo 1.'],[a2+al*(f2-a2),'Invierte los pesos: da α al forecast y 1 − α a la demanda.'],[f2-al*(a2-f2),'Cambia el signo de la corrección.'],[(f+a1+a2)/3,'Es una media simple de los tres datos.']],U('units',1))});

def('mad','3C1','MAD',()=>{const f=[0,0,0,0].map(()=>R(90,140,5)),e=[0,0,0,0].map(()=>P([-1,1])*R(2,20)),s=e.reduce((a,b)=>a+Math.abs(b),0),b=e.reduce((a,b)=>a+b,0);if(s%4||!b)return null;
 return mk({neg:1,q:`What is the mean absolute deviation (MAD) for these four periods?`,tb:[['Period','1','2','3','4'],['Forecast',...f],['Actual',...f.map((x,i)=>x+e[i])]],pasos:[`Errores absolutos: ${e.map(Math.abs).join(', ')}`,`Suma = ${s}`,`${s} / 4 = **${E(s/4,2)}**`]},
 [s/4,'Media de los errores sin signo.'],
 [[b/4,'Es el error medio con signo. Los positivos y negativos se compensan.'],[s,'Es la suma de los errores absolutos. Falta dividir entre 4.'],[Math.sqrt(e.reduce((a,x)=>a+x*x,0)/4),'Es la raíz del MSE, no el MAD.'],[s/3,'Divide entre n − 1 en vez de n.']],U('units',2))});

def('mape','3C1','MAPE',()=>{const a=[P([100,200]),P([50,100,200]),P([80,160,200])],e=[P([-1,1])*R(10,30,10),P([-1,1])*R(5,20,5),P([-1,1])*R(8,40,8)],m=a.reduce((t,x,i)=>t+Math.abs(e[i])/x,0)/3*100,f=a.map((x,i)=>x-e[i]);
 return mk({neg:1,q:`What is the mean absolute percent error (MAPE) for these three periods?`,tb:[['Period','1','2','3'],['Actual',...a],['Forecast',...f]],pasos:[`Cada error se divide entre la demanda **real**`,a.map((x,i)=>`${Math.abs(e[i])}/${x} = ${E(Math.abs(e[i])/x*100,1)}%`).join('; '),`Media de los tres: **${E(m,1)}%**`]},
 [m,'Media de |actual − forecast| / actual.'],
 [[a.reduce((t,x,i)=>t+Math.abs(e[i])/f[i],0)/3*100,'Divide entre el forecast. El denominador es la demanda real.'],[m*3,'Suma los porcentajes, pero no divide entre el número de periodos.'],[a.reduce((t,x,i)=>t+e[i]/x,0)/3*100,'Conserva el signo de los errores, así que se compensan.'],[a.reduce((t,x,i)=>t+Math.abs(e[i]),0)/3,'Es el MAD en unidades, no un porcentaje.']],U('%',1))});

def('ts','3C1','Tracking signal',()=>{const mad=R(4,20),k=P([-5,-4,-3,-2.5,2.5,3,4,5]),s=k*mad;if(s%1)return null;
 const e=[R(-10,10),R(-10,10),0];e[2]=s-e[0]-e[1];const F=[R(200,260,10),R(200,260,10),R(200,260,10)],A=F.map((x,i)=>x+e[i]);if(A.some(x=>x<20))return null;
 return mk({neg:1,q:`The MAD for an item is ${mad} units. Using the data below, what is the tracking signal at the end of period 3?`,tb:[['Period','1','2','3'],['Forecast',...F],['Actual',...A]],pasos:[`Error = actual − forecast: ${e.map(x=>E(x)).join(', ')}`,`Suma algebraica = ${E(s)}`,`${E(s)} / ${mad} = **${E(k,1)}**`,k>0?'Positivo: la demanda real supera al forecast, que se queda corto.':'Negativo: la demanda real queda por debajo del forecast, que se pasa.']},
 [k,'Suma algebraica de (actual − forecast) dividida entre el MAD.'],
 [[-k,'Calcula forecast − actual y le sale el signo contrario.'],[e.reduce((a,x)=>a+Math.abs(x),0)/mad,'Suma los errores absolutos. El tracking signal conserva el signo.'],[s/3/mad,'Divide además entre el número de periodos.'],[e[2]/mad,'Usa solo el último error, no el acumulado.'],[k+1,'Error de suma en los errores acumulados.']],U('',1))});

def('estac','3B4','Seasonal index',()=>{const b=R(10,40)*100,i=P([.6,.75,.8,1.2,1.25,1.4,1.5]),y=b*4;
 return mk({q:`Annual demand for next year is forecast at ${N(y)} units. The seasonal index for quarter 3 is ${i.toFixed(2)}. What is the seasonalized forecast for quarter 3?`,pasos:[`Media por trimestre: ${E(y)} / 4 = ${E(b)}`,`${E(b)} × ${E(i,2)} = **${E(b*i)}**`]},
 [b*i,'Demanda media del trimestre multiplicada por su índice.'],
 [[b,'Es la media trimestral sin aplicar el índice.'],[b/i,'Divide entre el índice. Eso sirve para desestacionalizar.'],[y*i,'Aplica el índice al total anual, sin pasarlo a trimestre.'],[y*i/12,'Divide entre 12 meses en vez de 4 trimestres.']],U('units'))});

def('pabdtf','4E2','PAB y demand time fence',()=>{const ini=R(30,70,5),L=P([60,80,100]),f=[0,0,0,0].map(()=>R(25,50)),c=[f[0]+R(-12,12),f[1]+R(-12,12),R(8,24),R(2,18)];
 const m=[0,L,0,L],pab=[];let p=ini;for(let i=0;i<4;i++){p+=m[i]-(i<2?c[i]:Math.max(f[i],c[i]));pab.push(p)}if(pab.some(x=>x<0)||f[0]+f[1]===c[0]+c[1])return null;
 let q=ini,all=ini,co=ini,su=ini;for(let i=0;i<3;i++){all+=m[i]-f[i];co+=m[i]-c[i];su+=m[i]-f[i]-c[i]}
 return mk({q:`On-hand inventory is ${ini} units and the demand time fence is at the end of period 2. What is the projected available balance (PAB) at the end of period 3?`,tb:[['Period','1','2','3','4'],['Constrained demand',...f],['Customer orders',...c],['MPS',...m]],pasos:[`Antes de la DTF solo se restan los **customer orders**`,`P1: ${ini} + ${m[0]} − ${c[0]} = ${pab[0]}`,`P2: ${pab[0]} + ${m[1]} − ${c[1]} = ${pab[1]}`,`Después se resta el **mayor** de demanda y pedidos`,`P3: ${pab[1]} + ${m[2]} − ${Math.max(f[2],c[2])} = **${pab[2]}**`]},
 [pab[2],'Pedidos antes de la demand time fence y el mayor de los dos después.'],
 [[all,'Resta la demanda prevista en todos los periodos. Antes de la DTF solo cuentan los pedidos.'],[co,'Resta los pedidos también después de la DTF. Ahí se usa el mayor de los dos.'],[pab[1],'Es el PAB del periodo 2.'],[su,'Suma demanda y pedidos. El pedido ya forma parte de la demanda.'],[pab[2]+c[2],'Descuenta los pedidos de la demanda después de la DTF. Se usa el mayor completo.']],U('units'))});

def('alloc','4F2','Inventario disponible con allocations',()=>{const oh=R(12,30)*10,al=R(3,8)*10,sr=R(4,12)*10,gr=R(8,25)*10,a=oh-al+sr-gr;if(a<0)return null;
 return mk({q:`A component has ${oh} units on hand, of which ${al} are allocated to released orders. A scheduled receipt of ${sr} units is due in period 1, and gross requirements in period 1 are ${gr} units. What is the projected available at the end of period 1?`,pasos:[`Disponible al inicio = on hand − allocated = ${oh} − ${al} = ${oh-al}`,`${oh-al} + ${sr} − ${gr} = **${a}**`]},
 [a,'Lo allocated está en el almacén, pero ya comprometido: se resta.'],
 [[oh+sr-gr,'Olvida restar la cantidad allocated.'],[oh-al-gr,'Olvida el scheduled receipt.'],[oh+al+sr-gr,'Suma la cantidad allocated en vez de restarla.'],[oh-al+sr,'No descuenta los gross requirements.'],[a+10,'Error de cálculo.']],U('units'))});

def('atp1','4G2','ATP discreto (periodo 1)',()=>{const oh=R(20,60,5),m=P([0,50,80]),c=[R(8,25),R(5,20),R(5,20),R(2,12)],M=[m,0,80,0],v=oh+m-c[0]-c[1];if(v<=0)return null;
 return mk({q:`On-hand inventory is ${oh} units. Using the discrete method, what is the available-to-promise (ATP) quantity in period 1?`,tb:[['Period','1','2','3','4'],['Forecast',...c.map(()=>R(20,35))],['Customer orders',...c],['MPS',...M]],pasos:[`Periodo 1: on hand + MPS − pedidos **hasta el siguiente MPS**`,`El siguiente MPS llega en el periodo 3, así que cuentan los pedidos de 1 y 2`,`${oh} + ${m} − (${c[0]} + ${c[1]}) = **${v}**`]},
 [v,'Suma el inventario inicial y resta los pedidos hasta el próximo MPS.'],
 [[oh+m-c[0],'Solo resta los pedidos del periodo 1. El periodo 2 se sirve con el mismo inventario.'],[oh+m-c[0]-c[1]-c[2],'Resta también los pedidos del periodo 3, que cubre el nuevo MPS.'],[Math.max(0,oh+m-c.reduce((a,b)=>a+b)),'Resta los pedidos de todo el horizonte.'],[oh+m,'No descuenta los pedidos ya comprometidos.']],U('units'))});

def('atp2','4G2','ATP discreto frente a acumulado',()=>{const oh=R(20,60,5),L=P([50,60,80]),c=[R(8,22),R(5,18),R(8,22),R(4,14),R(2,8)],M=[0,0,L,0,L],a1=oh-c[0]-c[1],v=L-c[2]-c[3],cu=Math.random()<.4;if(a1<=0||v<=0)return null;
 return mk({q:`On-hand inventory is ${oh} units. What is the ${cu?'cumulative ATP (with look-ahead)':'discrete ATP'} in period 3?`,tb:[['Period','1','2','3','4','5'],['Customer orders',...c],['MPS',...M]],pasos:[`ATP discreto P1 = ${oh} − (${c[0]} + ${c[1]}) = ${a1}`,`ATP discreto P3 = ${L} − (${c[2]} + ${c[3]}) = ${cu?v:`**${v}**`}`,cu?`Acumulado = ${a1} + ${v} = **${a1+v}**`:`El discreto no arrastra los ${a1} del periodo 1. El acumulado sería ${a1+v}`]},
 [cu?a1+v:v,cu?'El acumulado arrastra el ATP anterior y le suma el del periodo.':'MPS del periodo menos los pedidos hasta el siguiente MPS, sin arrastrar nada.'],
 [[cu?v:a1+v,cu?'Es el ATP discreto: no arrastra lo disponible del periodo 1.':'Es el ATP acumulado: arrastra lo disponible del periodo 1.'],[L-c[2],'Solo resta los pedidos del periodo 3. El periodo 4 no tiene MPS y sale de este mismo lote.'],[L,'No descuenta ningún pedido.'],[L-c[2]-c[3]-c[4],'Resta también los pedidos del periodo 5, que cubre otro MPS.'],[a1,'Es el ATP del periodo 1.']],U('units'))});

def('net','4F2','Net requirements',()=>{const g1=R(8,20)*10,pa=R(2,7)*10,sr=R(1,6)*10,v=g1-pa-sr;if(v<=0||pa===sr)return null;
 return mk({q:`For period 4, gross requirements are ${g1} units, the prior projected available is ${pa} units, and a scheduled receipt of ${sr} units is due. No safety stock is held. What is the net requirement?`,pasos:[`Net = gross − scheduled receipts − prior projected available`,`${g1} − ${sr} − ${pa} = **${v}**`]},
 [v,'Lo que falta después de usar lo disponible y lo que está por llegar.'],
 [[g1-pa,'Olvida el scheduled receipt.'],[g1-sr,'Olvida el inventario disponible.'],[g1,'Es la necesidad bruta.'],[g1-pa+sr,'Suma el scheduled receipt en vez de restarlo.']],U('units'))});

def('por','4F2','Planned order release',()=>{const pa=R(3,8)*10,lt=P([1,2]),gr=[R(1,3)*10,R(1,4)*10,R(2,5)*10,R(3,6)*10,R(2,5)*10,R(1,4)*10],Q=P([100,120,150]);let p=pa,k=-1;for(let i=0;i<6;i++){if(p-gr[i]<0){k=i+1;break}p-=gr[i]}if(k<4)return null;const r=k-lt;
 const f=x=>x>0&&x<7?'Period '+x:'x';
 return mk({q:`On-hand inventory is ${pa} units, the lot size is ${Q} units, lead time is ${lt} period${lt>1?'s':''}, and there are no scheduled receipts. In which period should the first planned order release be made?`,tb:[['Period',1,2,3,4,5,6],['Gross req.',...gr]],pasos:[`El inventario aguanta hasta el periodo ${k-1} (quedan ${p})`,`En el periodo ${k} hacen falta ${gr[k-1]}: ahí va el planned order **receipt**`,`Release = ${k} − lead time ${lt} = **periodo ${r}**`]},
 [r,'Periodo del primer net requirement menos el lead time.'],
 [[k,'Es el periodo del planned order receipt. Falta restar el lead time.'],[k+lt,'Suma el lead time en vez de restarlo.'],[k-1,'Es el último periodo cubierto con inventario.'],[r-1,'Libera un periodo antes de lo necesario.'],[1,'No hace falta liberar ya: hay inventario suficiente.'],[r+1,'Se queda a medio camino al restar el lead time.']],f)});

def('dep','4F2','Dependent demand (explosión)',()=>{const po=R(4,12)*10,u=P([2,3,4]),oh=R(3,12)*10,ot=R(2,6)*10,v=po*u+ot-oh;if(v<=0)return null;
 return mk({q:`Product A has a planned order release of ${po} units in week 5. Each A uses ${u} units of component B. In the same week there is independent service demand of ${ot} units for B, and ${oh} units of B are projected available. What is the net requirement for B in week 5?`,pasos:[`Demanda dependiente: ${po} × ${u} = ${po*u}`,`Gross = ${po*u} + ${ot} (service parts) = ${po*u+ot}`,`Net = ${po*u+ot} − ${oh} = **${v}**`]},
 [v,'El release del padre por la cantidad por unidad, más la demanda independiente, menos lo disponible.'],
 [[po*u-oh,'Olvida la demanda independiente de repuestos.'],[po*u+ot,'Es la necesidad bruta.'],[po+ot-oh,'No multiplica por la cantidad de B que lleva cada A.'],[po*u-ot-oh,'Resta la demanda de repuestos. Es una necesidad más, así que suma.'],[po*u,'Es solo la demanda dependiente.']],U('units'))});

def('be','5A3','Break-even point',()=>{const p=R(12,60,2),v=p-P([4,5,8,10,12]),x=R(4,30)*100,f=x*(p-v);if(v<3)return null;
 return mk({q:`An item sells for $${p} per unit. Variable cost is $${v} per unit and fixed costs are $${N(f)}. What is the break-even volume?`,pasos:[`Break-even = costes fijos / (precio − coste variable)`,`${E(f)} / (${p} − ${v}) = **${E(x)}**`]},
 [x,'Cada unidad aporta precio menos coste variable para cubrir los costes fijos.'],
 [[Math.round(f/p),'Divide entre el precio. Olvida que cada unidad tiene un coste variable.'],[Math.round(f/v),'Divide entre el coste variable.'],[Math.round(f/(p+v)),'Suma el coste variable al precio en vez de restarlo.']],U('units'))});

def('op','6C1','Order point',()=>{const w=R(4,40)*25,lt=R(2,6),ss=R(2,16)*25,y=w*52,dd=w*lt;
 return mk({q:`Annual demand for an item is ${N(y)} units, spread evenly over 52 weeks. Replenishment lead time is ${lt} weeks and safety stock is ${N(ss)} units. What is the order point?`,pasos:[`Demanda semanal: ${E(y)} / 52 = ${E(w)}`,`DDLT = ${E(w)} × ${lt} = ${E(dd)}`,`Order point = DDLT + SS = ${E(dd)} + ${E(ss)} = **${E(dd+ss)}**`]},
 [dd+ss,'Demanda durante el lead time más el safety stock.'],
 [[dd,'Es solo la DDLT. Falta el safety stock.'],[dd-ss,'Resta el safety stock en vez de sumarlo.'],[(w+ss)*lt,'Multiplica el safety stock por el lead time. Se suma una sola vez.'],[w+ss,'Usa una sola semana de demanda.']],U('units'))});

def('sssd','6C3','Safety stock con SD',()=>{const t=P([[90,1.28,1.6],[95,1.65,2.06],[98,2.05,2.56],[99,2.33,2.91]]),mad=Math.random()<.4,s=R(4,20)*10,v=s*(mad?t[2]:t[1]);
 return mk({q:`${mad?'The MAD of the forecast error':'The standard deviation of demand'} over the lead time is ${s} units. Management wants a ${t[0]}% customer service level. The safety factors for ${t[0]}% are ${t[1].toFixed(2)} (standard deviation) and ${t[2].toFixed(2)} (MAD). How much safety stock is needed?`,pasos:[`Usa el factor de la medida que te dan: ${mad?'MAD':'SD'}`,`${s} × ${E(mad?t[2]:t[1],2)} = **${E(v)}**`]},
 [v,'Desviación multiplicada por el factor de su propia columna.'],
 [[s*(mad?t[1]:t[2]),'Usa el factor de la otra columna (SD y MAD no son intercambiables).'],[s*t[0]/100,'Multiplica por el nivel de servicio en vez de por el factor.'],[s,'Es una sola desviación: equivale a un factor de 1.'],[s*2*(mad?t[2]:t[1]),'Dobla el resultado sin motivo.']],U('units'))});

def('ltadj','6C3','Safety stock al cambiar el lead time',()=>{const [a,b]=P([[1,4],[4,9],[4,1],[9,4],[2,8],[4,16],[8,2],[9,16],[3,12]]),s=R(5,30)*12,v=s*Math.sqrt(b/a);
 return mk({q:`An item carries ${s} units of safety stock with a lead time of ${a} week${a>1?'s':''}. The lead time changes to ${b} week${b>1?'s':''} and the service level stays the same. What is the approximate new safety stock?`,pasos:[`SS nuevo = SS antiguo × √(LT nuevo / LT antiguo)`,`${s} × √(${b}/${a}) = ${s} × ${E(Math.sqrt(b/a),2)} = **${E(v)}**`]},
 [v,'La variabilidad crece con la raíz cuadrada del lead time.'],
 [[s*b/a,'Escala en proporción directa. Falta la raíz cuadrada.'],[s,'Lo deja igual. Si cambia el lead time, cambia la incertidumbre que hay que cubrir.'],[s*Math.sqrt(a/b),'Invierte el cociente: va el lead time nuevo entre el antiguo.'],[s*a/b,'Invierte el cociente y olvida la raíz.']],U('units'))});

def('eoq','6C2','EOQ',()=>{const q=R(2,20)*100,h=P([1,2,4,5]),c=P([5,10,20,25,40]),i=h/c;if(i<.08||i>.4)return null;const S=P([20,25,40,50,80,100]),A=q*q*h/(2*S);if(A%1||A<q*2||A>q*60)return null;
 return mk({q:`Annual demand is ${N(A)} units, ordering cost is $${S} per order, unit cost is $${c}, and the annual carrying cost rate is ${N(i*100,i*100%1?1:0)}%. What is the economic order quantity?`,pasos:[`Coste de mantener una unidad al año: ${c} × ${E(i*100,i*100%1?1:0)}% = $${E(h)}`,`EOQ = √(2 × ${E(A)} × ${S} / ${E(h)}) = √${E(q*q)}`,`= **${E(q)}**`]},
 [q,'√(2AS / ic), con el coste de mantener en dinero por unidad y año.'],
 [[Math.round(Math.sqrt(A*S/h)),'Olvida el 2 dentro de la raíz.'],[Math.round(Math.sqrt(2*A*S/i)),'Usa el porcentaje sin multiplicarlo por el coste unitario.'],[Math.round(Math.sqrt(2*A*S/c)),'Usa el coste unitario completo como coste de mantener.'],[q*2,'Dobla el resultado.']],U('units'))});

def('avg','6C1','Average inventory',()=>{const q=R(4,40)*50,s=R(1,12)*50;if(q/2===s||q===s)return null;
 return mk({q:`An item is replenished in fixed lots of ${N(q)} units and carries ${N(s)} units of safety stock. Demand is steady. What is the average inventory?`,pasos:[`El lote baja de ${E(q)} a 0: de media, ${E(q/2)}`,`El safety stock está siempre: ${E(s)}`,`${E(q/2)} + ${E(s)} = **${E(q/2+s)}**`]},
 [q/2+s,'Medio lote más todo el safety stock.'],
 [[q+s,'Es el inventario máximo, justo al recibir el pedido.'],[q/2,'Olvida el safety stock.'],[(q+s)/2,'Divide también el safety stock, que no baja en condiciones normales.'],[q,'Es el lote completo.']],U('units'))});

def('turn','6B4','Inventory turnover',()=>{const q=R(4,30)*100,s=R(1,8)*50,av=q/2+s,t=R(4,24),d=av*t,c=R(5,40,5);if(d<q*2)return null;
 return mk({q:`An item has annual demand of ${N(d)} units and a unit cost of $${c}. It is ordered in lots of ${N(q)} units, with ${N(s)} units of safety stock. What is the expected annual inventory turnover?`,pasos:[`Average inventory = Q/2 + SS = ${E(q/2)} + ${E(s)} = ${E(av)}`,`Turns = ${E(d)} / ${E(av)} = **${t}**`,`El coste unitario se cancela: está arriba (COGS) y abajo (inventario).`]},
 [t,'Demanda anual entre inventario medio (Q/2 + SS).'],
 [[d/(q+s),'Divide entre el inventario máximo, Q + SS.'],[d/q,'Divide entre Q: es el número de pedidos al año.'],[d/(q/2),'Olvida el safety stock.'],[av/d*100,'Invierte la división.']],U('turns',1))});

def('dos','6B4','Days of supply',()=>{const u=R(10,90,5),ds=R(8,45),oh=u*ds,y=u*250;
 return mk({q:`Inventory on hand is ${N(oh)} units. Annual usage is ${N(y)} units over 250 working days. How many days of supply are on hand?`,pasos:[`Uso diario: ${E(y)} / 250 = ${u}`,`${E(oh)} / ${u} = **${ds}**`]},
 [ds,'Inventario entre uso medio diario.'],
 [[oh/(y/365),'Usa 365 días naturales en vez de los 250 laborables.'],[y/oh,'Es la rotación, no los días.'],[oh/(y/52),'Son semanas de suministro.'],[ds*2,'Dobla el resultado.']],U('days',1))});

def('poq','6C2','Period order quantity',()=>{const av=R(6,20)*10,n=P([2,3]),eoq=av*n,r=[0,0,0,0].map(()=>av+R(-4,4)*10),v=r.slice(0,n).reduce((a,b)=>a+b);if(v===eoq)return null;
 return mk({q:`The EOQ for an item is ${eoq} units and average weekly usage is ${av} units. Net requirements are shown below. Using period order quantity, what is the size of the first order?`,tb:[['Week','1','2','3','4'],['Net req.',...r]],pasos:[`Periodos por pedido: ${eoq} / ${av} = ${n}`,`Se piden los net requirements de esas ${n} semanas`,`${r.slice(0,n).join(' + ')} = **${v}**`]},
 [v,'El EOQ solo da el número de periodos. La cantidad es la suma de sus net requirements.'],
 [[eoq,'Pide el EOQ. En POQ el EOQ solo sirve para calcular cuántos periodos cubrir.'],[r[0],'Es lot-for-lot: cubre una sola semana.'],[r.slice(0,n+1).reduce((a,b)=>a+b),'Cubre un periodo de más.'],[r.reduce((a,b)=>a+b),'Cubre todo el horizonte.'],[n*r[0],'Multiplica la primera semana por los periodos en vez de sumar cada una.']],U('units'))});

def('fifo','6B2','FIFO y LIFO',()=>{const up=Math.random()<.6,p1=R(10,30),p2=p1+(up?1:-1)*R(2,6),q1=R(5,15)*10,q2=R(5,15)*10,s=R(6,20)*10,l=q1+q2-s;if(l<=0||p2<4||s<=Math.min(q1,q2)||l===s)return null;
 const m=P(['FIFO','LIFO']),w=P(['ending inventory','cost of goods sold']),fi=s<=q1?s*p1:q1*p1+(s-q1)*p2,li=s<=q2?s*p2:q2*p2+(s-q2)*p1,T=q1*p1+q2*p2,V={FIFO:[T-fi,fi],LIFO:[T-li,li]},k=w[0]==='e'?0:1,o=m==='FIFO'?'LIFO':'FIFO';
 const sale=m==='FIFO'?'primero lo más antiguo':'primero lo más reciente';
 return mk({q:`A company buys ${q1} units at $${p1} and later ${q2} units at $${p2}. It then sells ${s} units. Using ${m}, what is the ${w}?`,pasos:[`**Qué sale** con ${m}: ${sale}`,m==='FIFO'?(s<=q1?`${s} × ${p1} = $${E(fi)}`:`${q1} × ${p1} + ${s-q1} × ${p2} = $${E(fi)}`):(s<=q2?`${s} × ${p2} = $${E(li)}`:`${q2} × ${p2} + ${s-q2} × ${p1} = $${E(li)}`),`Eso es el COGS`,`**Qué queda**: total comprado $${E(T)} − $${E(V[m][1])} = $${E(V[m][0])}`,`Te piden ${k?'el COGS':'el inventario final'}: **$${E(V[m][k])}**`]},
 [V[m][k],k?`Con ${m} sale ${sale}, y eso es el COGS.`:`Con ${m} sale ${sale}. El inventario final es lo que queda.`],
 [[V[o][k],`Es el resultado con ${o}.`],[V[m][1-k],k?'Es el inventario final: lo que queda, no lo que sale.':'Es el COGS: lo que sale, no lo que queda.'],[V[o][1-k],`Usa ${o} y además confunde lo que sale con lo que queda.`],[T/(q1+q2)*(k?s:l),'Usa el coste medio ponderado.']],D())});

def('ipos','6C1','Inventory position',()=>{const oh=R(5,40)*10,oo=R(5,40)*10,bo=R(1,8)*10,v=oh+oo-bo;if(oh===oo)return null;
 return mk({q:`An item has ${oh} units on hand, ${oo} units on order with suppliers, and ${bo} units on backorder. What inventory position should be compared with the order point?`,pasos:[`On hand + on order − backorders`,`${oh} + ${oo} − ${bo} = **${v}**`]},
 [v,'Cuenta también lo que ya viene de camino y descuenta lo que se debe a clientes.'],
 [[oh-bo,'Ignora lo que está pedido. Provocaría pedidos duplicados.'],[oh,'Es solo el on hand.'],[oh+oo+bo,'Suma los backorders. Son unidades que se deben, así que se restan.'],[oh+oo,'Olvida los backorders.']],U('units'))});

def('rs','6C1','Target level (R, S)',()=>{const d=R(10,80,5),r=P([5,7,10,14]),l=R(2,6),ss=R(4,20)*10,S=d*(r+l)+ss,oh=R(5,Math.floor(S/20))*10,q=S-oh,ask=Math.random()<.5;if(q<=0)return null;
 return mk({q:`An item is reviewed every ${r} days, with a lead time of ${l} days, average demand of ${d} units per day and safety stock of ${ss} units. ${ask?'What is the target inventory level?':`At today's review ${oh} units are on hand and nothing is on order. What quantity should be ordered?`}`,pasos:[`Target = demanda × (periodo de revisión + lead time) + SS`,`${d} × (${r} + ${l}) + ${ss} = ${ask?`**${E(S)}**`:E(S)}`].concat(ask?[]:[`Pedido = target − on hand = ${E(S)} − ${oh} = **${E(q)}**`])},
 ask?[S,'Cubre la demanda hasta que llegue el pedido siguiente, más el safety stock.']:[q,'Repone hasta el nivel objetivo.'],
 (ask?[[d*r+ss,'Olvida el lead time.'],[d*l+ss,'Es un order point: olvida el periodo de revisión.'],[d*(r+l),'Olvida el safety stock.'],[d*(r-l)+ss,'Resta el lead time en vez de sumarlo.']]
 :[[S,'Es el nivel objetivo. Falta restar lo que ya hay.'],[d*r+ss-oh,'Olvida el lead time.'],[d*(r+l)-oh,'Olvida el safety stock.'],[d*l+ss-oh,'Calcula el nivel como un order point: olvida el periodo de revisión.'],[d*r,'Repone solo la demanda del periodo de revisión.'],[S+oh,'Suma el inventario existente.']]),U('units'))});

def('cr','7A2','Critical ratio',()=>{const hoy=R(20,120),t=R(4,20),l=P([4,5,8,10,16,20]),v=t/l;if(t===l||(v*100)%1)return null;
 return mk({q:`Today is day ${hoy}. An order is due on day ${hoy+t} and has ${l} days of lead time remaining. What is its critical ratio?`,pasos:[`Tiempo hasta la entrega: ${hoy+t} − ${hoy} = ${t} días`,`CR = ${t} / ${l} = **${E(v,2)}**`,v<1?'Menor que 1: va con retraso y tiene más prioridad.':'Mayor que 1: va adelantado.']},
 [v,'Tiempo que queda entre trabajo que queda.'],
 [[l/t,'Invierte el cociente.'],[Math.abs(t-l),'Es la diferencia entre los dos, más parecida al slack.'],[(hoy+t)/l,'Usa la fecha de entrega sin restar la de hoy.'],[t/(t+l),'Divide entre la suma de ambos tiempos.']],U('',2))});

def('slack','7A2','Slack time',()=>{const hoy=R(20,120),t=R(8,20),w=R(3,12),n=P([2,3,4]),v=t-w;if(v===0)return null;
 return mk({neg:1,q:`Today is day ${hoy}. An order is due on day ${hoy+t}, with ${w} days of setup and run time remaining across ${n} operations. What is its slack time?`,pasos:[`Slack = due date − fecha actual − tiempo de operación restante`,`${hoy+t} − ${hoy} − ${w} = **${E(v)}**`]},
 [v,'Días de margen después de hacer todo el trabajo.'],
 [[t,'Olvida restar el trabajo pendiente.'],[v/n,'Es el slack por operación.'],[t/w,'Divide como en un critical ratio.'],[w-t,'Invierte la resta.']],x=>N(x,x%1?1:0)+' days')});

def('takt','7B3','Takt time',()=>{const h=P([7,7.5,8]),t=P([1,2]),des=P([20,30,45]),av=(h*60-des)*t,d=R(4,40)*15,v=av*60/d;if(v%1)return null;
 return mk({q:`A plant runs ${t} shift${t>1?'s':''} of ${h} hours per day, with ${des} minutes of planned breaks per shift. Customer demand is ${d} units per day. What is the takt time?`,pasos:[`Tiempo disponible: ${t} × (${E(h*60)} − ${des}) = ${E(av)} min`,`= ${E(av*60)} segundos`,`${E(av*60)} / ${d} = **${E(v)} s**`]},
 [v,'Tiempo disponible, sin las paradas previstas, entre la demanda del cliente.'],
 [[h*60*t*60/d,'No descuenta las pausas previstas.'],[(h*60-des)*60/d*(t===1?2:1),t===1?'Cuenta dos turnos.':'Usa un solo turno.'],[d/av*60,'Invierte el cociente.'],[(h*60*t-des)*60/d+(t===1?5:0),t===1?'Error de cálculo.':'Descuenta la pausa de un solo turno.']],U('seconds',0))});

def('rated','7C2','Rated capacity',()=>{const m=R(2,5),h=P([8,16]),d=5,u=R(75,95,5),e=R(80,120,5),av=m*h*d,v=av*u*e/1e4;if(e===100)return null;
 return mk({q:`A work center has ${m} machines, each scheduled ${h} hours per day, ${d} days per week. Utilization is ${u}% and efficiency is ${e}%. What is the rated weekly capacity in standard hours?`,pasos:[`Tiempo disponible: ${m} × ${h} × ${d} = ${av} h`,`${av} × ${E(u/100,2)} × ${E(e/100,2)} = **${E(v,1)}**`]},
 [v,'Available time × utilization × efficiency.'],
 [[av,'Es el tiempo disponible, sin utilization ni efficiency.'],[av*u/100,'Olvida la efficiency.'],[av*e/100,'Olvida la utilization.'],[av*u/e,'Divide entre la efficiency en vez de multiplicar.']],U('hours',1))});

def('uti','7C2','Utilization y efficiency',()=>{const av=R(10,20)*10,w=R(Math.ceil(av*.7/2),Math.floor(av*.95/2))*2,s=R(Math.ceil(w*.8),Math.floor(w*1.15)),k=P(['utilization','efficiency']);if(s===w)return null;
 return mk({q:`Last week a work center had ${av} hours available. It actually worked ${w} hours and produced ${s} standard hours of output. What was its ${k}?`,pasos:[k==='utilization'?`Utilization = horas trabajadas / horas disponibles`:`Efficiency = horas estándar producidas / horas trabajadas`,k==='utilization'?`${w} / ${av} = **${E(w/av*100,1)}%**`:`${s} / ${w} = **${E(s/w*100,1)}%**`]},
 [k==='utilization'?w/av*100:s/w*100,k==='utilization'?'Cuánto del tiempo disponible se usó.':'Cuánto se produjo frente al estándar en el tiempo trabajado.'],
 [[k==='utilization'?s/w*100:w/av*100,k==='utilization'?'Es la efficiency.':'Es la utilization.'],[s/av*100,'Es utilization × efficiency: compara el output estándar con el tiempo disponible.'],[k==='utilization'?av/w*100:w/s*100,'Invierte el cociente.']],U('%',1))});

def('load','7C2','Load frente a capacity',()=>{const cap=R(10,20)*10,o=[[R(20,60,5),R(5,15)/10,R(1,4)],[R(20,60,5),R(5,15)/10,R(1,4)]],l=o.reduce((a,x)=>a+x[0]*x[1]+x[2],0),r=o.reduce((a,x)=>a+x[0]*x[1],0);if(l/cap<.4||l/cap>1.4)return null;
 return mk({q:`A work center has a rated capacity of ${cap} standard hours for the week. Two orders are scheduled there, as shown below. What is the load as a percentage of capacity?`,tb:[['Order','Units','Run h/unit','Setup h'],['X',o[0][0],o[0][1],o[0][2]],['Y',o[1][0],o[1][1],o[1][2]]],pasos:[`X: ${o[0][0]} × ${E(o[0][1],1)} + ${o[0][2]} = ${E(o[0][0]*o[0][1]+o[0][2],1)} h`,`Y: ${o[1][0]} × ${E(o[1][1],1)} + ${o[1][2]} = ${E(o[1][0]*o[1][1]+o[1][2],1)} h`,`${E(l,1)} / ${cap} = **${E(l/cap*100,1)}%**`,l>cap?'Pasa del 100%: el work center está sobrecargado.':'Por debajo del 100%: la carga cabe.']},
 [l/cap*100,'Setup más run de cada pedido, entre la capacidad.'],
 [[r/cap*100,'Olvida las horas de setup.'],[cap/l*100,'Invierte el cociente.'],[o.reduce((a,x)=>a+x[0]*(x[1]+x[2]),0)/cap*100,'Multiplica el setup por las unidades. Se hace una vez por pedido.'],[(o[0][0]*o[0][1]+o[0][2])/cap*100,'Solo cuenta el pedido X.']],U('%',1))});

def('io','7D2','Input/output control',()=>{const b=R(10,40),p=R(20,40),ai=[0,0,0].map(()=>p+R(-6,6)),ao=[0,0,0].map(()=>p+R(-6,6)),I=ai.reduce((a,c)=>a+c),O=ao.reduce((a,c)=>a+c),v=b+I-O;if(v<0||I===O)return null;
 return mk({neg:1,q:`A work center starts with a backlog of ${b} standard hours. What is the backlog at the end of week 3?`,tb:[['Week','1','2','3'],['Actual input',...ai],['Actual output',...ao]],pasos:[`Backlog final = inicial + input − output`,`${b} + ${I} − ${O} = **${v}**`]},
 [v,'Lo que entra aumenta la cola y lo que sale la reduce.'],
 [[b-I+O,'Invierte los signos de input y output.'],[I-O,'Olvida el backlog inicial.'],[b+ai[2]-ao[2],'Solo usa la semana 3.'],[b,'Supone que el backlog no cambia.'],[b+ai[0]-ao[0],'Se queda en la semana 1.']],U('hours'))});

def('raiz','8A2','Square root rule',()=>{const [a,b]=P([[1,4],[4,1],[9,4],[4,9],[2,8],[8,2],[9,1],[16,4],[4,16],[5,20]]),s=R(5,40)*60,v=s*Math.sqrt(b/a);
 return mk({q:`A company serves its market from ${a} DC${a>1?'s':''} with ${N(s)} units of total safety stock. If it moves to ${b} DC${b>1?'s':''} and keeps the same service level, what total safety stock should it expect?`,pasos:[`SS nuevo = SS actual × √(DC futuros / DC actuales)`,`${E(s)} × √(${b}/${a}) = **${E(v)}**`,b<a?'Centralizar reduce el safety stock: las variaciones se compensan.':'Más ubicaciones, más safety stock, pero no en proporción.']},
 [v,'El safety stock varía con la raíz cuadrada del número de ubicaciones.'],
 [[s*b/a,'Escala en proporción directa. Falta la raíz.'],[s*Math.sqrt(a/b),'Invierte el cociente: van los DC futuros entre los actuales.'],[s,'Supone que no cambia.'],[s*a/b,'Invierte el cociente y olvida la raíz.']],U('units'))});

def('cpk','9D8','Cp y Cpk',()=>{const s=P([.01,.02,.05]),m=10,h=P([6,9,12])*s/ (1),l=m-h,u=m+h,d=P([1,2,3])*s,mean=m+P([-1,1])*d,cp=(u-l)/(6*s),ck=Math.min(u-mean,mean-l)/(3*s),k=P(['Cp','Cpk','Cpk']),f=x=>N(x,2);
 return mk({q:`A dimension has a lower specification limit of ${l.toFixed(2)} mm and an upper specification limit of ${u.toFixed(2)} mm. The process mean is ${mean.toFixed(2)} mm and the standard deviation is ${s.toFixed(2)} mm. What is the ${k}?`,pasos:k==='Cp'?[`Cp = (USL − LSL) / 6σ`,`${E(u-l,2)} / ${E(6*s,2)} = **${E(cp,2)}**`,`Cp ignora el centrado. El Cpk sería ${E(ck,2)}.`]:[`Hasta el USL: ${E(u-mean,2)} / ${E(3*s,2)} = ${E((u-mean)/(3*s),2)}`,`Hasta el LSL: ${E(mean-l,2)} / ${E(3*s,2)} = ${E((mean-l)/(3*s),2)}`,`Cpk es el **menor**: **${E(ck,2)}**`,`El Cp sería ${E(cp,2)}: la diferencia mide el descentrado.`]},
 k==='Cp'?[cp,'Ancho de la especificación entre seis sigmas. No mira la media.']:[ck,'Distancia de la media al límite más cercano entre tres sigmas.'],
 [[k==='Cp'?ck:cp,k==='Cp'?'Es el Cpk: tiene en cuenta el descentrado.':'Es el Cp: supone que el proceso está centrado.'],[Math.max(u-mean,mean-l)/(3*s),'Usa el límite más lejano.'],[ck/2,'Divide la distancia al límite entre 6σ en vez de 3σ.'],[cp*2,'Divide entre 3σ el ancho completo.']],f)});

def('oee','9D2','OEE',()=>{const a=R(80,95,5),p=R(80,95,5),q=R(90,99),v=a*p*q/1e4;
 return mk({q:`A machine has availability of ${a}%, performance of ${p}% and quality of ${q}%. What is its overall equipment effectiveness (OEE)?`,pasos:[`Availability × performance × quality`,`${E(a/100,2)} × ${E(p/100,2)} × ${E(q/100,2)} = **${E(v,1)}%**`]},
 [v,'Producto de los tres factores.'],
 [[(a+p+q)/3,'Es la media de los tres. OEE multiplica.'],[Math.min(a,p,q),'Es el factor más bajo.'],[a*p/100,'Olvida la calidad.'],[p*q/100,'Olvida la disponibilidad.']],U('%',1))});

def('pay','9B1','Payback period',()=>{const c=R(2,15)*10,y=R(20,75,5)/10,I=c*y,l=P([8,10]);if(y>=l||(I*10)%10)return null;
 return mk({q:`A machine costs $${N(I)},000 and generates net cash inflows of $${c},000 per year over a ${l}-year life. What is the payback period?`,pasos:[`Inversión / flujo anual`,`${E(I)} / ${c} = **${E(y,1)} años**`,`No tiene en cuenta el valor del dinero en el tiempo ni lo que pasa después.`]},
 [y,'Tiempo que tarda en recuperarse la inversión.'],
 [[l,'Es la vida útil.'],[l-y,'Son los años que quedan después de recuperar la inversión.'],[c*l/I,'Divide los flujos totales entre la inversión.'],[y/2,'Divide entre dos sin motivo.']],U('years',1))});

/* Rejillas para rellenar */
function grid(tipo){for(;;){
 if(tipo==='mps'){const n=6,L=P([50,60,80]),oh=R(20,50,5),f=[...Array(n)].map(()=>R(15,32)),c=f.map((x,i)=>i<2?x+R(-6,6):Math.max(0,R(4,24)-i*3)),pab=[],m=[],atp=[];let p=oh;
  for(let i=0;i<n;i++){const d=i<2?c[i]:Math.max(f[i],c[i]);m[i]=p-d<0?L:0;p+=m[i]-d;pab[i]=p}
  let ok=1;for(let i=0;i<n;i++){if(i&&!m[i]){atp[i]=0;continue}let j=i+1,s=c[i];while(j<n&&!m[j])s+=c[j++];atp[i]=(i?0:oh)+m[i]-s;if(atp[i]<0)ok=0}
  if(!ok||m.filter(Boolean).length<2||m[0])continue;
  return{t:'MPS: PAB y ATP discreto',cap:'4G2',intro:`On hand = ${oh} · Lote = ${L} · Safety stock = 0 · Demand time fence al final del periodo 2`,n,fijas:[['Constrained demand',f],['Customer orders',c]],huecos:[['MPS',m,`Programa un lote de ${L} en el periodo en que el PAB quedaría por debajo de 0.`],['PAB',pab,'Hasta la DTF resta los pedidos. Después, el mayor entre demanda y pedidos.'],['ATP discreto',atp,'Solo en el periodo 1 y en los que tienen MPS. En los demás escribe 0. En el 1, suma el on hand. Resta los pedidos hasta el siguiente MPS.']]}}
 if(tipo==='mrp'){const n=6,L=P([40,50,60,80]),lt=P([1,2]),oh=R(20,50,5),g=[...Array(n)].map((_,i)=>P([0,1,1])*R(10,40,5)),sr=Array(n).fill(0);sr[P([0,1])]=P([20,30,40]);const net=[],rec=[],rel=Array(n).fill(0),pa=[];let p=oh,ok=1;
  for(let i=0;i<n;i++){net[i]=Math.max(0,g[i]-sr[i]-p);rec[i]=net[i]?Math.ceil(net[i]/L)*L:0;p+=sr[i]+rec[i]-g[i];pa[i]=p;if(rec[i]){if(i-lt<0)ok=0;else rel[i-lt]+=rec[i]}}
  if(!ok||rec.filter(Boolean).length<2)continue;
  return{t:'MRP grid completo',cap:'4F2',intro:`On hand = ${oh} · Lote múltiplo de ${L} · Lead time = ${lt} · Safety stock = 0`,n,fijas:[['Gross requirements',g],['Scheduled receipts',sr]],huecos:[['Projected available',pa,'Anterior + scheduled receipts + planned order receipts − gross requirements.'],['Net requirements',net,'Gross − scheduled receipts − projected available anterior. Si sale negativo, 0.'],['Planned order receipts',rec,`Cubre el net requirement en múltiplos de ${L}.`],['Planned order releases',rel,`Es el receipt adelantado ${lt} periodo${lt>1?'s':''}.`]]}}
}}
g.CALC={G,grid,ids:Object.keys(G),gen(id){const x=G[id];for(let i=0;i<3000;i++){const q=x.fn();if(q){q.id='calc:'+id;q.s=x.s;q.cap=x.cap;q.tema=x.tema;q.d=2;q.f=x.tema;return q}}throw Error('gen '+id)}};
})(typeof window!=='undefined'?window:globalThis);
