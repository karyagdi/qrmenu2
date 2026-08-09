import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteNav } from "@/components/cafe/site-nav";
import { getFirebaseClient } from "@/lib/firebase-client";

type KdsStatus = "Bekliyor" | "Hazırlanıyor" | "Hazır" | "Teslim Edildi";
type Order = { id:string; tableNumber?:string|number; timestamp?:string; createdAt?:any; status?:KdsStatus|string; completed?:boolean; items?:Record<string,{name:string;quantity:number;price?:number}> };

export const Route = createFileRoute("/panel")({
  head: () => ({
    meta: [
      { title: "Kafe Yönetim Paneli" },
      {
        name: "description",
        content: "Kafe yönetim paneli",
      },
    ],
  }),
  component: Panel,
});
const tone:Record<string,string>={Bekliyor:"border-l-destructive",Hazırlanıyor:"border-l-info",Hazır:"border-l-warning","Teslim Edildi":"border-l-success"};

function KitchenPage(){
 const navigate=useNavigate(); const [orders,setOrders]=useState<Order[]>([]); const [clock,setClock]=useState(""); const [error,setError]=useState("");
 useEffect(()=>{ if(sessionStorage.getItem("adminAuth")!=="true"||sessionStorage.getItem("userRole")!=="mutfak"){navigate({to:"/giris"});return;} let unsub:any; getFirebaseClient().then(({db,firestore})=>{unsub=firestore.onSnapshot(firestore.collection(db,"orders"),(s:any)=>{const a:Order[]=[];s.forEach((d:any)=>a.push({id:d.id,...d.data()}));a.sort((x,y)=>(y.createdAt?.toMillis?.()||0)-(x.createdAt?.toMillis?.()||0));setOrders(a.filter(o=>!o.completed));},(e:any)=>setError(e.message));}); return()=>unsub?.();},[navigate]);
 useEffect(()=>{const f=()=>setClock(new Date().toLocaleTimeString("tr-TR"));f();const i=setInterval(f,1000);return()=>clearInterval(i)},[]);
 async function setStatus(id:string,status:KdsStatus){const {db,firestore}=await getFirebaseClient();await firestore.updateDoc(firestore.doc(db,"orders",id),{status})}
 const age=(o:Order)=>{const ms=o.createdAt?.toMillis?.();if(!ms)return "Yeni";const m=Math.floor((Date.now()-ms)/60000);return m<1?"Az önce":`${m} dk önce`};
 return <><SiteNav/><main className="mx-auto max-w-6xl px-4 py-8 sm:px-6"><header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4"><div><h1 className="text-3xl font-bold">Mutfak ekranı</h1><p className="mt-1 text-muted-foreground">Firebase'den canlı sipariş akışı</p></div><span className="rounded-full border bg-card px-4 py-2 font-mono text-sm">{clock}</span></header>{error&&<p className="mb-4 rounded-xl bg-destructive/10 p-3 text-destructive">{error}</p>}{orders.length===0?<p className="card-soft p-16 text-center text-muted-foreground">Mutfakta bekleyen aktif sipariş yok.</p>:<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{orders.map(o=><article key={o.id} className={`card-soft flex flex-col border-l-[6px] p-5 ${tone[o.status||"Bekliyor"]||tone.Bekliyor}`}><div className="flex justify-between"><span className="rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">Masa {o.tableNumber}</span><span className="text-sm font-semibold">{age(o)}</span></div><p className="mt-3 text-xs text-muted-foreground">{o.timestamp}</p><ul className="mt-3 space-y-1">{Object.values(o.items||{}).map((i,k)=><li key={k} className="flex justify-between border-b border-dashed py-2 font-semibold"><span>{i.name}</span><span>{i.quantity}×</span></li>)}</ul><p className="mt-4 rounded-lg bg-muted px-3 py-2 text-center text-sm">Durum: <b>{o.status||"Bekliyor"}</b></p><div className="mt-4 grid grid-cols-3 gap-2"><button onClick={()=>setStatus(o.id,"Hazırlanıyor")} className="rounded-lg bg-info p-2 text-xs font-semibold text-info-foreground">Hazırlanıyor</button><button onClick={()=>setStatus(o.id,"Hazır")} className="rounded-lg bg-warning p-2 text-xs font-semibold text-warning-foreground">Hazır</button><button onClick={()=>setStatus(o.id,"Teslim Edildi")} className="rounded-lg bg-success p-2 text-xs font-semibold text-success-foreground">Teslim</button></div></article>)}</div>}</main></>
}
