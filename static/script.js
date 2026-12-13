const chat = document.getElementById("chat");
const scroller = document.getElementById("scroll");
const welcome = document.getElementById("welcome");
const form = document.getElementById("trip-form");
const input = document.getElementById("message");
const sendBtn = document.getElementById("send");
const resultTpl = document.getElementById("result-tpl");

let threadId = localStorage.getItem("thread_id");

const STEPS = ["Searching flights", "Finding hotels", "Building itinerary", "Writing your plan"];

function escapeHtml(text) {
  const d = document.createElement("div");
  d.textContent = text;
  return d.innerHTML;
}

function scrollDown() {
  scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
}

function addMessage(role, html) {
  welcome.hidden = true;
  const row = document.createElement("div");
  row.className = `msg ${role}`;
  row.innerHTML = role === "user"
    ? `<div class="bubble">${html}</div>`
    : `<div class="avatar" aria-hidden="true">✈</div><div class="bubble">${html}</div>`;
  chat.appendChild(row);
  scrollDown();
  return row.querySelector(".bubble");
}

function loadingHtml() {
  return `<div class="steps">${STEPS.map(s => `<span>${s}</span>`).join("")}</div>`;
}

// Raw agent outputs (flights / hotels / itinerary) as tabs under each answer.
function addDetails(bubble, data) {
  const node = resultTpl.content.cloneNode(true);
  const tabs = node.querySelectorAll("[role=tab]");
  const body = node.querySelector(".tab-body");
  const show = key => {
    tabs.forEach(t => t.setAttribute("aria-selected", t.dataset.tab === key));
    body.textContent = data[key] || "Nothing returned.";
  };
  tabs.forEach(t => t.addEventListener("click", () => show(t.dataset.tab)));
  show("flight_results");
  bubble.appendChild(node);
}

function autosize() {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 180) + "px";
}

input.addEventListener("input", autosize);
input.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    form.requestSubmit();
  }
});

document.querySelectorAll(".idea").forEach(btn =>
  btn.addEventListener("click", () => {
    input.value = btn.dataset.prompt;
    autosize();
    input.focus();
  })
);

document.getElementById("new-trip").addEventListener("click", () => {
  threadId = null;
  localStorage.removeItem("thread_id");
  chat.innerHTML = "";
  welcome.hidden = false;
  input.focus();
});

form.addEventListener("submit", async e => {
  e.preventDefault();
  const message = input.value.trim();
  if (!message || sendBtn.disabled) return;

  addMessage("user", escapeHtml(message));
  input.value = "";
  autosize();
  sendBtn.disabled = true;
  const bubble = addMessage("bot loading", loadingHtml());
  const row = bubble.parentElement;

  try {
    const res = await fetch("/api/travel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, thread_id: threadId }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || `Request failed (${res.status})`);

    threadId = data.thread_id;
    localStorage.setItem("thread_id", threadId);

    row.className = "msg bot";
    bubble.innerHTML = `<div class="answer">${DOMPurify.sanitize(marked.parse(data.answer))}</div>`;
    addDetails(bubble, data);
  } catch (err) {
    row.className = "msg bot error";
    bubble.textContent = `Something went wrong: ${err.message}`;
  } finally {
    sendBtn.disabled = false;
    scrollDown();
    input.focus();
  }
});
