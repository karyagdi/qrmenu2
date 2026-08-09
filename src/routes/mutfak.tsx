import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteNav } from "@/components/cafe/site-nav";
import { getFirebaseClient } from "@/lib/firebase-client";
type KdsStatus = "Bekliyor" | "Hazırlanıyor" | "Hazır" | "Teslim Edildi";
type Order = { id:string; tableNumber?:string|number; timestamp?:string; createdAt?:any; status?:KdsStatus|string; completed?:boolean; items?:Record<string,{name:string;quantity:number;price?:number}> };
export const Route = createFileRoute("/mutfak")({
  head: () => ({
    meta: [
      { title: "Mutfak Paneli" },
      {
        name: "description",
        content: "Mutfak sipariş yönetim ekranı",
      },
    ],
  }),
  component: KitchenPage,
});
const tone:Record<string,string>={Bekliyor:"border-l-destructive",Hazırlanıyor:"border-l-info",Hazır:"border-l-warning","Teslim Edildi":"border-l-success"};
function KitchenPage(){
const navigate=useNavigate(); const [orders,setOrders]=useState<Order[]>([]); const [clock,setClock]=useState(""); const [error,setError]=useState("");
useEffect(()=>{ if(sessionStorage.getItem("adminAuth")!=="true"||sessionStorage.getItem("userRole")!=="mutfak"){navigate({to:"/giris"});return;} let unsub:any; getFirebaseClient().then(({db,firestore})=>{unsub=firestore.onSnapshot(firestore.collection(db,"orders"),(s:any)=>{const a:Order=[];s.forEach((d:any)=>a.push({id:d.id,...d.data()}));a.sort((x,y)=>(y.createdAt?.toMillis?.()||0)-(x.createdAt?.toMillis?.()||0));setOrders(a.filter(o=>!o.completed));},(e:any)=>setError(e.message));}); return()=>unsub?.();},[navigate]);
useEffect(()=>{const f=()=>setClock(new Date().toLocaleTimeString("tr-TR"));f();const i=setInterval(f,1000);return()=>clearInterval(i)},[]);
async function setStatus(id:string,status:KdsStatus){const {db,firestore}=await getFirebaseClient();await firestore.updateDoc(firestore.doc(db,"orders",id),{status})}
const age=(o:Order)=>{const ms=o.createdAt?.toMillis?.();if(!ms)return "Yeni";const m=Math.floor((Date.now()-ms)/60000);return m<1?"Az önce":${m} dk önce};
return <>Mutfak ekranıFirebase'den canlı sipariş akışı{clock}{error&&{error}}{orders.length===0?Mutfakta bekleyen aktif sipariş yok.:{orders.map(o=><article key={o.id} className={card-soft flex flex-col border-l-[6px] p-5 ${tone[o.status||"Bekliyor"]||tone.Bekliyor}}>Masa {o.tableNumber}{age(o)}{o.timestamp}{Object.values(o.items||{}).map((i,k)=>{i.name}{i.quantity}×)}Durum: {o.status||"Bekliyor"}<button onClick={()=>setStatus(o.id,"Hazırlanıyor")} className="rounded-lg bg-info p-2 text-xs font-semibold text-info-foreground">Hazırlanıyor<button onClick={()=>setStatus(o.id,"Hazır")} className="rounded-lg bg-warning p-2 text-xs font-semibold text-warning-foreground">Hazır<button onClick={()=>setStatus(o.id,"Teslim Edildi")} className="rounded-lg bg-success p-2 text-xs font-semibold text-success-foreground">Teslim)}}</>
}
