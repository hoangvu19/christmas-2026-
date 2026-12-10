import { useEffect, useRef, useState } from 'react'

// The traditional melody of “We Wish You a Merry Christmas”.
const melody = [
  [67, 1], [72, 1], [72, .5], [74, .5], [72, .5], [71, .5], [69, 1], [69, 1],
  [69, 1], [74, 1], [74, .5], [76, .5], [74, .5], [72, .5], [71, 1], [67, 1],
  [67, 1], [76, 1], [76, .5], [77, .5], [76, .5], [74, .5], [72, 1], [69, 1],
  [67, .5], [67, .5], [69, 1], [74, 1], [71, 1], [72, 2], [67, 1],
  [72, 1], [72, 1], [72, 1], [71, 2], [71, 1], [72, 1], [71, 1], [69, 1],
  [67, 2], [74, 1], [76, 1], [74, 1], [72, 1], [79, 1], [67, 1], [67, .5],
  [67, .5], [69, 1], [74, 1], [71, 1], [72, 3], [null, 2],
]

function createMusic() {
  const Audio = window.AudioContext || window.webkitAudioContext
  const context = new Audio()
  const output = context.createGain()
  output.gain.value = 0.48
  const limiter = context.createDynamicsCompressor()
  limiter.threshold.value = -12
  limiter.ratio.value = 5
  output.connect(limiter).connect(context.destination)
  let timer
  let index = 0
  let next = 0

  function playNote(note, time, duration) {
    const frequency = 440 * 2 ** ((note - 69) / 12)
    for (const [ratio, volume, length] of [[1, .65, 1], [2, .19, .64], [3, .06, .32]]) {
      const oscillator = context.createOscillator()
      const envelope = context.createGain()
      const end = time + duration * length + .35
      oscillator.frequency.value = frequency * ratio
      envelope.gain.setValueAtTime(.001, time)
      envelope.gain.exponentialRampToValueAtTime(volume, time + .025)
      envelope.gain.exponentialRampToValueAtTime(.001, end)
      oscillator.connect(envelope).connect(output)
      oscillator.start(time)
      oscillator.stop(end)
    }
  }

  function schedule() {
    if (next < context.currentTime) next = context.currentTime + 0.04
    while (next < context.currentTime + 0.28) {
      const [note, beats] = melody[index]
      if (note !== null) playNote(note, next, beats * 0.34)
      next += beats * 0.34
      index = (index + 1) % melody.length
    }
  }

  return {
    async start() {
      await context.resume()
      if (context.state !== 'running') throw new Error('Audio requires interaction')
      clearInterval(timer)
      next = Math.max(next, context.currentTime + 0.05)
      schedule()
      timer = window.setInterval(schedule, 100)
    },
    async pause() {
      clearInterval(timer)
      await context.suspend()
    },
    dispose() {
      clearInterval(timer)
      void context.close()
    },
  }
}

export function useChristmasMusic() {
  const [playing, setPlaying] = useState(false)
  const [unavailable, setUnavailable] = useState(() => !(window.AudioContext || window.webkitAudioContext))
  const music = useRef(null)
  const changing = useRef(false)

  useEffect(() => () => music.current?.dispose(), [])

  async function toggle() {
    if (unavailable) return
    if (changing.current) { if (!playing) void music.current?.start().catch(()=>{}); return }
    changing.current = true
    try {
      music.current ??= createMusic()
      await (playing ? music.current.pause() : music.current.start())
      setPlaying(!playing)
    } catch {
      setPlaying(false)
    } finally {
      changing.current = false
    }
  }

  return { playing, toggle, unavailable }
}
