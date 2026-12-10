import { useEffect, useRef, useState } from 'react'
export function useChristmasMusic() {
  const audio = useRef(null)
  const [playing,setPlaying] = useState(false)
  useEffect(()=> {
    const player = new Audio('/api/music')
    player.loop = true
    player.preload = 'auto'
    player.volume = 1
    audio.current = player
    const onPlay=()=>setPlaying(true)
    const onPause=()=>setPlaying(false)
    player.addEventListener('playing',onPlay)
    player.addEventListener('pause',onPause)
    return ()=>{player.removeEventListener('playing',onPlay);player.removeEventListener('pause',onPause);player.pause();player.removeAttribute('src');player.load();audio.current=null}
  },[])
  async function toggle(){
    const player=audio.current
    if(!player || !player.paused)return
    try{await player.play()}catch{setPlaying(false)}
  }
  return {playing,toggle,unavailable:false}
}
