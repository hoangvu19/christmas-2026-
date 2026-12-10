import { Readable } from 'node:stream'
let cached
export default async function handler(req,res) {
  if (!['GET','HEAD'].includes(req.method)) return res.status(405).end()
  const token=process.env.BLOB_READ_WRITE_TOKEN
  if(!token) return res.status(503).end('Music unavailable')
  try {
    if(!cached || cached.until<Date.now()){
      const list=await fetch('https://blob.vercel-storage.com?limit=100',{headers:{Authorization:'Bearer '+token,'x-api-version':'7'}})
      if(!list.ok) throw Error('list')
      const data=await list.json()
      const tracks=data.blobs.filter(b=>/\.mp3$/i.test(b.pathname))
      const track=tracks.find(b=>/nhac-giang-sinh/i.test(b.pathname)) || (tracks.length===1?tracks[0]:null)
      if(!track) return res.status(404).end('Music not found')
      const url=new URL(track.url)
      if(url.protocol!=='https:' || !url.hostname.endsWith('.private.blob.vercel-storage.com')) throw Error('invalid origin')
      cached={url:url.href,until:Date.now()+300000}
    }
    const headers={Authorization:'Bearer '+token}
    if(req.headers.range) headers.Range=req.headers.range
    const upstream=await fetch(cached.url,{headers,method:req.method,redirect:'error'})
    if(![200,206,416].includes(upstream.status)) throw Error('read')
    res.status(upstream.status)
    for(const key of ['content-length','content-range','accept-ranges','etag']) {const value=upstream.headers.get(key);if(value)res.setHeader(key,value)}
    res.setHeader('Content-Type','audio/mpeg')
    res.setHeader('Cache-Control','private, max-age=3600')
    res.setHeader('X-Content-Type-Options','nosniff')
    if(!upstream.body || req.method==='HEAD') return res.end()
    Readable.fromWeb(upstream.body).pipe(res)
  } catch {if(!res.headersSent)res.status(502).end('Music unavailable');else res.end()}
}
