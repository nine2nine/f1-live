import { sprintCar, sprintCars } from "../../js/sprint-cars.js";
import { cockpitPaint } from "../../js/cockpit-paint.js";
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const venues = { monza: "Monza", interlagos: "Interlagos", spielberg: "Spielberg" };
const track = Object.hasOwn(venues, params.get("track")) ? params.get("track") : "monza";
const car = sprintCar(params.get("car"));
const grid = [car, ...sprintCars.filter(team => team !== car)].slice(0, 5);
const held = new Map();
let phase = "loading";
const format = seconds => Math.floor(seconds / 60) + ":" + (Math.floor(seconds * 10) % 600 / 10).toFixed(1).padStart(4, "0");
function controls() {
  const actions = new Set(held.values());
  racePad.steer = Number(actions.has("right")) - Number(actions.has("left"));
  racePad.brake = actions.has("brake");
  for (const button of document.querySelectorAll("[data-drive]")) button.classList.toggle("down", actions.has(button.dataset.drive));
}
function pauseRace() {
  held.clear(); controls();
  if (phase !== "racing" && phase !== "grid") return;
  racePad.paused = true;
  $("overlay").hidden = false; $("heading").textContent = "Race paused";
  $("detail").textContent = "Automatic throttle · steer and brake through corners.";
  $("resume").hidden = false; $("resume").focus();
}
function finish(place, time, best) {
  const key = "f1.sprint.best." + track;
  let record = best;
  try {
    const old = Number(localStorage.getItem(key));
    record = old > 0 ? Math.min(old, best) : best;
    localStorage.setItem(key, String(record));
  } catch {}
  $("heading").textContent = "Finished P" + place;
  $("detail").textContent = "Race time  " + format(time) + "\nFastest lap  " + format(best) + "\nCircuit best  " + format(record);
  $("overlay").hidden = false; $("again").hidden = false; $("resume").hidden = true; $("again").focus();
}
window.racePad = {
  track, steer: 0, brake: false, paused: false,
  liveries: JSON.stringify(grid.map(team => cockpitPaint({ team: team.name, season: 2026 }))),
  update(next, count, lap, place, speed, time, best, grass) {
    if (phase === "loading") {
      $("overlay").hidden = true; $("progress").hidden = true;
      for (const el of document.querySelectorAll(".hud,.controls,#speedBox")) el.hidden = false;
    }
    const previous = phase; phase = next;
    $("lap").textContent = lap + " / 2"; $("position").textContent = place + " / 5";
    $("time").textContent = format(time); $("speed").textContent = speed; $("grass").hidden = !grass;
    $("signal").hidden = next !== "grid" && !(next === "racing" && time < 0.7);
    $("signal").textContent = next === "grid" ? count : "GO";
    if (next === "finish" && previous !== next) finish(place, time, best);
    if (document.hidden && next !== "finish") pauseRace();
  }
};
$("venue").textContent = venues[track] + " · " + car.name;
$("pause").onclick = pauseRace;
$("resume").onclick = () => { racePad.paused = false; $("overlay").hidden = true; $("screen").focus(); };
$("again").onclick = () => location.reload();
$("leave").onclick = () => {
  if (parent !== window) parent.postMessage("formula-sprint:leave", location.origin);
  else location.assign("../../#/game");
};
for (const button of document.querySelectorAll("[data-drive]")) {
  button.onpointerdown = event => {
    if (racePad.paused) return;
    event.preventDefault(); button.setPointerCapture(event.pointerId);
    held.set(event.pointerId, button.dataset.drive); controls();
  };
  button.onpointerup = button.onlostpointercapture = button.onpointercancel = event => { held.delete(event.pointerId); controls(); };
  button.oncontextmenu = event => event.preventDefault();
}
const keys = { ArrowLeft:"left", KeyA:"left", ArrowRight:"right", KeyD:"right", ArrowDown:"brake", Space:"brake", KeyS:"brake" };
addEventListener("keydown", event => {
  if (event.code === "Escape" && !event.repeat) { if (racePad.paused) $("resume").click(); else pauseRace(); return; }
  if (!keys[event.code] || racePad.paused || phase === "finish" || phase === "loading") return;
  event.preventDefault(); held.set(event.code, keys[event.code]); controls();
});
addEventListener("keyup", event => { held.delete(event.code); controls(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) pauseRace(); });
addEventListener("blur", pauseRace);
function fail(message) {
  phase = "error"; $("overlay").hidden = false; $("progress").hidden = true;
  $("heading").textContent = "Couldn’t start the race"; $("detail").textContent = message; $("again").hidden = false; $("again").textContent = "Try again";
}
async function boot() {
  if (typeof Engine === "undefined") throw new Error("The game download was interrupted. Try again when connected.");
  if (Engine.getMissingFeatures({threads:false}).length) throw new Error("This game needs WebGL 2 and WebAssembly. Open it in a browser with hardware acceleration enabled.");
  const engine = new Engine({executable:"godot",mainPack:"race.pck",canvas:$("screen"),canvasResizePolicy:2,focusCanvas:true});
  await engine.startGame({onProgress(current,total) {
    if (total > 0) { $("progress").max = total; $("progress").value = current; }
    $("detail").textContent = "Loading the circuit and cars…";
  }});
}
boot().catch(err => fail(String(err.message || err)));
