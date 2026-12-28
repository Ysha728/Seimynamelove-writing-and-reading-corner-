// Add your own stories here. Everyone who visits will see them.
const STORIES = [
  {"title":" Behind the closed door","type":"Poem","mood":"Soft","body":"I close the door and slam it hard,\nWith shaking hands, I fall apart.\nWith every sob and every tear,\nI wish the world would disappear.\n\nThey ask me if I'm doing fine;\nI nod and laugh, and hide the line.\nBut inside here, I cannot breathe,\nMy heart forgets its steady beat.\n\nI am the flower, soft and bright,\nThat brings the weary souls some light.\nBut tell me why-when I'm alone-\nI cannot seem to bloom my own?\n\n🪻- seimynamelove"},
  {title:"Chapter 1", type:"Novel", mood:"Hopeful", body:"Replace this with your first chapter."},
  {title:"A little poem", type:"Poem", mood:"Soft", body:"Replace this with your poem.\nNew lines stay as you type them."},
];

const $ = id => document.getElementById(id);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
let type = "All", mood = "Any mood", current, size = 17;
let loved = load("loved", []);

function chips(box, names, picked, choose) {
  box.replaceChildren(...names.map(n => {
    const b = document.createElement("button");
    b.textContent = n;
    b.className = n === picked ? "on" : "";
    b.onclick = () => choose(n);
    return b;
  }));
}

function render() {
  chips($("types"), ["All", "One-shot", "Novel", "Poem", "Loved"], type, n => { type = n; render() });
  chips($("moods"), ["Any mood", "Soft", "Kilig", "Sad", "Hopeful"], mood, n => { mood = n; render() });
  const found = STORIES.filter(s =>
    (type === "All" || s.type === type || (type === "Loved" && loved.includes(s.title))) &&
    (mood === "Any mood" || s.mood === mood));
  $("list").replaceChildren(...found.map(s => {
    const card = document.createElement("button");
    card.className = "card";
    const name = document.createElement("b");
    name.textContent = s.title;
    const minutes = Math.max(1, Math.ceil(s.body.split(/\s+/).length / 200));
    const cover = document.createElement("span");
    cover.className = "cover " + s.type;
    cover.textContent = {Soft:"☁️", Kilig:"💌", Sad:"🌧️", Hopeful:"🌷"}[s.mood] || "🪻";
    card.append(cover, name, `${s.type} · ${s.mood} · ${minutes} min ${loved.includes(s.title) ? "💜" : ""}`);
    card.onclick = () => open(s);
    return card;
  }));
  if (!found.length) $("list").textContent = "Nothing here yet. Try another mood.";
}

function open(s) {
  current = s;
  $("rTitle").textContent = s.title;
  $("rBody").textContent = s.body;
  $("love").textContent = loved.includes(s.title) ? "💜 Loved" : "🤍 Love it";
  if (!$("reader").open) $("reader").showModal();
  $("reader").scrollTop = 0;
}

function burst(icon, n) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement("span");
    p.textContent = icon;
    p.style.left = Math.random() * 100 + "vw";
    p.style.animationDuration = 4 + Math.random() * 5 + "s";
    p.onanimationend = () => p.remove();
    $("petals").append(p);
  }
}

$("love").onclick = () => {
  const t = current.title;
  loved = loved.includes(t) ? loved.filter(x => x !== t) : [...loved, t];
  save("loved", loved);
  open(current); render(); burst("💜", 12);
};
$("close").onclick = () => $("reader").close();
$("bigger").onclick = () => $("rBody").style.fontSize = (size = Math.min(26, size + 2)) + "px";
$("smaller").onclick = () => $("rBody").style.fontSize = (size = Math.max(13, size - 2)) + "px";
$("surprise").onclick = () => open(STORIES[Math.floor(Math.random() * STORIES.length)]);

function night(on) {
  document.documentElement.classList.toggle("night", on);
  $("night").textContent = on ? "☀️ Day mode" : "🌙 Night mode";
}
night(load("night", matchMedia("(prefers-color-scheme: dark)").matches));
$("night").onclick = () => { const on = !document.documentElement.classList.contains("night"); night(on); save("night", on) };

addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("bar").style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
});
$("reader").onscroll = () => {
  const r = $("reader"), max = r.scrollHeight - r.clientHeight;
  $("bar").style.width = (max > 0 ? r.scrollTop / max * 100 : 0) + "%";
};
$("reader").prepend(Object.assign(document.createElement("progress"), {id:"read", max:1, value:0, style:"width:100%"}));
$("reader").addEventListener("scroll", () => {
  const r = $("reader");
  $("read").value = r.scrollTop / Math.max(1, r.scrollHeight - r.clientHeight);
});

const fields = ["sTitle", "sType", "sMood", "sBody"];
const count = () => $("count").textContent = $("sBody").value.trim().split(/\s+/).filter(Boolean).length + " words";
const draft = load("draft", null);
if (draft) fields.forEach((f, i) => $(f).value = draft[i]);
count();
fields.forEach(f => $(f).oninput = () => { save("draft", fields.map(x => $(x).value)); count() });
$("write").onclick = () => $("studio").showModal();
$("done").onclick = () => $("studio").close();
$("copy").onclick = async () => {
  const code = JSON.stringify({title:$("sTitle").value, type:$("sType").value, mood:$("sMood").value, body:$("sBody").value}) + ",";
  $("out").value = code;
  $("out").hidden = false;
  try { await navigator.clipboard.writeText(code); $("copy").textContent = "Copied 💜" }
  catch { $("out").select() }
};

render();
burst("🪻", 14);
