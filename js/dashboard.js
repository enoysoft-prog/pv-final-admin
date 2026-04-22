// js/dashboard.js — Fixed: proper error handling, shows data even with empty collections

import { db } from "./firebase.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-firestore.js";

async function safeCount(colName) {
  try { return (await getDocs(collection(db, colName))).size; }
  catch (e) { console.warn("safeCount", colName, e.message); return 0; }
}

async function safeDocs(colName) {
  try { return (await getDocs(collection(db, colName))).docs.map(d => d.data()); }
  catch (e) { console.warn("safeDocs", colName, e.message); return []; }
}

export async function loadDashboard() {
  try {
    // Run all queries in parallel, each protected individually
    const [prompts, catCount, subCount, toolCount] = await Promise.all([
      safeDocs("prompts"),
      safeCount("categories"),
      safeCount("subcategories"),
      safeCount("tools")
    ]);

    const free    = prompts.filter(p => !p.isPremium).length;
    const premium = prompts.filter(p =>  p.isPremium).length;
    const hot     = prompts.filter(p =>  p.isHot).length;

    set("ds-total",   prompts.length);
    set("ds-free",    free);
    set("ds-premium", premium);
    set("ds-hot",     hot);
    set("ds-cats",    catCount);
    set("ds-subcats", subCount);
    set("ds-tools",   toolCount);

    renderBreakdown(prompts);
    renderRecent([...prompts]
      .sort((a,b) => (b.dateAdded||"").localeCompare(a.dateAdded||""))
      .slice(0,6));

  } catch (e) {
    console.error("Dashboard error:", e);
    // Show zeros — don't crash
    ["ds-total","ds-free","ds-premium","ds-hot","ds-cats","ds-subcats","ds-tools"]
      .forEach(id => set(id, "0"));
    const bd = document.getElementById("ds-breakdown");
    if (bd) bd.innerHTML = `<p class="text-xs text-red-400 p-2">Check Firestore rules: ${e.message}</p>`;
  }
}

function set(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function renderBreakdown(prompts) {
  const el = document.getElementById("ds-breakdown");
  if (!el) return;
  if (!prompts.length) {
    el.innerHTML = `<p class="text-sm text-gray-400 text-center py-4">No prompts yet</p>`;
    return;
  }
  const map = {};
  prompts.forEach(p => {
    const k = p.categoryName || p.category || "other";
    map[k] = (map[k] || 0) + 1;
  });
  const total  = Object.values(map).reduce((a,b) => a+b, 0) || 1;
  const colors = ["#6366f1","#ef4444","#10b981","#f59e0b","#3b82f6","#8b5cf6","#ec4899","#14b8a6"];
  el.innerHTML = Object.entries(map)
    .sort(([,a],[,b]) => b-a)
    .map(([cat,cnt],i) => {
      const pct = Math.round((cnt/total)*100);
      return `<div class="flex items-center gap-3">
        <span class="text-xs text-gray-500 w-20 shrink-0 capitalize truncate">${cat}</span>
        <div class="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
          <div style="width:${pct}%;background:${colors[i%colors.length]}"
               class="h-full rounded-full transition-all duration-700"></div>
        </div>
        <span class="text-xs font-semibold text-gray-700 w-6 text-right">${cnt}</span>
      </div>`;
    }).join("");
}

function renderRecent(prompts) {
  const el = document.getElementById("ds-recent");
  if (!el) return;
  if (!prompts.length) {
    el.innerHTML = `<p class="text-sm text-gray-400 text-center py-6">No prompts yet</p>`;
    return;
  }
  el.innerHTML = prompts.map(p => `
    <div class="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0">
      <img src="${p.imageUrl || "https://placehold.co/40x40/e8e8e8/999?text=?"}"
           class="w-10 h-10 rounded-xl object-cover bg-gray-100 shrink-0" loading="lazy"
           onerror="this.src='https://placehold.co/40x40/e8e8e8/999?text=!'"/>
      <div class="flex-1 min-w-0">
        <p class="text-sm font-medium text-gray-900 truncate">${p.title || "—"}</p>
        <p class="text-xs text-gray-400">${p.tool||""} · ${p.categoryName||p.category||""}</p>
      </div>
      ${p.isPremium
        ? `<span class="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium shrink-0">Premium</span>`
        : `<span class="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium shrink-0">Free</span>`}
    </div>`).join("");
}
