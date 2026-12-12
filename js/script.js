document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("year").textContent = new Date().getFullYear();

  // ---- привітання, яке друкується само ----
  var greeting = document.getElementById("greeting");
  var text = greeting.dataset.text;
  greeting.textContent = "";
  greeting.classList.add("typing");

  var i = 0;
  var timer = setInterval(function () {
    i++;
    greeting.textContent = text.slice(0, i);
    if (i >= text.length) {
      clearInterval(timer);
      greeting.classList.remove("typing");
    }
  }, 55);


  /* пошук */
  var searchInput = document.getElementById("search-input");
  var status = document.getElementById("search-status");
  var noResults = document.getElementById("no-results");
  var items = document.querySelectorAll("[data-search]");
  var sections = document.querySelectorAll("main > section");
  var table = document.querySelector("table");

  document.getElementById("search-form").addEventListener("submit", function (e) {
    e.preventDefault();
  });

  searchInput.addEventListener("input", function () {
    var query = searchInput.value.trim().toLowerCase();
    var found = 0;

    var safe = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    var regex = new RegExp("(" + safe + ")", "gi");

    items.forEach(function (item) {
      if (!item.dataset.orig) item.dataset.orig = item.innerHTML;

      var ok = query === "" || item.textContent.toLowerCase().includes(query);
      item.classList.toggle("nomatch", !ok);

      if (ok && query !== "") {
        item.innerHTML = item.dataset.orig.replace(/(<[^>]+>)|([^<]+)/g, function (_, tag, text) {
          return tag ? tag : text.replace(regex, "<mark>$1</mark>");
        });
        found++;
      } else {
        item.innerHTML = item.dataset.orig;
        if (ok) found++;
      }
    });

    if (table) {
      table.classList.toggle("nomatch", table.querySelectorAll("tbody tr:not(.nomatch)").length === 0);
    }

    sections.forEach(function (sec) {
      if (!sec.querySelector("[data-search]")) return;
      sec.classList.toggle("nomatch", sec.querySelectorAll("[data-search]:not(.nomatch)").length === 0);
    });

    status.hidden = query === "";
    noResults.hidden = query === "" || found > 0;
    if (query !== "") {
      status.textContent = found > 0 ? "Знайдено: " + found : "Збігів немає";
    }
  });

  // ---- діаграма ----
  var months = ["Січ", "Лют", "Бер", "Кві", "Тра", "Чер", "Лип", "Сер", "Вер", "Жов", "Лис", "Гру"];
  var monthsFull = ["січень", "лютий", "березень", "квітень", "травень", "червень", "липень", "серпень", "вересень", "жовтень", "листопад", "грудень"];

  // дані для діграм
  var data = {
    bike: [40, 116, 202, 210, 340, 300, 293, 177, 260, 150, 60, 38],
    ball: [6, 7, 8, 9, 10, 11, 9, 10, 12, 11, 9, 8],
    hike: [1, 5, 6, 16, 30, 23, 47, 42, 39, 20, 11, 6]
  };

  var chart = document.getElementById("chart");
  var select = document.getElementById("metric");
  var bars = [];

  months.forEach(function (m) {
    var col = document.createElement("div");
    col.className = "bar-col";
    col.innerHTML = '<span class="bar-value"></span><div class="bar"></div><span class="bar-label">' + m + "</span>";
    chart.appendChild(col);
    bars.push(col);
  });

  function drawChart() {
    var values = data[select.value];
    var max = Math.max.apply(null, values);
    var min = Math.min.apply(null, values);
    var sum = values.reduce(function (a, b) { return a + b; }, 0);

    bars.forEach(function (col, k) {
      col.querySelector(".bar").style.height = (values[k] / max) * 85 + "%";
      col.querySelector(".bar-value").textContent = values[k];
      col.title = monthsFull[k] + ": " + values[k];
      col.classList.toggle("best", values[k] === max);
    });

    document.getElementById("stat-sum").textContent = sum;
    document.getElementById("stat-avg").textContent = (sum / values.length).toFixed(1);
    document.getElementById("stat-max").textContent = monthsFull[values.indexOf(max)] + " (" + max + ")";
    document.getElementById("stat-min").textContent = monthsFull[values.indexOf(min)] + " (" + min + ")";
  }

  select.addEventListener("change", drawChart);
  drawChart();

  // ---- форма: при наведенні міняється фон і рамка ----
  var fields = document.querySelectorAll("#contact-form input, #contact-form textarea");
  fields.forEach(function (f) {
    f.addEventListener("mouseenter", function () { f.classList.add("hover"); });
    f.addEventListener("mouseleave", function () { f.classList.remove("hover"); });
  });

  var form = document.getElementById("contact-form");
  var formStatus = document.getElementById("form-status");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.elements["name"];
    var email = form.elements["email"];
    var message = form.elements["message"];

    [name, email, message].forEach(function (f) { f.classList.remove("invalid"); });
    formStatus.className = "form-status";

    var error = "";
    if (name.value.trim() === "") {
      name.classList.add("invalid");
      error = "Вкажіть ім'я.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      email.classList.add("invalid");
      error = "Пошта має бути у форматі name@example.com.";
    } else if (message.value.trim() === "") {
      message.classList.add("invalid");
      error = "Напишіть текст повідомлення.";
    }

    if (error) {
      formStatus.textContent = error;
      formStatus.classList.add("error");
      return;
    }
    formStatus.textContent = "Дякую, " + name.value.trim() + "! Повідомлення прийнято.";
    formStatus.classList.add("ok");
    form.reset();
  });

  // ---- темна тема ----
  var toggle = document.getElementById("theme-toggle");
  var root = document.documentElement;

  function showTheme() {
    var dark = root.getAttribute("data-theme") === "dark";
    toggle.textContent = dark ? "Світла тема" : "Темна тема";
    toggle.setAttribute("aria-pressed", dark);
  }

  toggle.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    showTheme();
  });
  showTheme();
});
