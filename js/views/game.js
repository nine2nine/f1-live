import { esc, store } from "../util.js";
import { sprintCar, sprintCars } from "../sprint-cars.js";

function drawOutline(canvas, points) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const w = Math.max(...xs) - minX, h = Math.max(...ys) - minY;
  const k = Math.min((canvas.width - 22) / w, (canvas.height - 16) / h);
  const project = ([x,y]) => [(canvas.width-w*k)/2+(x-minX)*k, (canvas.height-h*k)/2+(y-minY)*k];
  const ctx = canvas.getContext("2d");
  ctx.beginPath();
  points.forEach((p,i) => { const [x,y] = project(p); if (i) ctx.lineTo(x,y); else ctx.moveTo(x,y); });
  ctx.closePath(); ctx.strokeStyle = "#cedfdc"; ctx.lineWidth = 3.5; ctx.lineJoin = "round"; ctx.stroke();
  const [x,y] = project(points[0]); ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fillStyle = "#ff6b52"; ctx.fill();
}
export default {
  title: "Race game", tab: "game",
  async mount(el) {
    el.innerHTML = '<p class="note-line">Loading circuits…</p>';
    let circuits;
    try {
      const response = await fetch("game/godot/circuits.json");
      if (!response.ok) throw new Error();
      circuits = await response.json();
    } catch {
      el.innerHTML = '<p class="note-line">The circuits couldn’t load. <button class="btn" type="button">Try again</button></p>';
      el.querySelector("button").onclick = () => location.reload();
      return;
    }
    if (!el.isConnected) return;
    let selected = circuits.find(c => c.id === store.get("f1.sprint.track")) || circuits[0];
    let car = sprintCar(store.get("f1.sprint.car"));
    el.innerHTML = `<section class="sprint-lobby"><header class="sprint-hero">
      <div><h2>Formula Sprint</h2><p>Two laps against four AI drivers.</p></div>
      <label class="sprint-car-picker">Your team<select id="sprint-car">
        ${sprintCars.map(team => `<option value="${team.id}" ${car.id === team.id ? "selected" : ""}>${team.name}</option>`).join("")}
      </select></label></header>
      <img class="sprint-portrait" src="game/cars/${car.id}.webp" alt="2026 ${car.name} car, front three-quarter view" width="960" height="540">
      <a class="sprint-guide-link" href="#/game/guide">Explore the 3D car guide <span aria-hidden="true">→</span></a>
      <div class="sprint-pits"><fieldset><legend>Choose a circuit</legend><div class="sprint-tracks">
      ${circuits.map((c,i) => `<label><input type="radio" name="sprint-track" value="${esc(c.id)}" ${c.id === selected.id ? "checked" : ""}>
        <span><canvas width="230" height="100" data-index="${i}" aria-hidden="true"></canvas><b>${esc(c.name)}</b><small>${esc(c.country)} · ${(c.length/1000).toFixed(2)} km</small></span></label>`).join("")}
      </div></fieldset><div class="sprint-launch"><p>Acceleration is automatic. Steer with ◀ and ▶ and brake for corners.<br><small>On a keyboard, use ← and → to steer and Space to brake.</small></p>
      <button class="btn primary" type="button" id="sprint-start">Start race</button></div>
      <p class="sprint-best" hidden></p>
      <details class="sprint-credits"><summary>Game credits</summary>
        <p>Garage portraits generated with GPT Image using <a href="https://www.formula1.com/en/teams">Formula 1’s 2026 team car references</a>.</p>
        <p>Powered by Godot Engine. <a href="game/GODOT-LICENSE.txt">Engine licence</a> · <a href="game/GODOT-NOTICES.txt">Third-party notices</a></p>
        <p>Track layouts adapted from Tomislav Bačinger’s <a href="https://github.com/bacinger/f1-circuits">F1 Circuits</a>. <a href="game/CIRCUITS-LICENSE.txt">MIT licence</a></p>
        <p>Formula F226 by CarlosCG31, adapted by Interactive F1 and F1 Live. <a href="https://sketchfab.com/3d-models/formula-f226-a4dd03155ab64a6a9b7c677af189c1a1">Original model</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p></details>
      </div></section>`;
    for (const c of el.querySelectorAll("canvas")) drawOutline(c, circuits[+c.dataset.index].points);
    const portrait = el.querySelector(".sprint-portrait");
    el.querySelector("#sprint-car").onchange = event => {
      car = sprintCar(event.target.value);
      portrait.alt = `2026 ${car.name} car, front three-quarter view`;
      portrait.src = `game/cars/${car.id}.webp`;
      store.set("f1.sprint.car", car.id);
    };
    const launch = el.querySelector("#sprint-start"), best = el.querySelector(".sprint-best");
    function showBest() {
      const seconds = Number(store.get("f1.sprint.best."+selected.id, 0));
      best.hidden = !(seconds > 0);
      if (!best.hidden) best.textContent = selected.name + " best lap · " + Math.floor(seconds/60) + ":" + (Math.floor(seconds*10)%600/10).toFixed(1).padStart(4,"0");
    }
    showBest();
    el.querySelector("fieldset").onchange = event => {
      selected = circuits.find(c => c.id === event.target.value) || selected;
      store.set("f1.sprint.track", selected.id); showBest();
    };
    let player = null, frame = null;
    function closePlayer() {
      player?.remove(); player = null; frame = null;
      document.body.classList.remove("sprint-open"); showBest();
      if (el.isConnected) launch.focus({ preventScroll:true });
    }
    function receive(event) {
      if (frame && event.source === frame.contentWindow && event.origin === location.origin && event.data === "formula-sprint:leave") closePlayer();
    }
    window.addEventListener("message", receive);
    launch.onclick = () => {
      if (player) return;
      player = document.createElement("dialog"); player.className = "sprint-player";
      player.setAttribute("aria-label", selected.name + " race");
      player.innerHTML = `<div class="sprint-bar"><button type="button">‹ Circuits</button><b>${car.name} · ${esc(selected.name)}</b></div>`;
      frame = document.createElement("iframe"); frame.title = "Formula Sprint at " + selected.name;
      frame.src = "game/web/index.html?" + new URLSearchParams({ track: selected.id, car: car.id });
      player.append(frame); el.append(player); document.body.classList.add("sprint-open");
      player.showModal(); player.querySelector("button").onclick = closePlayer;
      player.oncancel = event => { event.preventDefault(); closePlayer(); };
      frame.focus();
    };
    return () => { window.removeEventListener("message", receive); if (player) closePlayer(); };
  }
};
