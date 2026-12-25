// Phân tích theta.json: trung bình, độ lệch chuẩn, số bộ Hybrid cao hơn GA và kiểm định Wilcoxon ghép cặp hai phía (phân phối chính xác). Chạy: node analyze-theta.js trong thư mục chứa theta.json
const j=require('./theta.json');
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))}; // population sd (như pstdev trong analyze.py)
function wil(a,b){ // exact paired Wilcoxon two-sided, zero_method=wilcox
  let d=a.map((x,i)=>x-b[i]).filter(v=>Math.abs(v)>1e-12);
  const n=d.length; if(!n) return {p:1,w:0,l:0};
  const ab=d.map(Math.abs); const idx=ab.map((v,i)=>i).sort((i,k)=>ab[i]-ab[k]);
  const rank=new Array(n); let i=0;
  while(i<n){let k=i;while(k+1<n&&Math.abs(ab[idx[k+1]]-ab[idx[i]])<1e-12)k++;const r=(i+k)/2+1;for(let t=i;t<=k;t++)rank[idx[t]]=r;i=k+1;}
  const r2=rank.map(r=>Math.round(r*2)); const tot=r2.reduce((x,y)=>x+y,0);
  let dp=new Map([[0,1]]);
  for(const r of r2){const nx=new Map();for(const [s,c] of dp){nx.set(s,(nx.get(s)||0)+c);nx.set(s+r,(nx.get(s+r)||0)+c);}dp=nx;}
  const wp=r2.filter((_,t)=>d[t]>0).reduce((x,y)=>x+y,0), obs=Math.min(wp,tot-wp);
  let cnt=0,all=2**n;for(const [s,c] of dp)if(s<=obs)cnt+=c;
  return {p:Math.min(1,2*cnt/all),w:d.filter(v=>v>0).length,l:d.filter(v=>v<0).length,n};
}
for(const sc of ['small','medium']){const R=j[sc];
 const ga=R.map(r=>r.ga.f);console.log(sc,'GA',mean(ga).toFixed(3),'sd',sd(ga).toFixed(3));
 for(const th of ['0','0.25','0.5']){const h=R.map(r=>r['hy'+th].f);const w=wil(h,ga);
  console.log('  hy',th,'mean',mean(h).toFixed(3),'sd',sd(h).toFixed(3),'cao hơn GA',w.w,'/',R.length,'thấp hơn',w.l,'p=',w.p.toExponential(2));}}
