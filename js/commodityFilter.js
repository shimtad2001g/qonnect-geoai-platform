(function () {
  const CATEGORY_LABELS = {
    field_crops: "Field Crops",
    vegetables: "Vegetables",
    fruits: "Fruits"
  };

  async function initQonnectCommodityFilter(containerId = "commodity-filter-panel", onChange) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const res = await fetch("./data/commoditiesTaxonomy.json");
    const taxonomy = await res.json();

    const selected = new Set();
    Object.values(taxonomy).forEach((c) => {
      Object.values(c.categories).forEach((items) => {
        items.forEach((item) => {
          if (item.checked) selected.add(item.id);
        });
      });
    });

    function emitChange() {
      const detail = { selectedIds: Array.from(selected), count: selected.size };
      window.dispatchEvent(new CustomEvent("qonnect:commoditiesChanged", { detail }));
      if (typeof onChange === "function") onChange(detail);
    }

    function render() {
      container.innerHTML = "";
      Object.entries(taxonomy).forEach(([code, data]) => {
        const countrySection = document.createElement("details");
        countrySection.open = true;
        countrySection.style.cssText = "margin-bottom:10px;border:1px solid rgba(255,255,255,0.15);border-radius:8px;padding:8px 10px;";

        const summary = document.createElement("summary");
        summary.textContent = `${data.country} (${code})`;
        summary.style.cssText = "cursor:pointer;font-weight:600;margin-bottom:6px;";
        countrySection.appendChild(summary);

        Object.entries(data.categories).forEach(([catKey, items]) => {
          const catHeader = document.createElement("div");
          catHeader.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin:6px 0 4px;";

          const title = document.createElement("span");
          title.textContent = `${CATEGORY_LABELS[catKey] || catKey} (${items.length})`;
          title.style.cssText = "font-size:0.85rem;font-weight:600;opacity:0.9;";

          const actions = document.createElement("span");
          actions.style.cssText = "display:flex;gap:6px;";

          const allBtn = document.createElement("button");
          allBtn.type = "button";
          allBtn.textContent = "All";
          allBtn.style.cssText = "font-size:0.75rem;padding:2px 6px;cursor:pointer;";
          allBtn.onclick = () => {
            items.forEach((i) => selected.add(i.id));
            render();
            emitChange();
          };

          const noneBtn = document.createElement("button");
          noneBtn.type = "button";
          noneBtn.textContent = "Clear";
          noneBtn.style.cssText = "font-size:0.75rem;padding:2px 6px;cursor:pointer;";
          noneBtn.onclick = () => {
            items.forEach((i) => selected.delete(i.id));
            render();
            emitChange();
          };

          actions.append(allBtn, noneBtn);
          catHeader.append(title, actions);
          countrySection.appendChild(catHeader);

          const grid = document.createElement("div");
          grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:4px 10px;margin-bottom:6px;";

          items.forEach((item) => {
            const label = document.createElement("label");
            label.style.cssText = "display:flex;align-items:center;gap:6px;font-size:0.82rem;cursor:pointer;";

            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.value = item.id;
            cb.checked = selected.has(item.id);
            cb.onchange = () => {
              if (cb.checked) selected.add(item.id);
              else selected.delete(item.id);
              emitChange();
            };

            const text = document.createElement("span");
            text.textContent = item.name;
            label.append(cb, text);
            grid.appendChild(label);
          });

          countrySection.appendChild(grid);
        });

        container.appendChild(countrySection);
      });
    }

    render();
    emitChange();
  }

  window.initQonnectCommodityFilter = initQonnectCommodityFilter;
})();
