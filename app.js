const leftEl = document.getElementById("left");
const rightEl = document.getElementById("right");
const summaryEl = document.getElementById("summary");
const diffListEl = document.getElementById("diffList");

function flatten(obj, base = "") {
  const out = {};

  Object.entries(obj).forEach(([key, val]) => {
    const path = base ? `${base}.${key}` : key;
    if (val && typeof val === "object" && !Array.isArray(val)) {
      Object.assign(out, flatten(val, path));
    } else {
      out[path] = Array.isArray(val) ? JSON.stringify(val) : String(val);
    }
  });

  return out;
}

function compare() {
  let left;
  let right;

  try {
    left = JSON.parse(leftEl.value);
  } catch {
    summaryEl.textContent = "Left schema is invalid JSON.";
    diffListEl.innerHTML = "";
    return;
  }

  try {
    right = JSON.parse(rightEl.value);
  } catch {
    summaryEl.textContent = "Right schema is invalid JSON.";
    diffListEl.innerHTML = "";
    return;
  }

  const a = flatten(left);
  const b = flatten(right);

  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  const added = [];
  const removed = [];
  const changed = [];

  keys.forEach((k) => {
    if (!(k in a)) added.push(k);
    else if (!(k in b)) removed.push(k);
    else if (a[k] !== b[k]) changed.push(k);
  });

  summaryEl.textContent = `Added: ${added.length} | Removed: ${removed.length} | Changed: ${changed.length}`;

  diffListEl.innerHTML = "";
  added.forEach((k) => {
    const li = document.createElement("li");
    li.className = "added";
    li.textContent = `+ ${k}: ${b[k]}`;
    diffListEl.append(li);
  });
  removed.forEach((k) => {
    const li = document.createElement("li");
    li.className = "removed";
    li.textContent = `- ${k}: ${a[k]}`;
    diffListEl.append(li);
  });
  changed.forEach((k) => {
    const li = document.createElement("li");
    li.className = "changed";
    li.textContent = `~ ${k}: ${a[k]} -> ${b[k]}`;
    diffListEl.append(li);
  });

  if (!added.length && !removed.length && !changed.length) {
    const li = document.createElement("li");
    li.textContent = "No differences detected.";
    diffListEl.append(li);
  }
}

document.getElementById("compare").addEventListener("click", compare);
document.getElementById("swap").addEventListener("click", () => {
  const temp = leftEl.value;
  leftEl.value = rightEl.value;
  rightEl.value = temp;
  compare();
});

compare();
