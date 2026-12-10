import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDown, ArrowRight, Gift, Music2, Snowflake, Sparkles, Volume2, X,
} from 'lucide-react'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/cormorant-garamond/wght.css'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import { useChristmasMusic } from './music'
import { Snow } from './Snow'
import './style.css'

const ChristmasScene = lazy(() => import('./ChristmasScene'))
const wishes = [
  'Chúc bạn một mùa Giáng Sinh tràn đầy yêu thương, những phút giây bình yên bên người thân và một năm mới ngập tràn hy vọng.',
  'Mong những điều giản dị nhất sẽ sưởi ấm bạn đêm nay. Một cái ôm, một nụ cười và thật nhiều thời gian bên những người bạn thương.',
  'Chúc những ước mơ bạn gửi vào đêm Giáng Sinh sẽ tìm được đường thành hiện thực. Mong năm mới dịu dàng và rực rỡ với bạn.',
]

function StarMark({ className }) {
  return <svg className={className} width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path d="M16 1.5 19.1 12.9 30.5 16 19.1 19.1 16 30.5 12.9 19.1 1.5 16 12.9 12.9 16 1.5Z" fill="currentColor" />
    <path d="m7 7 9 4 9-4-4 9 4 9-9-4-9 4 4-9-4-9Z" stroke="currentColor" />
  </svg>
}

function WishDialog({ dialogRef, wish, setWish }) {
  return (
    <dialog ref={dialogRef} className="wish-dialog" aria-labelledby="wish-title" onClick={(event) => {
      if (event.target === event.currentTarget) event.currentTarget.close()
    }}>
      <div className="wish-content">
        <form method="dialog">
          <button className="close-button" aria-label="Đóng lời chúc" autoFocus><X size={22} /></button>
        </form>
        <StarMark className="wish-star" />
        <p className="eyebrow">MERRY CHRISTMAS 2026</p>
        <h2 id="wish-title">Món quà dành cho bạn</h2>
        <p className="wish-text" aria-live="polite">{wishes[wish]}</p>
        <button className="primary-button" onClick={() => setWish((wish + 1) % wishes.length)}>
          Lời chúc khác <ArrowRight size={17} />
        </button>
      </div>
    </dialog>
  )
}

function TreePoster() {
  return <div className="tree-poster" aria-hidden="true" />
}

function App() {
  const [snow, setSnow] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [fireworks, setFireworks] = useState(0)
  const [wish, setWish] = useState(0)
  const dialogRef = useRef(null)
  const { playing, toggle, unavailable } = useChristmasMusic()

  const openWish = () => dialogRef.current?.showModal()

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    function onMotionChange(event) { setSnow(!event.matches) }
    query.addEventListener('change', onMotionChange)
    return () => query.removeEventListener('change', onMotionChange)
  }, [])

  return (
    <div className="page">
      <div className="winter-background" aria-hidden="true" />
      <Snow active={snow} />
      <header className="site-header">
        <div className="shell header-inner">
          <a className="wordmark" href="#" aria-label="Merry Christmas 2026, về đầu trang">
            <StarMark />
            <span><strong>Christmas</strong><small>2026</small></span>
          </a>
          <nav className="site-nav" aria-label="Điều hướng">
            <a href="#trai-nghiem">Trải nghiệm</a>
            <button onClick={openWish}>Lời chúc</button>
          </nav>
          <button className="music-button" onClick={toggle} aria-pressed={playing} aria-label="Nhạc Giáng Sinh" disabled={unavailable}>
            {playing ? <Volume2 size={17} /> : <Music2 size={17} />}
            <span>Nhạc Giáng Sinh</span>
            <span className="music-indicator" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="shell">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow hero-kicker"><span /> GIÁNG SINH · 2026</p>
            <h1 id="hero-title">Merry <em>Christmas</em></h1>
            <p className="hero-description">Một đêm đông lấp lánh dưới bầu trời cực quang. Hãy để những điều ấm áp tìm đến bạn mùa Giáng Sinh này.</p>
            <div className="hero-actions">
              <button className="primary-button" onClick={openWish}><Gift size={18} /> Mở quà Giáng Sinh</button>
              <a className="explore-button" href="#trai-nghiem">Khám phá <ArrowDown size={16} /></a>
            </div>
          </div>

          <div className="hero-art">
            <div className="scene">
              <Suspense fallback={<TreePoster />}>
                <ChristmasScene fireworks={fireworks} onGift={openWish} poster={<TreePoster />} />
              </Suspense>
            </div>
            <div className="scene-caption"><span /> <span>ĐÊM CỰC QUANG</span></div>
          </div>
        </section>

        <section id="trai-nghiem" className="experience" aria-label="Tùy chọn trải nghiệm">
          <button className="experience-button" onClick={() => setSnow(!snow)} aria-pressed={snow}>
            <span className="control-icon snow-icon"><Snowflake size={22} /></span>
            <span className="control-text"><strong>Tuyết rơi</strong><small>{snow ? 'Đang rơi' : 'Đã tắt'}</small></span>
            <span className="toggle" aria-hidden="true" />
          </button>
          <button className="experience-button" onClick={() => setFireworks((count) => count + 1)}>
            <span className="control-icon firework-icon"><Sparkles size={22} /></span>
            <span className="control-text"><strong>Pháo hoa</strong><small>Thắp sáng bầu trời</small></span>
            <ArrowRight className="control-arrow" size={17} />
          </button>
          <button className="experience-button" onClick={openWish}>
            <span className="control-icon gift-icon"><Gift size={22} /></span>
            <span className="control-text"><strong>Lời chúc</strong><small>Gửi trao yêu thương</small></span>
            <ArrowRight className="control-arrow" size={17} />
          </button>
        </section>
      </main>
      <footer className="shell site-footer">
        <span>© 2026 Merry Christmas</span>
        <span><StarMark /> Chúc bạn một mùa lễ an lành</span>
      </footer>
      <WishDialog dialogRef={dialogRef} wish={wish} setWish={setWish} />
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
