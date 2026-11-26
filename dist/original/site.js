
"use strict";

const menu = document.getElementById("mobile-menu");
const menuToggle = document.querySelector(".menu-toggle");

function setMenu(open) {
  menu.hidden = !open;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
}

menuToggle.addEventListener("click", () => setMenu(menu.hidden));
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !menu.hidden) {
    setMenu(false);
    menuToggle.focus();
  }
});

document.querySelectorAll("[data-open]").forEach((control) => {
  control.addEventListener("click", () => document.getElementById(control.dataset.open)?.showModal());
});
document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.querySelector(".dialog-close")?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      dialog.close();
    }
  });
});

const services = {
  lease: [
    "借り上げのご相談",
    "お持ちの物件の借り上げについてご相談ください。物件の状況を伺い、共通相談窓口よりご案内します。",
    ["物件の所在地・戸数・入居状況", "借り上げの可否と条件", "相談から開始までの進め方"],
    "借り上げについて相談する →"
  ],
  management: [
    "賃貸管理のご相談",
    "管理の委託・管理会社の変更をご相談ください。現在の管理で気になる点や、任せたいことをお聞かせください。",
    ["現在の管理内容とお困りごと", "依頼したい管理業務・費用", "管理会社の変更・引き継ぎ"],
    "賃貸管理について相談する →"
  ],
  recruitment: [
    "入居者募集のご相談",
    "空室のお部屋の入居者募集をご相談ください。募集状況や物件の特徴を確認し、共通相談窓口よりご案内します。",
    ["現在の空室数・空室期間", "家賃や初期費用などの募集条件", "写真や掲載内容・募集方法の見直し"],
    "入居者募集について相談する →"
  ]
};
const serviceDialog = document.getElementById("service-dialog");
document.querySelectorAll("[data-service]").forEach((control) => {
  control.addEventListener("click", () => {
    const service = control.dataset.service;
    const [title, intro, details, linkText] = services[service];
    document.getElementById("service-title").textContent = title;
    document.getElementById("service-intro").textContent = intro;
    document.getElementById("service-list").replaceChildren(...details.map((detail) => {
      const item = document.createElement("li");
      item.textContent = detail;
      return item;
    }));
    const link = document.getElementById("service-contact");
    const destination = new URL(link.href);
    destination.searchParams.set("service", service);
    link.href = destination.href;
    link.textContent = linkText;
    serviceDialog.showModal();
  });
});

const filters = [...document.querySelectorAll(".news-filter [data-filter]")];
const newsRows = [...document.querySelectorAll(".news-list [data-category]")];
filters.forEach((control) => {
  control.addEventListener("click", () => {
    for (const filter of filters) {
      const active = filter === control;
      filter.classList.toggle("active", active);
      filter.setAttribute("aria-pressed", String(active));
    }
    let count = 0;
    for (const row of newsRows) {
      row.hidden = control.dataset.filter !== "全て" && control.dataset.filter !== row.dataset.category;
      if (!row.hidden) count++;
    }
    document.querySelector(".news-count").textContent = count + "件のお知らせ";
  });
});

const photoTabs = [...document.querySelectorAll(".photo-tabs [data-photo]")];
if (photoTabs.length) {
  const panel = document.getElementById(photoTabs[0].getAttribute("aria-controls"));
  const zoomButtons = [...panel.querySelectorAll(".photo-zoom")];
  const images = zoomButtons.map((button) => button.querySelector("img"));
  const room = images.map((image) => ({src: image.getAttribute("src"), srcset: image.getAttribute("srcset"), alt: image.alt}));
  const dialog = document.getElementById("photo-dialog");

  function showPair(tab) {
    const kitchen = tab.dataset.photo === "1";
    const files = kitchen ? [tab.dataset.before, tab.dataset.after] : room.map((photo) => photo.src);
    const states = ["施工前", "施工後"];
    const label = kitchen ? "キッチン" : "居室";
    photoTabs.forEach((choice) => {
      choice.tabIndex = choice === tab ? 0 : -1;
      choice.setAttribute("aria-selected", String(choice === tab));
    });
    panel.setAttribute("aria-labelledby", tab.id);
    images.forEach((image, index) => {
      if (kitchen) image.removeAttribute("srcset");
      else image.srcset = room[index].srcset;
      image.src = files[index];
      image.alt = kitchen ? "大分市の実例：" + states[index] + "の" + label : room[index].alt;
      zoomButtons[index].setAttribute("aria-label", states[index] + "の" + label + "写真を拡大");
    });
  }

  photoTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => showPair(tab));
    tab.addEventListener("keydown", (event) => {
      const targets = { ArrowRight: (index + 1) % photoTabs.length, ArrowLeft: (index + photoTabs.length - 1) % photoTabs.length, Home: 0, End: photoTabs.length - 1 };
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      const next = photoTabs[targets[event.key]];
      showPair(next);
      next.focus();
    });
  });
  zoomButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      const result = dialog.querySelector("img");
      result.src = images[index].currentSrc || images[index].src;
      result.alt = images[index].alt;
      dialog.querySelector("p").textContent = images[index].alt;
      dialog.showModal();
    });
  });
}

const inquiry = document.getElementById("inquiry-form");
if (inquiry) {
  const offices = {
    "aic-kanaike": ["アパマンショップ大分金池店", "株式会社AIC", "〒870-0021 大分県大分市府内町１丁目５−３１ 玉田ビル １階", "097-513-5031"],
    "aic-furugo": ["アパマンショップ古国府店", "株式会社AIC", "〒870-0844 大分県大分市古国府５丁目１−３９", "097-513-5031"],
    "aic-beppu": ["アパマンショップ別府店", "株式会社AIC", "〒874-0924 大分県別府市餅ケ浜町７−１９ ＮＣＬビル 1Ｆ", "097-513-5031"],
    "wako-omichi": ["アパマンショップ大分大道店", "プロパティワコー株式会社", "〒870-0820 大分県大分市西大道２丁目３−５", "097-543-2525"],
    "wako-shimogori": ["アパマンショップ大分下郡店", "プロパティワコー株式会社", "〒870-0955 大分県大分市下郡南５丁目２−１５", "097-585-5555"],
    "chushin-nakatsu": ["中信不動産有限会社", "", "〒871-0024 大分県中津市中央町１丁目１−４０", "0979-24-0555"],
    "apaman-kanaike": ["APAMAN株式会社", "", "〒870-0026 大分県大分市金池町１丁目１−１７", "097-537-2001"]
  };
  const area = document.getElementById("property-area");
  const cards = [...inquiry.querySelectorAll("[data-office-city]")];
  const toggle = document.getElementById("show-all-offices");
  const detail = document.getElementById("selected-office");
  const phone = document.getElementById("owner-phone");
  const phoneBadge = document.getElementById("phone-badge");
  const input = document.getElementById("inquiry-input");
  const confirm = document.getElementById("inquiry-confirm");
  const steps = [...document.querySelectorAll(".inquiry-steps li")];
  let showAll = false;
  const params = new URLSearchParams(location.search);

  function renderOffice() {
    const entry = offices[inquiry.elements.preferredOffice.value];
    detail.hidden = !entry;
    if (!entry) return;
    const [name, company, address, number] = entry;
    document.getElementById("selected-office-name").textContent = name;
    const companyLine = document.getElementById("selected-office-company");
    companyLine.hidden = !company;
    companyLine.textContent = company;
    document.getElementById("selected-office-address").textContent = address;
    const officePhone = document.getElementById("selected-office-phone");
    officePhone.href = "tel:" + number;
    officePhone.querySelector("strong").textContent = number;
  }

  function filterOffices() {
    let visible = 0;
    for (const card of cards) {
      const choice = card.querySelector("input");
      card.hidden = !area.value || (!showAll && card.dataset.officeCity !== area.value);
      choice.disabled = card.hidden;
      if (card.hidden) choice.checked = false;
      else visible++;
    }
    const status = document.getElementById("office-count");
    status.textContent = !area.value ? "市町村を選択すると、店舗が表示されます。" :
      visible ? visible + "件の店舗が見つかりました。" : "表示できる店舗がありません。";
    toggle.hidden = !area.value;
    toggle.setAttribute("aria-expanded", String(showAll));
    toggle.textContent = showAll ? "選択した市町村の店舗に戻す" : "ほかの市の店舗も見る";
    renderOffice();
  }

  function updatePhone() {
    phone.required = inquiry.elements.replyMethod.value === "phone";
    phoneBadge.textContent = phone.required ? "必須" : "任意";
    phoneBadge.className = phone.required ? "field-required" : "field-optional";
  }

  function showReview(reviewing) {
    input.hidden = reviewing;
    confirm.hidden = !reviewing;
    steps.forEach((step, index) => {
      const active = index === (reviewing ? 1 : 0);
      step.classList.toggle("active", active);
      if (active) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
    const target = reviewing ? document.getElementById("confirm-heading") : input.querySelector("input:checked") || input.querySelector("input");
    target.focus();
  }

  const service = [...inquiry.querySelectorAll("[name=service]")].find((choice) => choice.value === params.get("service"));
  if (service) service.checked = true;
  if (params.get("case") === "oita-renovation") {
    const context = document.getElementById("case-context");
    context.hidden = false;
    context.textContent = "ご相談のきっかけ：大分市の管理事例（空室対策・リノベーション）";
  }
  area.addEventListener("change", () => {
    showAll = area.value === "other";
    filterOffices();
  });
  toggle.addEventListener("click", () => {
    showAll = !showAll;
    filterOffices();
  });
  inquiry.querySelectorAll("[name=preferredOffice]").forEach((choice) => choice.addEventListener("change", renderOffice));
  inquiry.querySelectorAll("[name=replyMethod]").forEach((choice) => choice.addEventListener("change", updatePhone));
  filterOffices();
  updatePhone();

  inquiry.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!inquiry.reportValidity()) return;
    const data = new FormData(inquiry);
    const service = inquiry.querySelector("[name=service]:checked").parentElement.textContent.trim();
    const office = offices[data.get("preferredOffice")]?.[0] || "相談先がわからない方はこちら";
    const rows = [
      ["ご相談内容", service],
      ["物件のある市町村", area.selectedOptions[0].text],
      ["ご希望の店舗", office],
      ["物件の住所", data.get("propertyAddress")],
      ["物件名", data.get("propertyName")],
      ["ご相談の詳細", data.get("message")],
      ["お名前", data.get("name")],
      ["法人名", data.get("company")],
      ["メールアドレス", data.get("email")],
      ["電話番号", data.get("phone")],
      ["ご希望の連絡方法", data.get("replyMethod") === "phone" ? "電話" : "メール"]
    ];
    document.getElementById("inquiry-summary").replaceChildren(...rows.filter(([, value]) => value).map(([name, value]) => {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = name;
      description.textContent = value;
      row.append(term, description);
      return row;
    }));
    showReview(true);
  });
  document.getElementById("inquiry-back").addEventListener("click", () => showReview(false));
}
