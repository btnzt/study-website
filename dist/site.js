"use strict";

const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector("#navigation");

function closeMenu() {
  navigation.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "メニューを開く");
}

menuButton.addEventListener("click", () => {
  const open = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
});
navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (link) {
    closeMenu();
    if (link.getClientRects().length === 0) menuButton.focus();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    closeMenu();
    menuButton.focus();
  }
});

const serviceDialog = document.querySelector("#service-dialog");
if (serviceDialog) {
  const dialogContent = document.querySelector("#dialog-content");
  document.querySelectorAll("[data-service]").forEach((button) => {
    button.addEventListener("click", () => {
      const template = document.getElementById("service-" + button.dataset.service);
      dialogContent.replaceChildren(template.content.cloneNode(true));
      serviceDialog.showModal();
    });
  });
}

const inquiry = document.querySelector("#inquiry");
if (inquiry) {
  const serviceChoices = Array.from(inquiry.querySelectorAll("[name=service]"));
  const area = inquiry.elements.area;
  const office = inquiry.elements.office;
  const review = document.querySelector("#review");
  const reviewHeading = review.querySelector("h2");
  const reviewList = document.querySelector("#review-list");
  const [inputStep, reviewStep] = document.querySelectorAll(".form-steps li");

  const offices = new Map([
    ["大分市", "大分エリア窓口（デモ）"],
    ["別府市", "別府エリア窓口（デモ）"],
    ["中津市", "中津エリア窓口（デモ）"],
    ["その他の市町村", "大分県内の総合窓口（デモ）"]
  ]);

  const topic = new URLSearchParams(location.search).get("service");
  const preselected = serviceChoices.find((choice) => choice.value === topic);
  if (preselected) preselected.checked = true;

  function updateOffice() {
    const previousChoice = office.value;
    const localOffice = offices.get(area.value);
    const choices = [new Option("相談窓口を選択してください", "")];
    if (localOffice) choices.push(new Option(localOffice));
    choices.push(new Option("窓口の案内を希望する"));
    office.replaceChildren(...choices);
    office.value = choices.some((choice) => choice.value === previousChoice) ? previousChoice : "";
  }

  function updatePhone() {
    const required = inquiry.elements.method.value === "電話";
    inquiry.elements.phone.required = required;
    document.querySelector("#phone-required").hidden = !required;
  }

  area.addEventListener("change", updateOffice);
  inquiry.querySelectorAll("[name=method]").forEach((choice) => {
    choice.addEventListener("change", updatePhone);
  });
  updateOffice();
  updatePhone();

  inquiry.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(inquiry);
    const selectedService = serviceChoices.find((choice) => choice.checked);
    const fields = [
      ["ご相談内容", selectedService.closest("label").textContent.trim()],
      ["物件のある市町村", data.get("area")],
      ["ご希望の相談窓口", data.get("office")],
      ["物件の住所", data.get("address")],
      ["物件名", data.get("property")],
      ["ご相談の詳細", data.get("message")],
      ["お名前", data.get("name")],
      ["法人名", data.get("company")],
      ["メールアドレス", data.get("email")],
      ["電話番号", data.get("phone")],
      ["ご希望の連絡方法", data.get("method")]
    ];
    const rows = fields.filter(([, value]) => value).map(([label, value]) => {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      row.append(term, description);
      return row;
    });
    reviewList.replaceChildren(...rows);
    inquiry.hidden = true;
    review.hidden = false;
    inputStep.removeAttribute("aria-current");
    reviewStep.setAttribute("aria-current", "step");
    reviewHeading.focus();
  });

  document.querySelector("#edit").addEventListener("click", () => {
    review.hidden = true;
    inquiry.hidden = false;
    reviewStep.removeAttribute("aria-current");
    inputStep.setAttribute("aria-current", "step");
    (serviceChoices.find((choice) => choice.checked) || serviceChoices[0]).focus();
  });
}

const newsFilters = document.querySelectorAll("[data-news-filter]");
if (newsFilters.length) {
  const entries = Array.from(document.querySelectorAll("[data-news-kind]"));
  const count = document.querySelector("#news-count");
  newsFilters.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.newsFilter;
      newsFilters.forEach((choice) => choice.setAttribute("aria-pressed", String(choice === button)));
      const visible = entries.filter((entry) => {
        entry.hidden = filter !== "all" && filter !== entry.dataset.newsKind;
        return !entry.hidden;
      });
      count.textContent = visible.length + "件のお知らせ";
    });
  });
}

const photoDialog = document.querySelector("#photo-dialog");
if (photoDialog) {
  const controls = document.querySelectorAll("[data-picture]");
  controls.forEach((button) => {
    button.addEventListener("click", () => {
      controls.forEach((choice) => {
        const active = choice === button;
        choice.setAttribute("aria-pressed", String(active));
        document.getElementById("picture-" + choice.dataset.picture).hidden = !active;
      });
    });
  });

  const enlargedPhoto = photoDialog.querySelector("img");
  document.querySelectorAll("[data-enlarge]").forEach((button) => {
    button.addEventListener("click", () => {
      const photo = button.querySelector("img");
      enlargedPhoto.src = photo.currentSrc || photo.src;
      enlargedPhoto.alt = photo.alt;
      photoDialog.showModal();
    });
  });
}
