(() => {
  const $ = id => document.getElementById(id);
  const title = $("title-screen"), briefing = $("briefing-screen"), gameScreen = $("game-screen");
  const starsCanvas = $("stars"), starsCtx = starsCanvas.getContext("2d");
  let starfield = [];
  function resizeStars(){starsCanvas.width=innerWidth*devicePixelRatio;starsCanvas.height=innerHeight*devicePixelRatio;starsCtx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);starfield=Array.from({length:150},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,z:.25+Math.random()*.9,r:.4+Math.random()*1.2}));}
  function drawStars(){starsCtx.clearRect(0,0,innerWidth,innerHeight);for(const s of starfield){s.y+=s.z*.18;if(s.y>innerHeight){s.y=0;s.x=Math.random()*innerWidth;}starsCtx.globalAlpha=.25+s.z*.55;starsCtx.fillStyle="#b9eaff";starsCtx.fillRect(s.x,s.y,s.r,s.r);}requestAnimationFrame(drawStars);}
  resizeStars();addEventListener("resize",resizeStars);drawStars();
  $("start-btn").onclick=()=>{title.classList.add("hidden");briefing.classList.remove("hidden");};
  $("briefing-btn").onclick=()=>{title.classList.add("hidden");briefing.classList.remove("hidden");};
  $("back-btn").onclick=()=>{briefing.classList.add("hidden");title.classList.remove("hidden");};
  $("brief-start").onclick=launch;
  $("retry-btn").onclick=launch;
  $("title-btn").onclick=()=>{stopGame();gameScreen.classList.add("hidden");title.classList.remove("hidden");};
  $("quit-btn").onclick=$("title-btn").onclick;
  const canvas=$("game"),ctx=canvas.getContext("2d");
  const W=960,H=600,keys=new Set();
  let active=false,paused=false,raf=0,last=0,elapsed=0,spawnClock=0,score=0,kills=0,phase=0,player,enemies=[],shots=[],hostile=[],particles=[],pickups=[],stars=[],boss=null,shake=0;
  const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function reset(){elapsed=0;spawnClock=0;score=0;kills=0;phase=0;player={x:W/2,y:H-105,vx:0,vy:0,hull:100,shield:100,energy:100,fire:0,dash:0,invuln:0};enemies=[];shots=[];hostile=[];particles=[];pickups=[];boss=null;stars=Array.from({length:130},()=>({x:Math.random()*W,y:Math.random()*H,z:rand(.4,2),r:rand(.5,1.6)}));updateHud();}
  function launch(){briefing.classList.add("hidden");title.classList.add("hidden");gameScreen.classList.remove("hidden");$("pause-overlay").classList.add("hidden");$("result-overlay").classList.add("hidden");reset();active=true;paused=false;last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);}
  function stopGame(){active=false;cancelAnimationFrame(raf);}
  function updateHud(){$("hull-bar").style.width=player.hull+"%";$("shield-bar").style.width=player.shield+"%";$("hull-value").textContent=Math.ceil(player.hull);$("shield-value").textContent=Math.ceil(player.shield);$("score-value").textContent=String(score).padStart(6,"0");}
  function burst(x,y,color,n=12){for(let i=0;i<n;i++){const a=rand(0,Math.PI*2),v=rand(35,210);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.25,.8),max:.8,color,size:rand(1,4)});}}
  function spawnEnemy(){const type=Math.random()<.22?"sentinel":Math.random()<.48?"stalker":"scavenger";const e={type,x:rand(65,W-65),y:-35,hp:type==="sentinel"?5: type==="stalker"?3:2,max:type==="sentinel"?5:type==="stalker"?3:2,t:0,fire:rand(.8,2.4),phase:rand(0,6.28),speed:type==="scavenger"?90:type==="stalker"?125:55};enemies.push(e);}
  function firePlayer(){shots.push({x:player.x-13,y:player.y-20,vy:-610,damage:1});shots.push({x:player.x+13,y:player.y-20,vy:-610,damage:1});}
  function damagePlayer(amount){if(player.invuln>0)return;const absorbed=Math.min(player.shield,amount);player.shield-=absorbed;player.hull-=amount-absorbed;player.invuln=.28;shake=5;burst(player.x,player.y,"#ff8c52",9);updateHud();if(player.hull<=0)finish(false);}
  function finish(win){active=false;$("result-overlay").classList.remove("hidden");$("result-eyebrow").textContent=win?"UGC MISSION CONTROL":"FLIGHT SYSTEMS // CRITICAL";$("result-title").textContent=win?"FIRST FLIGHT COMPLETE":"SHIP DISABLED";$("result-copy").textContent=win?"Hostile contacts cleared. Resolute has a new signal to investigate. The frontier is only getting started.":"The Wraith is out of action. Return to the hangar and try the flight again.";$("retry-btn").textContent=win?"REPLAY FLIGHT":"RETRY MISSION";}
  function loop(now){if(!active||paused)return;const dt=Math.min((now-last)/1000,.033);last=now;update(dt);render();raf=requestAnimationFrame(loop);}
  function update(dt){elapsed+=dt;spawnClock+=dt;player.fire=Math.max(0,player.fire-dt);player.dash=Math.max(0,player.dash-dt);player.invuln=Math.max(0,player.invuln-dt);shake=Math.max(0,shake-dt*18);
    for(const s of stars){s.y+=s.z*38*dt;if(s.y>H){s.y=0;s.x=Math.random()*W;}}
    let ax=0,ay=0;if(keys.has("ArrowLeft")||keys.has("a"))ax--;if(keys.has("ArrowRight")||keys.has("d"))ax++;if(keys.has("ArrowUp")||keys.has("w"))ay--;if(keys.has("ArrowDown")||keys.has("s"))ay++;
    const mag=Math.hypot(ax,ay)||1;const speed=keys.has("Shift")&&player.energy>0?570:330;if(keys.has("Shift")&&player.energy>0){player.energy=Math.max(0,player.energy-42*dt);player.dash=.12;}else player.energy=Math.min(100,player.energy+18*dt);
    player.x=clamp(player.x+ax/mag*speed*dt,35,W-35);player.y=clamp(player.y+ay/mag*speed*dt,50,H-42);
    if(keys.has(" ")&&player.fire<=0){firePlayer();player.fire=.17;}
    if(spawnClock>Math.max(.58,1.35-elapsed*.012)&&elapsed<53){spawnClock=0;spawnEnemy();}
    for(const e of enemies){e.t+=dt;e.y+=e.speed*dt;if(e.type==="stalker")e.x+=Math.sin(e.t*2.4+e.phase)*115*dt;else if(e.type==="scavenger")e.x+=Math.sin(e.t*1.7+e.phase)*45*dt;e.x=clamp(e.x,35,W-35);e.fire-=dt;if(e.fire<=0&&e.y>20&&e.y<H-160){hostile.push({x:e.x,y:e.y+13,vx:(player.x-e.x)*.19,vy:220+(e.type==="sentinel"?35:0),r:e.type==="sentinel"?5:3});e.fire=e.type==="sentinel"?1.15:rand(1.5,2.8);}if(e.y>H+40)e.hp=0;}
    for(const s of shots){s.y+=s.vy*dt;for(const e of enemies){if(e.hp>0&&Math.hypot(s.x-e.x,s.y-e.y)<(e.type==="sentinel"?27:19)){e.hp-=s.damage;s.y=-100;burst(s.x,s.y,"#54edff",3);if(e.hp<=0){score+=e.type==="sentinel"?250:e.type==="stalker"?150:100;kills++;burst(e.x,e.y,e.type==="sentinel"?"#ffad56":"#63eaff",18);if(Math.random()<.09)pickups.push({x:e.x,y:e.y,r:9});}break;}}}
    shots=shots.filter(s=>s.y>-30);enemies=enemies.filter(e=>e.hp>0);for(const b of hostile){b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.hypot(b.x-player.x,b.y-player.y)<20){b.y=H+100;damagePlayer(9);}}hostile=hostile.filter(b=>b.y<H+20);
    for(const p of pickups){p.y+=75*dt;if(Math.hypot(p.x-player.x,p.y-player.y)<25){p.y=H+100;player.shield=Math.min(100,player.shield+18);burst(p.x,p.y,"#69ffb6",8);}}pickups=pickups.filter(p=>p.y<H+30);
    for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.985;p.vy*=.985;p.life-=dt;}particles=particles.filter(p=>p.life>0);
    if(elapsed>58&&enemies.length===0){finish(true);return;}if(elapsed>58&&enemies.length>0){$("mission-objective").textContent="NEUTRALISE REMAINING CONTACTS";}else if(elapsed>40){$("mission-objective").textContent="SECURE THE FLIGHT CORRIDOR";}updateHud();
  }
  function drawShip(x,y,scale=1,enemy=false){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);if(enemy){ctx.fillStyle="#a54f4b";ctx.strokeStyle="#ffad8b";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,22);ctx.lineTo(-25,-10);ctx.lineTo(-9,-6);ctx.lineTo(0,-25);ctx.lineTo(9,-6);ctx.lineTo(25,-10);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle="#ffad70";ctx.fillRect(-3,-7,6,10);}else{ctx.fillStyle=player.invuln>0?"#ffffff":"#a9bdc9";ctx.strokeStyle="#e9fbff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-29);ctx.lineTo(9,-7);ctx.lineTo(35,18);ctx.lineTo(13,13);ctx.lineTo(5,25);ctx.lineTo(0,17);ctx.lineTo(-5,25);ctx.lineTo(-13,13);ctx.lineTo(-35,18);ctx.lineTo(-9,-7);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle="#48e7f5";ctx.fillRect(-4,-17,8,14);ctx.fillStyle="#f08b42";ctx.fillRect(-23,12,10,3);ctx.fillRect(13,12,10,3);ctx.fillStyle="#35dff5";ctx.globalAlpha=.7;ctx.fillRect(-3,25,6,rand(13,22));}ctx.restore();}
  function render(){ctx.save();if(shake>0)ctx.translate(rand(-shake,shake),rand(-shake,shake));ctx.fillStyle="#050a13";ctx.fillRect(0,0,W,H);for(const s of stars){ctx.globalAlpha=.25+s.z*.3;ctx.fillStyle="#bceeff";ctx.fillRect(s.x,s.y,s.r,s.r);}ctx.globalAlpha=1;
    const neb=ctx.createRadialGradient(690,220,5,690,220,350);neb.addColorStop(0,"#123e5633");neb.addColorStop(1,"#07101a00");ctx.fillStyle=neb;ctx.fillRect(0,0,W,H);
    ctx.strokeStyle="#17344855";ctx.lineWidth=1;for(let i=0;i<7;i++){ctx.beginPath();ctx.moveTo(i*160-80,0);ctx.lineTo(i*160-80,H);ctx.stroke();}
    for(const p of pickups){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(elapsed*2);ctx.strokeStyle="#67ffb5";ctx.lineWidth=2;ctx.strokeRect(-7,-7,14,14);ctx.restore();}
    for(const s of shots){ctx.fillStyle="#67f5ff";ctx.shadowBlur=12;ctx.shadowColor="#28dff5";ctx.fillRect(s.x-2,s.y-10,4,16);ctx.shadowBlur=0;}
    for(const b of hostile){ctx.fillStyle="#ff795f";ctx.shadowBlur=9;ctx.shadowColor="#ff654e";ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
    for(const e of enemies){drawShip(e.x,e.y,e.type==="sentinel"?1.1:.8,true);ctx.fillStyle="#3c2730";ctx.fillRect(e.x-18,e.y-31,36,3);ctx.fillStyle="#ff8a70";ctx.fillRect(e.x-18,e.y-31,36*e.hp/e.max,3);}
    for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/.8);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size);}ctx.globalAlpha=1;drawShip(player.x,player.y,1,false);
    ctx.fillStyle="#d8edf4";ctx.font="11px Orbitron";ctx.fillText("FLIGHT RECORDER // "+Math.floor(elapsed).toString().padStart(2,"0")+"s",18,24);ctx.fillStyle="#648195";ctx.font="9px Orbitron";ctx.fillText("CONTACTS NEUTRALISED: "+kills,18,42);
    if(elapsed<8){ctx.fillStyle="#d7eaf4";ctx.textAlign="center";ctx.font="12px Orbitron";ctx.fillText("FLIGHT TEST // CLEAR THE HOSTILE CONTACTS",W/2,70);ctx.textAlign="left";}
    ctx.restore();}
  addEventListener("keydown",e=>{const k=e.key.toLowerCase();if([" ","arrowup","arrowdown","arrowleft","arrowright"].includes(k))e.preventDefault();keys.add(k);if(k==="p"||k==="escape"){if(active)togglePause();}});
  addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
  function togglePause(){paused=!paused;$("pause-overlay").classList.toggle("hidden",!paused);if(paused)cancelAnimationFrame(raf);else{last=performance.now();raf=requestAnimationFrame(loop);}}
  $("resume-btn").onclick=togglePause;
})();