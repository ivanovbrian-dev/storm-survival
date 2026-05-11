import { useState, useEffect, useRef } from "react";

const GAME_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:wght@400;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  @keyframes rainFall{
    0%{transform:translateY(-30px) skewX(-12deg);opacity:0;}
    10%{opacity:.7;} 90%{opacity:.35;}
    100%{transform:translateY(105vh) skewX(-12deg);opacity:0;}
  }
  @keyframes pulseGlow{0%,100%{opacity:1;}50%{opacity:.5;}}
  @keyframes popIn{
    from{transform:scale(.75) translateY(16px);opacity:0;}
    to{transform:scale(1) translateY(0);opacity:1;}
  }
  @keyframes shakeX{
    0%,100%{transform:translateX(0);}
    25%{transform:translateX(-4px);} 75%{transform:translateX(4px);}
  }
  @keyframes slideUp{
    from{transform:translateY(20px);opacity:0;}
    to{transform:translateY(0);opacity:1;}
  }
  @keyframes lightFlash{
    0%,100%{background:transparent;}
    8%,18%{background:rgba(255,255,160,.18);} 13%{background:transparent;}
  }
  .shelter-btn{transition:transform .14s ease,filter .14s ease;cursor:pointer;}
  .shelter-btn:hover{transform:translateY(-4px) scale(1.04);filter:brightness(1.18);}
  .shelter-btn:active{transform:scale(.97);}
  .glow-btn{transition:transform .14s ease,filter .14s ease;cursor:pointer;}
  .glow-btn:hover{transform:translateY(-2px);filter:brightness(1.1);}
`;

const DISASTERS = [
  { id:"storm", name:"BADAI PETIR", icon:"⚡",
    desc:"Petir menyambar titik tinggi & konduktor logam",
    color:"#a78bfa", bg:"#1a1230" },
  { id:"wind", name:"ANGIN PUTING BELIUNG", icon:"🌪️",
    desc:"Angin kencang merobohkan struktur lemah",
    color:"#60a5fa", bg:"#0c1c34" },
  { id:"flood", name:"BANJIR BANDANG", icon:"🌊",
    desc:"Air bah datang cepat, menggenangi area rendah",
    color:"#22d3ee", bg:"#062028" }
];

const SHELTERS_POOL = [
  { id:"house1", name:"Rumah Bata Lt.1", icon:"🏠",
    safety:{
      storm:{ok:true, note:"Dinding bata kokoh, biasanya ada penangkal petir"},
      wind:{ok:true, note:"Struktur kokoh, tahan hempasan angin"},
      flood:{ok:false, note:"Air masuk lewat pintu & jendela — tenggelam!"}
    }},
  { id:"house2", name:"Lantai 2 Rumah", icon:"🏘️",
    safety:{
      storm:{ok:true, note:"Tertutup penuh, terlindung dari petir"},
      wind:{ok:true, note:"Lebih aman dari hempasan benda terbang"},
      flood:{ok:true, note:"Posisi tinggi, aman dari genangan air"}
    }},
  { id:"tree", name:"Bawah Pohon", icon:"🌳",
    safety:{
      storm:{ok:false, note:"Pohon adalah KONDUKTOR PETIR!"},
      wind:{ok:false, note:"Cabang patah & pohon tumbang menimpamu!"},
      flood:{ok:false, note:"Akar lemah, pohon bisa tumbang oleh arus!"}
    }},
  { id:"halte", name:"Halte Bus", icon:"🛖",
    safety:{
      storm:{ok:true, note:"Atap melindungi, walau semi-terbuka"},
      wind:{ok:false, note:"Sisi terbuka — angin bebas menghempasmu!"},
      flood:{ok:false, note:"Level rendah, mudah tergenang!"}
    }},
  { id:"ruins", name:"Bangunan Reot", icon:"🏚️",
    safety:{
      storm:{ok:false, note:"Tidak ada perlindungan dari petir"},
      wind:{ok:false, note:"Struktur rapuh AKAN RUNTUH oleh angin!"},
      flood:{ok:false, note:"Pondasi lemah, mudah ambruk oleh air!"}
    }},
  { id:"hill", name:"Dataran Tinggi", icon:"⛰️",
    safety:{
      storm:{ok:false, note:"Titik tertinggi = sasaran utama petir!"},
      wind:{ok:false, note:"Terbuka penuh — angin menghempasmu!"},
      flood:{ok:true, note:"Posisi tinggi, aman dari banjir!"}
    }},
  { id:"basement", name:"Basement Kokoh", icon:"🚪",
    safety:{
      storm:{ok:true, note:"Di bawah tanah, aman dari petir"},
      wind:{ok:true, note:"Terlindung penuh dari angin & puing"},
      flood:{ok:false, note:"AKAN TENGGELAM oleh air banjir!"}
    }}
];

function generateScenario(streak) {
  const speed = streak < 3 ? 5 : 4;
  const baseLimit = streak < 3 ? 22 : streak < 6 ? 18 : 15;
  const timeLimit = baseLimit + Math.floor(Math.random()*3);

  const disaster = DISASTERS[Math.floor(Math.random()*DISASTERS.length)];

  const safeOnes = SHELTERS_POOL.filter(s => s.safety[disaster.id].ok);
  const dangerOnes = SHELTERS_POOL.filter(s => !s.safety[disaster.id].ok);
  const shuffledSafe = [...safeOnes].sort(()=>Math.random()-0.5);
  const shuffledDanger = [...dangerOnes].sort(()=>Math.random()-0.5);

  const numSafe = 1 + Math.floor(Math.random()*Math.min(2, shuffledSafe.length));
  const pickedSafe = shuffledSafe.slice(0, numSafe);
  const pickedDanger = shuffledDanger.slice(0, 4 - numSafe);

  let shelters = [...pickedSafe, ...pickedDanger].sort(()=>Math.random()-0.5);

  shelters = shelters.map(s => {
    const isSafe = s.safety[disaster.id].ok;
    let distance;
    if (isSafe) {
      distance = Math.floor(Math.random()*40) + 40;
    } else {
      distance = Math.random() < 0.6
        ? Math.floor(Math.random()*30) + 15
        : Math.floor(Math.random()*40) + 60;
    }
    const timeNeeded = parseFloat((distance/speed).toFixed(1));
    return {...s, distance, timeNeeded};
  });

  const hasReachableSafe = shelters.some(s => s.safety[disaster.id].ok && s.timeNeeded <= timeLimit);
  if (!hasReachableSafe) {
    const idx = shelters.findIndex(s => s.safety[disaster.id].ok);
    if (idx >= 0) {
      const d = Math.floor(speed * timeLimit * 0.8);
      shelters[idx] = {...shelters[idx], distance:d, timeNeeded:parseFloat((d/speed).toFixed(1))};
    }
  }

  return {disaster, speed, timeLimit, shelters};
}

function Rain() {
  const drops = useRef(
    Array.from({length:38},(_,i)=>({
      id:i, left:`${Math.random()*108}%`,
      delay:`${(Math.random()*2.5).toFixed(2)}s`,
      dur:`${(0.5+Math.random()*0.55).toFixed(2)}s`,
      h:`${13+Math.random()*13}px`,
      op:0.35+Math.random()*0.45
    }))
  ).current;
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:2}}>
      {drops.map(d=>(
        <div key={d.id} style={{
          position:"absolute",left:d.left,top:"-20px",
          width:"1.5px",height:d.h,
          background:`rgba(140,200,255,${d.op})`,
          animation:`rainFall ${d.dur} ${d.delay} infinite linear`,
          borderRadius:"0 0 50% 50%"
        }}/>
      ))}
    </div>
  );
}

function TimerBar({timeLeft, maxTime}) {
  const pct = (timeLeft/maxTime)*100;
  const color = pct>50?"#4ade80":pct>25?"#fbbf24":"#f87171";
  const panic = timeLeft<=5;
  return (
    <div style={{padding:"0 16px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
        <span style={{color:"#64748b",fontSize:10,fontFamily:"'Space Mono',monospace"}}>⏱ SISA WAKTU</span>
        <span style={{
          fontSize:17,color,fontFamily:"'Press Start 2P',monospace",
          animation:panic?"shakeX .35s infinite":"none"
        }}>{timeLeft}s</span>
      </div>
      <div style={{height:9,background:"#1a2535",borderRadius:5,overflow:"hidden",border:"1px solid #263550"}}>
        <div style={{
          height:"100%",width:`${pct}%`,borderRadius:5,
          background:color, transition:"width 1s linear,background .5s",
          boxShadow:`0 0 5px ${color}66`
        }}/>
      </div>
    </div>
  );
}

function DisasterBanner({disaster, streak}) {
  return (
    <div style={{padding:"0 16px"}}>
      <div style={{
        background:disaster.bg, border:`1px solid ${disaster.color}66`,
        borderRadius:10, padding:"10px 14px",
        display:"flex", justifyContent:"space-between", alignItems:"center", gap:10
      }}>
        <div style={{display:"flex",alignItems:"center",gap:10,flex:1,minWidth:0}}>
          <span style={{fontSize:26,animation:"pulseGlow 1.5s infinite"}}>{disaster.icon}</span>
          <div style={{minWidth:0}}>
            <div style={{
              fontFamily:"'Press Start 2P',monospace",fontSize:10,
              color:disaster.color, marginBottom:3
            }}>{disaster.name}</div>
            <div style={{
              fontFamily:"'Space Mono',monospace",fontSize:10,
              color:"#94a3b8",lineHeight:1.3
            }}>{disaster.desc}</div>
          </div>
        </div>
        <div style={{
          background:"#0a1428",border:"1px solid #1b2f4a",
          borderRadius:6,padding:"6px 8px",textAlign:"center",minWidth:50
        }}>
          <div style={{fontSize:8,color:"#64748b",fontFamily:"'Space Mono',monospace"}}>STREAK</div>
          <div style={{
            fontSize:14,color:streak>0?"#fbbf24":"#475569",
            fontFamily:"'Press Start 2P',monospace",marginTop:2
          }}>{streak}</div>
        </div>
      </div>
    </div>
  );
}

function MathTable({shelters, speed}) {
  return (
    <div style={{padding:"0 14px"}}>
      <div style={{background:"#070f1c",border:"1px solid #1b2f4a",borderRadius:10,overflow:"hidden"}}>
        <div style={{
          background:"#0c1a2e",padding:"7px 14px",borderBottom:"1px solid #1b2f4a",
          display:"flex",flexWrap:"wrap",gap:"6px 16px",alignItems:"center"
        }}>
          <span style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"#64748b"}}>
            📐 <span style={{color:"#38bdf8"}}>Waktu = Jarak ÷ Kecepatan</span>
          </span>
          <span style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"#94a3b8"}}>
            Kecepatan: <strong style={{color:"#fbbf24"}}>{speed} m/s</strong>
          </span>
        </div>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead>
            <tr style={{background:"#0c1a2e"}}>
              {["Tempat Berlindung","Jarak","Hitungan Waktu Tempuh"].map((h,i)=>(
                <th key={i} style={{
                  padding:"7px 10px",textAlign:"left",
                  fontSize:9,color:"#475569",fontFamily:"'Space Mono',monospace",
                  borderBottom:"1px solid #1b2f4a",whiteSpace:"nowrap"
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shelters.map(s=>(
              <tr key={s.id} style={{borderBottom:"1px solid #0f1d30"}}>
                <td style={{padding:"8px 10px",fontSize:12,color:"#e2e8f0",fontFamily:"'Space Mono',monospace"}}>
                  {s.icon} {s.name}
                </td>
                <td style={{padding:"8px 10px",fontSize:12,color:"#38bdf8",fontFamily:"'Space Mono',monospace",fontWeight:"bold"}}>
                  {s.distance}m
                </td>
                <td style={{padding:"8px 10px",fontSize:11,color:"#fbbf24",fontFamily:"'Space Mono',monospace"}}>
                  {s.distance}÷{speed} = <strong>{s.timeNeeded}s</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{
          background:"#0c1a2e",padding:"6px 14px",borderTop:"1px solid #1b2f4a",
          fontFamily:"'Space Mono',monospace",fontSize:10,color:"#64748b",textAlign:"center"
        }}>
          💡 Bandingkan dengan sisa waktu — yang terus berkurang!
        </div>
      </div>
    </div>
  );
}

function IntroScreen({onStart}) {
  return (
    <div style={{
      minHeight:"100vh",background:"linear-gradient(180deg,#020a18 0%,#060f20 60%,#030810 100%)",
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      padding:20,position:"relative",overflow:"hidden"
    }}>
      <Rain/>
      <div style={{
        position:"relative",zIndex:10,textAlign:"center",maxWidth:420,width:"100%",
        animation:"slideUp .5s ease"
      }}>
        <div style={{fontSize:56,marginBottom:12,animation:"pulseGlow 2s infinite"}}>⛈️</div>
        <h1 style={{fontFamily:"'Press Start 2P',monospace",fontSize:15,color:"#38bdf8",lineHeight:1.9,marginBottom:4}}>
          STORM<br/>SURVIVAL
        </h1>
        <p style={{fontFamily:"'Press Start 2P',monospace",fontSize:8,color:"#fbbf24",letterSpacing:2,marginBottom:22}}>
          GAME MITIGASI BENCANA
        </p>

        <div style={{
          background:"#07101e",border:"1px solid #1b2f4a",
          borderRadius:12,padding:16,marginBottom:14,textAlign:"left"
        }}>
          <p style={{fontFamily:"'Space Mono',monospace",fontSize:9,color:"#475569",marginBottom:10,letterSpacing:1,textTransform:"uppercase"}}>3 Jenis Bencana Acak:</p>
          {DISASTERS.map(d=>(
            <div key={d.id} style={{
              display:"flex",gap:10,alignItems:"center",marginBottom:7,
              fontFamily:"'Space Mono',monospace",fontSize:11
            }}>
              <span style={{fontSize:16}}>{d.icon}</span>
              <span style={{color:d.color,fontWeight:"bold"}}>{d.name}</span>
            </div>
          ))}
        </div>

        <div style={{
          background:"#07101e",border:"1px solid #1b2f4a",
          borderRadius:12,padding:16,marginBottom:22,textAlign:"left"
        }}>
          <p style={{fontFamily:"'Space Mono',monospace",fontSize:9,color:"#475569",marginBottom:10,letterSpacing:1,textTransform:"uppercase"}}>Cara Bermain:</p>
          {[
            ["📐","Hitung waktu tempuh: Waktu = Jarak ÷ Kecepatan"],
            ["🧠","Pikirkan: tempat aman untuk bencana ITU"],
            ["⏱️","Klik sebelum timer habis — telat = MATI!"],
            ["🔥","Streak naik = waktu makin sedikit!"]
          ].map(([icon,text],i)=>(
            <div key={i} style={{
              display:"flex",gap:10,alignItems:"flex-start",marginBottom:7,
              fontFamily:"'Space Mono',monospace",fontSize:10.5,color:"#94a3b8",lineHeight:1.5
            }}>
              <span style={{minWidth:18}}>{icon}</span><span>{text}</span>
            </div>
          ))}
        </div>

        <button className="glow-btn" onClick={onStart} style={{
          background:"linear-gradient(135deg,#0ea5e9,#1d4ed8)",
          border:"none",borderRadius:10,padding:"14px 36px",
          fontFamily:"'Press Start 2P',monospace",fontSize:11,
          color:"white",cursor:"pointer",
          boxShadow:"0 4px 24px rgba(14,165,233,.35)"
        }}>▶ MULAI BERMAIN</button>
      </div>
    </div>
  );
}

function ResultScreen({result, streak, onContinue, onReset}) {
  const isWin = result.type==="win";
  const isTooSlow = result.reason==="too_slow";
  const isTimeout = result.reason==="timeout";
  const isWrongShelter = result.reason==="wrong_shelter";
  const accent = isWin?"#4ade80":"#f87171";

  let title, subtitle, icon;
  if (isWin) { title="SELAMAT!"; subtitle="KAMU AMAN!"; icon="🎉"; }
  else if (isTooSlow) { title="TERTANGKAP\nDI JALAN!"; subtitle=""; icon="🏃💨"; }
  else if (isTimeout) { title="WAKTU HABIS!"; subtitle="KAU TERLAMBAT!"; icon="⏱️"; }
  else { title="PILIHAN SALAH!"; subtitle="TEMPAT TIDAK AMAN!"; icon="💀"; }

  return (
    <div style={{
      minHeight:"100vh",
      background:isWin?"linear-gradient(180deg,#021208,#041a0e)":"linear-gradient(180deg,#160202,#0a0000)",
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      padding:20,position:"relative",overflow:"hidden",
      animation:isWin?"none":"lightFlash .7s ease-out"
    }}>
      <Rain/>
      <div style={{
        position:"relative",zIndex:10,
        background:"#060e1c",border:`2px solid ${accent}`,
        borderRadius:16,padding:22,maxWidth:430,width:"100%",
        animation:"popIn .35s cubic-bezier(.34,1.56,.64,1)"
      }}>
        <div style={{textAlign:"center",marginBottom:16}}>
          <div style={{fontSize:38,marginBottom:8}}>{icon}</div>
          <div style={{
            fontFamily:"'Press Start 2P',monospace",fontSize:12,
            color:accent,lineHeight:1.8,whiteSpace:"pre-line"
          }}>{title}{subtitle && `\n${subtitle}`}</div>
        </div>

        {isWin && result.shelter && result.disaster && (
          <div style={{
            background:"#071a0e",border:"1px solid #4ade8044",
            borderRadius:10,padding:14,marginBottom:14
          }}>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:11,color:"#4ade80",fontWeight:"bold",marginBottom:8}}>
              ✅ {result.shelter.icon} {result.shelter.name} AMAN dari {result.disaster.name}
            </div>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:10.5,color:"#cbd5e1",lineHeight:1.6}}>
              {result.shelter.safety[result.disaster.id].note}
            </div>
          </div>
        )}

        {isWrongShelter && result.shelter && result.disaster && (
          <div style={{
            background:"#1c0404",border:"1px solid #f8717144",
            borderRadius:10,padding:14,marginBottom:14
          }}>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:11,color:"#f87171",fontWeight:"bold",marginBottom:8}}>
              ❌ {result.shelter.icon} {result.shelter.name} TIDAK AMAN dari {result.disaster.name}
            </div>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:10.5,color:"#cbd5e1",lineHeight:1.6}}>
              {result.shelter.safety[result.disaster.id].note}
            </div>
          </div>
        )}

        {isTooSlow && result.shelter && (
          <div style={{
            background:"#1c0404",border:"1px solid #f8717144",
            borderRadius:10,padding:14,marginBottom:14
          }}>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:11,color:"#f87171",fontWeight:"bold",marginBottom:8}}>
              ❌ TIDAK SAMPAI TEPAT WAKTU!
            </div>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:10.5,color:"#cbd5e1",lineHeight:1.7}}>
              {result.shelter.icon} {result.shelter.name} butuh <strong style={{color:"#fbbf24"}}>{result.shelter.timeNeeded}s</strong>,
              tapi sisa waktumu hanya <strong style={{color:"#fbbf24"}}>{result.timeAtChoice}s</strong>.
              <br/><br/>
              💡 <strong>Pelajaran:</strong> Jangan tunggu terlalu lama! Saat timer berkurang, pilihan jauh jadi tidak mungkin.
            </div>
          </div>
        )}

        {isTimeout && (
          <div style={{
            background:"#1c0404",border:"1px solid #f8717144",
            borderRadius:10,padding:14,marginBottom:14
          }}>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:11,color:"#f87171",fontWeight:"bold",marginBottom:8}}>
              ❌ TERLALU LAMA BERPIKIR!
            </div>
            <div style={{fontFamily:"'Space Mono',monospace",fontSize:10.5,color:"#cbd5e1",lineHeight:1.7}}>
              Saat bencana datang, kamu harus segera bertindak!<br/>
              Ingat: <strong style={{color:"#fbbf24"}}>Waktu = Jarak ÷ Kecepatan</strong>
            </div>
          </div>
        )}

        <div style={{
          background:"#07101e",border:"1px solid #1b2f4a",
          borderRadius:8,padding:"10px 14px",marginBottom:14,
          display:"flex",justifyContent:"space-between",alignItems:"center"
        }}>
          <span style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"#94a3b8"}}>
            {isWin?"🔥 Streak saat ini:":"💔 Streak terputus:"}
          </span>
          <span style={{
            fontFamily:"'Press Start 2P',monospace",fontSize:13,
            color:isWin?"#fbbf24":"#64748b"
          }}>{streak}</span>
        </div>

        <button className="glow-btn" onClick={isWin?onContinue:onReset} style={{
          width:"100%",
          background:isWin?"linear-gradient(135deg,#16a34a,#15803d)":"linear-gradient(135deg,#dc2626,#991b1b)",
          border:"none",borderRadius:10,padding:"13px",
          fontFamily:"'Press Start 2P',monospace",fontSize:11,
          color:"white",cursor:"pointer"
        }}>
          {isWin?"▶ LANJUT (BENCANA BERIKUTNYA)":"🔄 COBA LAGI DARI AWAL"}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [phase, setPhase] = useState("intro");
  const [scenario, setScenario] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [streak, setStreak] = useState(0);
  const [result, setResult] = useState(null);
  const timerRef = useRef(null);

  function startGame() {
    const sc = generateScenario(0);
    setScenario(sc);
    setTimeLeft(sc.timeLimit);
    setStreak(0);
    setResult(null);
    setPhase("game");
  }

  function nextRound() {
    const sc = generateScenario(streak);
    setScenario(sc);
    setTimeLeft(sc.timeLimit);
    setResult(null);
    setPhase("game");
  }

  function resetGame() {
    setStreak(0);
    setPhase("intro");
  }

  function chooseShelter(shelter) {
    clearInterval(timerRef.current);
    const safetyInfo = shelter.safety[scenario.disaster.id];

    if (shelter.timeNeeded > timeLeft) {
      setStreak(0);
      setResult({
        type:"dead", reason:"too_slow",
        shelter, disaster:scenario.disaster, timeAtChoice:timeLeft
      });
    } else if (!safetyInfo.ok) {
      setStreak(0);
      setResult({
        type:"dead", reason:"wrong_shelter",
        shelter, disaster:scenario.disaster
      });
    } else {
      setStreak(s => s + 1);
      setResult({
        type:"win", shelter, disaster:scenario.disaster
      });
    }
    setPhase("result");
  }

  useEffect(()=>{
    clearInterval(timerRef.current);
    if (phase!=="game") return;
    timerRef.current = setInterval(()=>{
      setTimeLeft(t=>{
        if (t<=1) {
          clearInterval(timerRef.current);
          setStreak(0);
          setResult({type:"dead",reason:"timeout"});
          setPhase("result");
          return 0;
        }
        return t-1;
      });
    },1000);
    return ()=>clearInterval(timerRef.current);
  },[phase]);

  if (phase==="intro") return (
    <><style>{GAME_STYLES}</style><IntroScreen onStart={startGame}/></>
  );

  if (phase==="result" && result) return (
    <>
      <style>{GAME_STYLES}</style>
      <ResultScreen
        result={result} streak={streak}
        onContinue={nextRound} onReset={resetGame}
      />
    </>
  );

  if (!scenario) return null;
  const {disaster, speed, shelters} = scenario;

  return (
    <>
      <style>{GAME_STYLES}</style>
      <div style={{
        minHeight:"100vh",
        background:"linear-gradient(180deg,#020a18 0%,#040c1a 55%,#030810 100%)",
        display:"flex",flexDirection:"column",gap:10,
        paddingTop:13,paddingBottom:28,position:"relative",overflow:"hidden"
      }}>
        <Rain/>
        <div style={{position:"relative",zIndex:10}}>
          <DisasterBanner disaster={disaster} streak={streak}/>
        </div>
        <div style={{position:"relative",zIndex:10}}>
          <TimerBar timeLeft={timeLeft} maxTime={scenario.timeLimit}/>
        </div>
        <div style={{position:"relative",zIndex:10}}>
          <MathTable shelters={shelters} speed={speed}/>
        </div>
        <div style={{padding:"0 14px",position:"relative",zIndex:10}}>
          <p style={{fontFamily:"'Space Mono',monospace",fontSize:10,color:"#64748b",textAlign:"center",marginBottom:10}}>
            🏃 Pilih tempat berlindung — sebelum waktu habis!
          </p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {shelters.map(s=>(
              <button
                key={s.id} className="shelter-btn"
                onClick={()=>chooseShelter(s)}
                style={{
                  background:"#07101e", border:"2px solid #1b2f4a",
                  borderRadius:10,padding:"14px 10px",textAlign:"center",
                  cursor:"pointer",position:"relative",outline:"none"
                }}
              >
                <div style={{fontSize:30,marginBottom:7}}>{s.icon}</div>
                <div style={{
                  fontFamily:"'Space Mono',monospace",fontSize:10.5,
                  color:"#cbd5e1",lineHeight:1.4
                }}>{s.name}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}