import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { X } from 'lucide-react'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/cormorant-garamond/wght.css'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import { useChristmasMusic } from './music'
import { Snow } from './Snow'
import { SantaFlight } from './SantaFlight'
import './style.css'
const ChristmasScene = lazy(() => import('./ChristmasScene'))
const openings = ['Giữa những ngày cuối năm,','Trong đêm Giáng sinh này,','Khi những ánh đèn mùa đông sáng lên,','Dù năm qua có nhiều đổi thay,','Gửi bạn một chút ấm áp từ mùa đông,','Khi năm mới đang đến gần,']
const hopes = ['mong bạn luôn có một nơi để trở về và những người thật lòng thương bạn.','chúc bạn tìm được niềm vui trong những điều bình dị và đủ can đảm theo đuổi ước mơ.','mong mọi nỗ lực của bạn được đền đáp bằng những ngày tháng thật bình yên.','chúc bạn giữ được nụ cười, sức khỏe và sự dịu dàng dành cho chính mình.','mong những cuộc gặp gỡ đẹp đẽ và cơ hội mới sẽ tìm đến bạn.','chúc những người bạn yêu thương luôn mạnh khỏe và những dự định của bạn thành hiện thực.']
const endings = ['Giáng sinh an lành nhé!','Chúc bạn một năm 2027 thật rực rỡ.','Mong hạnh phúc luôn ở bên bạn.','Hãy luôn tin vào những điều tốt đẹp.','Gửi bạn thật nhiều yêu thương.','Merry Christmas, with love.']
function App(){
 const dialog=useRef(null), counter=useRef(0)
 const [letter,setLetter]=useState({text:'',number:1})
 const [snow,setSnow]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
 const {playing,toggle}=useChristmasMusic()
 const [fireworks,setFireworks]=useState(0)
 useEffect(()=>{if(!snow)return;const first=setTimeout(()=>setFireworks(n=>n+1),1800);const timer=setInterval(()=>setFireworks(n=>n+1),8500);return()=>{clearTimeout(first);clearInterval(timer)}},[snow])
 useEffect(()=>{if(playing)return; const start=()=>{void toggle()}; start(); window.addEventListener('pointerdown',start);window.addEventListener('keydown',start);return()=>{window.removeEventListener('pointerdown',start);window.removeEventListener('keydown',start)}},[playing])
 useEffect(()=>{const q=window.matchMedia('(prefers-reduced-motion: reduce)');const change=e=>setSnow(!e.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change)},[])
 function openGift(index=0){const n=counter.current++;const k=(n*37)%216;setLetter({number:index+1,text:openings[k%6]+' '+hopes[Math.floor(k/6)%6]+' '+endings[Math.floor(k/36)%6]});dialog.current?.showModal()}
 const poster=<div className="tree-poster"><div className="fallback-gifts">{Array.from({length:6},(_,i)=><button key={i} className="mini-present" aria-label={'Mở quà '+(i+1)} onClick={()=>openGift(i)} style={{'--delay':i*-.4+'s'}}><span/></button>)}</div></div>
 return <div className="page festive-card"><div className="winter-background" aria-hidden="true"/><Snow active={snow}/><SantaFlight/><main className="shell"><section className="hero"><div className="hero-copy"><p className="eyebrow hero-kicker">25 · 12 · 2026</p><h1>Merry <em>Christmas</em></h1><button type="button" onClick={()=>setFireworks(n=>n+1)} style={{background:'rgba(15,35,30,.65)',color:'#ffe1a1',border:'1px solid #b99558',borderRadius:24,padding:'8px 16px',cursor:'pointer',marginTop:12}}>✦ Pháo hoa</button></div><div className="hero-art"><div className="scene"><Suspense fallback={poster}><ChristmasScene fireworks={fireworks} onGift={openGift} poster={poster}/></Suspense></div></div></section></main><dialog ref={dialog} className="wish-dialog paper-letter" aria-labelledby="letter-title" onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}><article className="wish-content"><form method="dialog"><button className="close-button" aria-label="Đóng thư"><X size={22}/></button></form><div className="letter-seal" aria-hidden="true">✦</div><p className="eyebrow">CHRISTMAS · 2026</p><h2 id="letter-title">Gửi đến bạn</h2><p className="wish-text">{letter.text}</p><p className="letter-signature">With love, Christmas 2026</p></article></dialog></div>
}
createRoot(document.getElementById('root')).render(<App/>)
