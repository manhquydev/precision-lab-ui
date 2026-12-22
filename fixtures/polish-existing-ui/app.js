// Same synthetic records, interactions and labels in both variants; no storage or network.
const before = new URLSearchParams(location.search).get("view") === "before";
document.body.classList.toggle("before", before);
const get = selector => document.querySelector(selector);
get(before ? "header a:first-child" : "header a:last-child").setAttribute("aria-current", "page");

const names = [
  "Xưởng thiết kế", "Nhóm sản phẩm", "Kiểm thử tích hợp", "Nội dung",
  "Công cụ nội bộ", "Phòng nghiên cứu trải nghiệm khách hàng quốc tế", "Tài liệu", "Không gian thử nghiệm"
];
const entries = names.map((name, i) => ({ name, running: i === 0, pinned: false }));
const filters = [...document.querySelectorAll("[data-filter]")];
const rows = get("ul");
const search = get("input");
let view = "all";

function show(title, info) {
  get("#title").textContent = title;
  get("#info").textContent = info;
  get("dialog").showModal();
}

function filter() {
  const matches = item => view === "all" || item[view];
  const query = search.value.trim().toLocaleLowerCase("vi");
  entries.forEach(item => {
    item.row.hidden = !matches(item) || !item.name.toLocaleLowerCase("vi").includes(query);
  });
  for (const button of filters) {
    const key = button.dataset.filter;
    button.setAttribute("aria-pressed", view === key);
    button.querySelector("span").textContent = entries.filter(item => key === "all" || item[key]).length;
  }
  get("h1").textContent = { all: "Tất cả bản sao", running: "Đang chạy", pinned: "Đã ghim" }[view];
  get("#empty").hidden = entries.some(item => !item.row.hidden);
  get("#empty").textContent = query ? "Không tìm thấy bản sao phù hợp." : "Chưa có bản sao được ghim.";
}

for (const item of entries) {
  const { name, running } = item;
  const row = item.row = get("template").content.firstElementChild.cloneNode(true);
  const detail = row.querySelector(".detail");
  const open = row.querySelector(".open");
  const pin = row.querySelector(".pin");
  const state = running ? "Đang chạy" : "Sẵn sàng";
  row.classList.toggle("running", running);
  row.querySelector(".avatar").textContent = name.split(" ").slice(0, 2).map(word => word[0]).join("").toLocaleUpperCase("vi");
  row.querySelector("b").textContent = name;
  row.querySelector(".state").textContent = state;
  detail.setAttribute("aria-label", "Chi tiết: " + name);
  detail.title = "Chi tiết: " + name;
  detail.onclick = () => show(name, "Tài khoản Antigravity · " + state + " · Shield · Browser · Isolate: Host");
  open.setAttribute("aria-label", "Mở " + name + " (mô phỏng)");
  open.onclick = () => show("Mở " + name, "Trạng thái mẫu: " + state + ".");
  pin.setAttribute("aria-label", "Ghim " + name);
  pin.setAttribute("aria-pressed", "false");
  pin.onclick = () => {
    item.pinned = !item.pinned;
    pin.setAttribute("aria-pressed", item.pinned);
    filter();
    if (row.hidden) (get("li:not([hidden]) .pin") || get('[data-filter="pinned"]')).focus();
  };
  rows.append(row);
}
get("#create").onclick = () => show("Tạo bản sao mới", "Ví dụ thao tác chính trong thanh công cụ.");
for (const button of filters) {
  button.onclick = () => { view = button.dataset.filter; filter(); };
}
search.oninput = filter;
filter();
