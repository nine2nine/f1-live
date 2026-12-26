// Hotspots use the Blender export's coordinates in metres. +X points at the nose.
const rules = "https://www.fia.com/system/files/documents/fia_2026_f1_regulations_-_section_c_technical_-_iss_21_-_2026-10-19.pdf";
const aero = ["Formula 1 · 2026 aerodynamics", "https://www.formula1.com/en/latest/article/2026-regulations-explained-all-you-need-to-know-about-f1s-new-aerodynamics.7IAt0auc32UkCEFE5ypkTB"];
const systems = [
  {
    name: "Whole car", group: "Overview", title: "Choose a component",
    text: "Start at the nose and work towards the tail. Select a marker on the car, or use the component menu to bring a system into view.",
    note: "This illustrative model locates the parts. Teams develop their own shapes and internal layouts.",
    target: "0.22m 0.45m 0m", orbit: "26deg 69deg 79%",
    sources: [["FIA · 2026 technical regulations, issue 21", rules]]
  },
  {
    name: "Front wing", group: "Aerodynamics", title: "Grip starts at the nose",
    text: "Air meets the front wing before it reaches the wheels. The wing creates downforce on the front axle and directs air towards the rest of the car.",
    note: "Watch the flaps at the front and rear. The 2026 rules allow their angles to change in designated sections of the circuit.",
    point: "2.62m 0.19m 0.62m", normal: "0 1 0", orbit: "48deg 60deg 3.9m", overview: true, wing: true,
    sources: [aero, ["FIA · Front wing, C3.10", rules + "#page=30"]]
  },
  {
    name: "Brakes", group: "Braking", title: "One disc inside each wheel", brake: true,
    text: "A caliper squeezes pads against the rotating disc. Friction converts some of the car’s kinetic energy into heat.",
    note: "The marker locates the front brake inside the wheel. At the rear axle, the hybrid system can also recover energy as the car slows.",
    point: "1.69m 0.37m 0.86m", normal: "0 0 1", orbit: "15deg 76deg 2.7m",
    sources: [["FIA · Brake discs and pads, C11.3", rules + "#page=117"], ["Brembo · 2026 brake materials", "https://www.brembo.com/en/motorsport/formula1/f1-rules-2026"], ["FIA · Hybrid energy recovery", "https://www.fia.com/sites/default/files/media_kit_2026_gb_03.06_1.pdf#page=44"]]
  },
  {
    name: "Suspension", group: "Chassis", title: "Keeping the tyre in contact",
    text: "The suspension lets a wheel move over a bump while controlling how the body moves above it. That helps the tyre hold the road and keeps the floor at a more consistent height.",
    note: "Look between the front wheel and the chassis. The wishbones guide the wheel as the suspension moves.",
    point: "1.52m 0.42m 0.48m", normal: "0 1 0", orbit: "54deg 42deg 2.85m",
    sources: [["Mercedes-AMG F1 · How suspension works", "https://www.mercedesamgf1.com/news/the-suspension-of-a-formula-one-car"]]
  },
  {
    name: "Tyres", group: "Grip", title: "The contact patch",
    text: "A small patch of rubber at each wheel carries the forces that let the car turn, accelerate and brake. Softer slick compounds generally give more grip but wear more quickly.",
    note: "The 18-inch measurement describes the wheel rim. For 2026, the front tread is 25 mm narrower and the rear tread 30 mm narrower than in 2025.",
    point: "1.69m 0.59m 0.91m", normal: "0 0.6 0.8", orbit: "29deg 69deg 3m", overview: true,
    sources: [["Formula 1 · Beginner’s guide to tyres", "https://www.formula1.com/en/latest/article/the-beginners-guide-to-formula-1-tyres.61SvF0Kfg29UR2SPhakDqd"]]
  },
  {
    name: "Halo", group: "Driver protection", title: "Protection around the cockpit",
    text: "The halo forms a protective structure around the driver’s head. Its front pillar and curved upper bar help deflect objects away from the open cockpit.",
    note: "Look above the helmet. The FIA introduced the halo to Formula 1 in 2018.",
    point: "0.39m 0.86m 0.28m", normal: "0 1 0", orbit: "30deg 45deg 2.6m", overview: true,
    sources: [["FIA · Introduction of the halo", "https://www.fia.com/news/f1-strategy-group-meeting-fia-confirms-halo-system-use-2018-fia-formula-one-world-championship"]]
  },
  {
    name: "Sidepods & cooling", group: "Cooling", title: "Taking heat out of the car",
    text: "Sidepod inlets feed air to heat exchangers. Heat passes from the car’s cooling circuits into that air, which leaves through outlets in the bodywork.",
    note: "Find the inlet beside the cockpit. Air also travels around the outside of the sidepod, so teams balance cooling needs with aerodynamic performance.",
    point: "0.33m 0.49m 0.56m", normal: "0.5 0.2 0.8", orbit: "45deg 69deg 3.1m",
    sources: [["Formula 1 · Radiator layouts and cooling exits", "https://www.formula1.com/en/latest/article/why-have-the-f1-teams-taken-such-unique-design-routes-and-what-are-the-big.7rTu6ggQjukx0zHqsQC8fa"]]
  },
  {
    name: "Hybrid power unit", group: "Powertrain", title: "Two ways to drive the rear wheels",
    text: "A 1.6-litre turbocharged V6 works with an electric motor-generator called the MGU-K. Under braking it can turn some of the car’s kinetic energy into electricity. Under acceleration it can use stored energy to add torque at the rear wheels.",
    note: "The marker shows the engine cover behind the driver. The engine and electrical components sit beneath the bodywork.",
    point: "-0.73m 0.77m 0.19m", normal: "0 1 0", orbit: "-35deg 54deg 3.4m",
    sources: [["FIA · Engine specification, C5.1", rules + "#page=61"], ["FIA · Hybrid energy recovery", "https://www.fia.com/sites/default/files/media_kit_2026_gb_03.06_1.pdf#page=44"]]
  },
  {
    name: "Floor & diffuser", group: "Aerodynamics", title: "Downforce beneath the car",
    text: "Air pressure under parts of the floor is lower than the pressure above. That difference adds downforce. At the rear, the diffuser rises away from the road, giving the air more room as it leaves the underside.",
    note: "Follow the floor back to its rising exit. The 2026 floor is flatter than the deeply tunnelled floors used from 2022 through 2025.",
    point: "-2.02m 0.13m 0.21m", normal: "-1 0 0", orbit: "-101deg 91deg 3.9m",
    sources: [aero, ["FIA · Floor bodywork, C3.5", rules + "#page=17"]]
  },
  {
    name: "Rear wing", group: "Aerodynamics", title: "Trading downforce for drag",
    text: "The rear wing helps load the rear tyres in corners. In a designated straight section, the movable elements can take up a lower-drag position, reducing the air resistance the car has to overcome.",
    note: "In 2026, active aero changes the front and rear wings. The old rear-wing-only DRS is a feature of earlier cars, including the 2025 Mercedes W16.",
    point: "-2.21m 0.91m 0.29m", normal: "0 1 0", orbit: "-48deg 63deg 3.6m", overview: true, wing: true,
    sources: [aero, ["FIA · Rear wing, C3.11", rules + "#page=37"], ["Mercedes-AMG F1 · 2025 W16", "https://www.mercedesamgf1.com/cars/2025-car"]]
  }
];

const sourceLinks = entries => entries.map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join("");

export default {
  title: "3D car guide", tab: "game",
  mount(el, params, app) {
    app.setBack("#/game");
    el.innerHTML = `<section class="car-lab" aria-labelledby="lab-title">
      <header class="lab-heading"><p>2026 technical guide</p><h2 id="lab-title">Inside an F1 car</h2></header>
      <div class="lab-layout"><div class="lab-display">
        <div class="lab-stage"><model-viewer src="models/formula-car.glb" alt="Formula-style car in three dimensions. Use the component menu for a guided view."
          camera-controls disable-pan touch-action="pan-y" interaction-prompt="none" loading="eager"
          camera-orbit="${systems[0].orbit}" camera-target="${systems[0].target}" min-camera-orbit="auto 5deg 1.4m"
          max-camera-orbit="auto 120deg 200%" shadow-intensity="0.65" exposure="1.1">
          ${systems.map((s,i) => s.point ? `<button type="button" slot="hotspot-${i}" class="lab-pin" data-part="${i}" data-position="${s.point}" data-normal="${s.normal}" aria-label="Explore ${s.name}" title="${s.name}"><span></span></button>` : "").join("")}
        </model-viewer><p class="lab-status" role="status">Loading 3D car…</p>
        <span class="lab-gesture" hidden>Drag to rotate · Pinch or scroll to zoom</span></div>
        <div class="lab-controls"><div class="lab-picker"><label for="lab-component">Component</label><select id="lab-component"></select></div>
          <button type="button" class="lab-prev" aria-label="Previous component">←</button>
          <button type="button" class="lab-next" aria-label="Next component">→</button></div>
      </div><article class="lab-reading" aria-live="polite"></article></div>
      <details class="lab-credits"><summary>Model and credits</summary><p>Formula F226 by CarlosCG31, adapted in Blender by Interactive F1 and F1 Live. <a href="https://sketchfab.com/3d-models/formula-f226-a4dd03155ab64a6a9b7c677af189c1a1">Original model</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Viewer by Google. <a href="vendor/model-viewer/LICENSE">Apache 2.0 licence</a>.</p></details></section>`;
    const viewer = el.querySelector("model-viewer"), status = el.querySelector(".lab-status");
    const panel = el.querySelector(".lab-reading"), select = el.querySelector("select");
    const prev = el.querySelector(".lab-prev"), next = el.querySelector(".lab-next");
    const pins = [...el.querySelectorAll(".lab-pin")];
    let selected = 0;
    systems.forEach((s,i) => select.add(new Option(s.name, String(i))));
    function show(i) {
      selected = i;
      const part = systems[i];
      select.value = String(i);
      prev.disabled = i === 0;
      next.disabled = i === systems.length - 1;
      viewer.setAttribute("camera-target", part.target || part.point);
      viewer.setAttribute("camera-orbit", part.orbit);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) viewer.jumpCameraToGoal?.();
      for (const pin of pins) {
        const n = Number(pin.dataset.part);
        pin.hidden = i ? i !== n : !systems[n].overview;
        pin.classList.toggle("selected", i === n);
      }
      panel.innerHTML = `<p class="lab-category">${part.group}</p><h3>${part.title}</h3>
        <p>${part.text}</p>${part.wing ? `<div class="lab-wing"><label>Wing flap <select aria-label="Wing mode"><option>Corner Mode</option><option>Straight Mode</option></select></label>
        <div class="lab-section" aria-hidden="true"><i></i><b></b></div><p class="lab-wing-state"></p></div>` : ""}
        ${part.brake ? `<details class="lab-brake"><summary>See inside the brake</summary>
          <p>The teal caliper holds the two dark pads on either side of the carbon-carbon disc. Separate the parts to see both friction surfaces.</p>
          <model-viewer camera-controls disable-pan interaction-prompt="none" touch-action="pan-y" camera-orbit="28deg 73deg 118%" camera-target="0.035m 0m 0m"
            alt="Simplified disc, two pads and caliper. Drag to rotate the brake assembly."></model-viewer>
          <label>Assembly spacing <input type="range" min="0" max="100" value="0" disabled></label>
          <div class="lab-ends"><span>Assembled</span><span>Exploded</span></div></details>` : ""}
        <p class="lab-note">${part.note}</p>
        <div class="lab-sources"><span>Sources</span>${sourceLinks(part.sources)}</div>`;
      if (part.wing) {
        const mode = panel.querySelector("select"), diagram = panel.querySelector(".lab-section");
        const update = () => {
          diagram.classList.toggle("straight", mode.selectedIndex === 1);
          panel.querySelector(".lab-wing-state").textContent = mode.selectedIndex ? "Lower drag on the straight · illustrative section" : "Higher downforce in corners · illustrative section";
        };
        mode.onchange = update;
        update();
      }
      if (part.brake) {
        const detail = panel.querySelector(".lab-brake"), brake = detail.querySelector("model-viewer");
        const spacing = detail.querySelector("input");
        const unavailable = () => {
          brake.hidden = true;
          detail.querySelector("label").textContent = "3D assembly unavailable on this device.";
          detail.querySelector(".lab-ends").hidden = true;
        };
        detail.ontoggle = () => {
          if (!detail.open || brake.hasAttribute("src")) return;
          if (viewer.hidden) { unavailable(); return; }
          brake.setAttribute("src", "models/guide-brake.glb");
        };
        brake.addEventListener("load", () => {
          brake.play({ repetitions: 1 });
          brake.pause();
          brake.currentTime = 0;
          spacing.disabled = false;
        });
        brake.addEventListener("error", unavailable);
        spacing.oninput = () => { brake.currentTime = brake.duration * Number(spacing.value) / 100; };
      }
    }
    function fallback() {
      viewer.hidden = true;
      el.querySelector(".lab-gesture").hidden = true;
      status.hidden = false;
      status.textContent = "3D is unavailable here. Explore each part with the component menu below.";
    }
    viewer.addEventListener("error", fallback);
    viewer.addEventListener("load", () => {
      status.hidden = true;
      viewer.classList.add("ready");
      el.querySelector(".lab-gesture").hidden = false;
      // Use a neutral exhibit finish to distinguish bodywork from the exposed carbon.
      for (const mat of viewer.model.materials) {
        if (["team", "halo", "mirrors", "nose"].includes(mat.name)) {
          mat.pbrMetallicRoughness.setBaseColorFactor(mat.name === "team" ? "#a4b3b9" : "#168c88");
          mat.pbrMetallicRoughness.setRoughnessFactor(0.38);
        }
      }
    });
    select.onchange = () => show(Number(select.value));
    prev.onclick = () => show(selected - 1);
    next.onclick = () => show(selected + 1);
    pins.forEach(pin => { pin.onclick = () => show(Number(pin.dataset.part)); });
    show(0);
    if (!customElements.get("model-viewer")) {
      const gl = document.createElement("canvas").getContext("webgl2");
      if (!gl) { fallback(); return; }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    import("../../vendor/model-viewer/model-viewer-4.4.0.min.js").catch(fallback);
  }
};
