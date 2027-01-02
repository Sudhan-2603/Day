// Interactive gallery of all 29 Day 2 / Windows & Linux Hub screens (Figma 8:3275).
// Run `npm run dev` in windows/ and open /dev/hub2-gallery.html.

import "../src/hub/hub2.css";
import "../src/hub2/hub2-screens.css";
import { HUB2_SCREENS, renderHub2Screen } from "../src/hub2";

const root = document.getElementById("root")!;
const nav = document.getElementById("nav")!;
const stage = document.getElementById("stage")!;

let activeId = "dictation";

function render() {
  nav.innerHTML = "";
  for (const s of HUB2_SCREENS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = s.id === activeId ? "g-pill on" : "g-pill";
    b.textContent = `${s.title} (${s.nodeId})`;
    b.addEventListener("click", () => {
      activeId = s.id;
      render();
    });
    nav.append(b);
  }
  const screen = HUB2_SCREENS.find((s) => s.id === activeId) ?? HUB2_SCREENS[0];
  stage.innerHTML = "";
  stage.append(
    renderHub2Screen(screen, {
      onSelectScreen: (id) => {
        activeId = id;
        render();
      },
    }),
  );
}

void root;
render();
