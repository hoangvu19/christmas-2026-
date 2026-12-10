export function SantaFlight(){
 return <div aria-hidden="true" className="santa-sky"><style>{`
.santa-sky{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:5}
.santa-flight{position:absolute;top:8%;left:0;width:clamp(180px,32vw,390px);animation:santa-cross 24s linear infinite;filter:drop-shadow(0 0 7px #f7cf82aa)}
.santa-flight svg{width:100%;overflow:visible;animation:santa-bob 2.8s ease-in-out infinite}
.santa-spark{animation:santa-twinkle 1.4s ease-in-out infinite alternate}
.santa-gift{animation:santa-drop 3s ease-in infinite}
.santa-leg{transform-box:fill-box;transform-origin:top;animation:santa-gallop .55s ease-in-out infinite alternate}
@keyframes santa-cross{0%{transform:translateX(-110%)}48%{transform:translateX(105vw)}49%{transform:translateX(105vw) scaleX(-1)}98%{transform:translateX(-110%) scaleX(-1)}100%{transform:translateX(-110%)}}
@keyframes santa-bob{50%{transform:translateY(13px) rotate(-2deg)}}
@keyframes santa-twinkle{from{opacity:.2}to{opacity:1}}
@keyframes santa-drop{0%{opacity:0;transform:translateY(0)}15%{opacity:1}85%{opacity:.8}100%{opacity:0;transform:translate(-25px,110px) rotate(15deg)}}
@keyframes santa-gallop{from{transform:rotate(-18deg)}to{transform:rotate(18deg)}}
@media(prefers-reduced-motion:reduce){.santa-sky{display:none}}
`}</style><div className="santa-flight"><svg viewBox="0 0 390 125" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="sleigh-red" x2="0" y2="1"><stop stopColor="#f44749"/><stop offset="1" stopColor="#850e24"/></linearGradient></defs>
{Array.from({length:30},(_,i)=><circle key={i} className="santa-spark" cx={-i*4+45} cy={83+Math.sin(i*2)*13} r={1+i%3*.6} fill={i%2?'#fff':'#ffe2a1'} style={{animationDelay:(i%7)*-.2+'s'}}/>)}
<g className="santa-gift"><rect x="45" y="91" width="13" height="12" rx="2" fill="#e33"/><path d="M51 91v12M45 96h13" stroke="#ffd47c" strokeWidth="2"/></g>
<path d="M30 94Q38 109 63 109H125Q146 109 151 97M45 87v20m79-20v20" fill="none" stroke="#f7c66b" strokeWidth="4" strokeLinecap="round"/>
<path d="M27 53Q39 68 52 69H125L139 55Q148 50 149 60L135 88Q130 96 111 96H54Q36 94 32 80Z" fill="url(#sleigh-red)" stroke="#ffd17a" strokeWidth="3"/>
<ellipse cx="51" cy="58" rx="23" ry="25" fill="#a47a42"/><rect x="35" y="38" width="16" height="16" rx="2" fill="#278e70"/><path d="M43 38v16M35 46h16" stroke="#ffe1a1" strokeWidth="2"/>
<ellipse cx="91" cy="58" rx="23" ry="26" fill="#c51f35"/><path d="M72 64h38" stroke="#38252b" strokeWidth="7"/><rect x="89" y="60" width="9" height="8" fill="#eec66d"/>
<circle cx="97" cy="31" r="15" fill="#f4c7a3"/><path d="M83 30Q78 52 99 55Q114 49 112 33Q102 44 94 38Z" fill="#fff8eb"/><circle cx="105" cy="29" r="2" fill="#392923"/><path d="M82 25Q83 4 106 9L116 24Z" fill="#d3263b"/><path d="M81 25h31" stroke="#fff" strokeWidth="6" strokeLinecap="round"/><circle cx="107" cy="8" r="5" fill="#fff"/><path d="M105 54l20 9 16-5" fill="none" stroke="#d3263b" strokeWidth="10" strokeLinecap="round"/><circle cx="141" cy="58" r="5" fill="#fff"/>
<path d="M141 58Q230 85 361 49" fill="none" stroke="#e7c48b" strokeWidth="1.5"/>
{[155,224,293].map((x,i)=><g key={x} transform={'translate('+x+' '+(i%2*5)+')'}><ellipse cx="27" cy="65" rx="25" ry="13" fill="#9c603b"/><path d="M43 65L51 39" stroke="#9c603b" strokeWidth="15" strokeLinecap="round"/><ellipse cx="59" cy="37" rx="15" ry="9" fill="#b77b4c"/><circle cx="72" cy="38" r="4" fill={i===2?'#ff3947':'#49302b'}/><circle cx="60" cy="34" r="2" fill="#241b19"/><path d="M51 30l-5-15-7-5m8 8 6-8m5 19 3-17 7-7m-7 12-7-7" fill="none" stroke="#d9b18a" strokeWidth="3" strokeLinecap="round"/><path d="M48 48l11 5" stroke="#d9283b" strokeWidth="5"/><circle cx="53" cy="53" r="3" fill="#ffd16b"/><g className="santa-leg" style={{animationDelay:i*-.15+'s'}}><path d="M12 73L5 88l-9 4M38 73l9 13 10 1" fill="none" stroke="#9c603b" strokeWidth="5" strokeLinecap="round"/></g><path d="M4 61l-9-7" stroke="#9c603b" strokeWidth="5" strokeLinecap="round"/></g>)}
</svg></div></div>
}
