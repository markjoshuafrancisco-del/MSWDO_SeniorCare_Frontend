(() => {
  const storage = {
    read(key, fallback) {
      try {
        const value = localStorage.getItem(key);
        const parsed = value ? JSON.parse(value) : fallback;
        if (Array.isArray(fallback) && !Array.isArray(parsed)) {
          showNotice("Saved data has an unexpected format and could not be loaded.");
          return fallback;
        }
        return parsed;
      } catch (error) {
        console.error("Could not read saved prototype data.", error);
        showNotice("Saved data could not be read from this browser.");
        return fallback;
      }
    },
    write(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (error) {
        console.error("Could not save prototype data.", error);
        return false;
      }
    }
  };

  let noticeTimer;
  const showNotice = (message) => {
    let notice = document.querySelector(".app-notice");
    if (!notice) {
      notice = document.createElement("div");
      notice.className = "app-notice";
      notice.setAttribute("role", "status");
      document.body.append(notice);
    }
    notice.textContent = message;
    notice.hidden = false;
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => { notice.hidden = true; }, 4000);
  };

  const openDialog = (dialog) => {
    if (!dialog) return;
    dialog._previousFocus = document.activeElement;
    dialog.hidden = false;
    document.body.classList.add("dialog-open");
    dialog.querySelector("[data-dialog-close], input, button")?.focus();
  };

  const closeDialog = (dialog) => {
    if (!dialog) return;
    dialog.hidden = true;
    document.body.classList.remove("dialog-open");
    if (dialog._previousFocus instanceof HTMLElement) dialog._previousFocus.focus();
  };

  const makeDialog = (id, title, description, body) => {
    let dialog = document.getElementById(id);
    if (dialog) return dialog;
    dialog = document.createElement("div");
    dialog.className = "modal-backdrop";
    dialog.id = id;
    dialog.hidden = true;
    dialog.innerHTML = `
      <section class="app-modal" role="dialog" aria-modal="true" aria-labelledby="${id}-title">
        <header class="modal-head">
          <div><h2 id="${id}-title">${title}</h2><p>${description}</p></div>
          <button class="modal-close" type="button" data-dialog-close aria-label="Close dialog">×</button>
        </header>
        ${body}
      </section>`;
    document.body.append(dialog);
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog || event.target.closest("[data-dialog-close]")) closeDialog(dialog);
    });
    document.addEventListener("keydown", (event) => {
      if (dialog.hidden) return;
      if (event.key === "Escape") {
        closeDialog(dialog);
        return;
      }
      if (event.key === "Tab") {
        const focusable = [...dialog.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex='-1'])")]
          .filter((element) => !element.hidden && element.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    return dialog;
  };

  const downloadCsv = (filename, rows) => {
    const csv = rows.map((row) => [...row.cells].map((cell) => `"${cell.textContent.trim().replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const skipLink = document.createElement("a");
  skipLink.className = "skip-link";
  skipLink.href = "#main-content";
  skipLink.textContent = "Skip to main content";
  document.body.prepend(skipLink);

  const main = document.querySelector(".main") || document.querySelector("main");
  if (main) {
    if (!main.id) main.id = "main-content";
    main.setAttribute("tabindex", "-1");
  }

  document.querySelectorAll(".seal").forEach((seal) => {
    seal.setAttribute("role", "img");
    seal.setAttribute("aria-label", "Official seal of the Municipality of Camaligan");
  });

  document.querySelectorAll("input[type='search'], input.search").forEach((input) => {
    if (!input.getAttribute("aria-label")) {
      input.setAttribute("aria-label", input.placeholder || "Search");
    }
  });

  document.querySelectorAll("select").forEach((select) => {
    if (!select.getAttribute("aria-label") && !select.getAttribute("aria-labelledby")) {
      const label = select.closest("label");
      if (!label) select.setAttribute("aria-label", "Filter options");
    }
  });

  const searchInput = document.querySelector(".topbar .search");
  const barangayFilter = document.querySelector(".topbar .select");
  if (searchInput || barangayFilter) {
    const applyPageFilters = () => {
      const search = (searchInput?.value || "").trim().toLowerCase();
      const barangay = barangayFilter?.value || "All Barangays";
      const rows = document.querySelectorAll(".tbl tbody tr");
      let visibleCount = 0;
      rows.forEach((row) => {
        const text = row.textContent.toLowerCase();
        const matchesSearch = !search || text.includes(search);
        const matchesBarangay = barangay === "All Barangays" || text.includes(barangay.toLowerCase());
        const visible = matchesSearch && matchesBarangay;
        row.hidden = !visible;
        if (visible) visibleCount += 1;
      });
      let status = document.querySelector(".filter-status");
      if (!status) {
        status = document.createElement("p");
        status.className = "filter-status";
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        document.querySelector(".content")?.prepend(status);
      }
      if (search || barangay !== "All Barangays") {
        status.textContent = `${visibleCount} matching result${visibleCount === 1 ? "" : "s"} found.`;
      } else {
        status.textContent = "";
      }
    };
    searchInput?.addEventListener("input", applyPageFilters);
    barangayFilter?.addEventListener("change", applyPageFilters);
  }

  const loginForm = document.querySelector(".login-left form");
  if (loginForm) {
    loginForm.querySelectorAll("input").forEach((input) => input.required = true);
    let loginStatus = loginForm.querySelector(".login-status");
    if (!loginStatus) {
      loginStatus = document.createElement("p");
      loginStatus.className = "login-status";
      loginStatus.setAttribute("role", "alert");
      loginStatus.setAttribute("aria-live", "assertive");
      loginForm.append(loginStatus);
    }
    loginForm.addEventListener("submit", (event) => {
      const requiredInputs = [...loginForm.querySelectorAll("input[required]")];
      const missing = requiredInputs.filter((input) => !input.value.trim());
      if (missing.length) {
        event.preventDefault();
        requiredInputs.forEach((input) => {
          input.setAttribute("aria-invalid", String(!input.value.trim()));
        });
        const names = missing.map((input) => {
          const label = document.querySelector(`label[for="${input.id}"]`);
          return label?.textContent.trim() || input.name;
        }).join(" and ");
        loginStatus.textContent = `Please enter ${names}.`;
        missing[0].focus();
        return;
      }
      requiredInputs.forEach((input) => input.removeAttribute("aria-invalid"));
      loginStatus.textContent = "";
      event.preventDefault();
      window.location.assign(loginForm.action);
    });
  }

  const surveyQuestions = [
    "I think that I would like to use this system frequently.",
    "I found the system unnecessarily complex.",
    "I thought the system was easy to use.",
    "I think that I would need the support of a technical person to use this system.",
    "I found the various functions in this system were well integrated.",
    "I thought there was too much inconsistency in this system.",
    "I would imagine that most people would learn to use this system very quickly.",
    "I found the system very cumbersome to use.",
    "I felt very confident using the system.",
    "I needed to learn a lot of things before I could get going with this system."
  ];

  const surveyDialog = makeDialog(
    "sus-dialog",
    "System Usability Scale (SUS) Evaluation",
    "Rate each statement from 1 (Strongly disagree) to 5 (Strongly agree).",
    `<form class="sus-form">
      <div class="sus-scale"><span>Strongly disagree</span><span>Strongly agree</span></div>
      <div class="sus-questions"></div>
      <p class="form-message" aria-live="polite"></p>
      <footer class="modal-actions"><button class="btn" type="button" data-dialog-close>Cancel</button><button class="btn btn-primary" type="submit">Submit evaluation</button></footer>
    </form>`
  );
  surveyDialog.querySelector(".sus-questions").innerHTML = surveyQuestions.map((question, index) => `
    <fieldset class="sus-question">
      <legend>${index + 1}. ${question}</legend>
      <div class="sus-options">
        ${[1, 2, 3, 4, 5].map((score) => `
          <label><input type="radio" name="q${index + 1}" value="${score}" required><span>${score}</span></label>
        `).join("")}
      </div>
    </fieldset>`).join("");
  surveyDialog.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    const answers = Object.fromEntries(new FormData(event.currentTarget).entries());
    const score = Object.entries(answers).reduce((total, [key, value]) => {
      const questionNumber = Number(key.slice(1));
      const rating = Number(value);
      return total + (questionNumber % 2 === 1 ? rating - 1 : 5 - rating);
    }, 0) * 2.5;
    const responses = storage.read("mswdo-sus-responses", []);
    responses.push({ answers, score, submittedAt: new Date().toISOString() });
    const message = surveyDialog.querySelector(".form-message");
    if (!storage.write("mswdo-sus-responses", responses)) {
      message.textContent = "Could not save your evaluation in this browser. Please try again.";
      return;
    }
    closeDialog(surveyDialog);
    showNotice(`Thank you. Your SUS evaluation (score: ${score}) has been saved in this browser.`);
    event.currentTarget.reset();
  });

  document.querySelectorAll(".user").forEach((user) => {
    const isViewOnly = document.querySelector(".pill-view") !== null;
    user.classList.add("account-trigger");
    user.setAttribute("role", "button");
    user.setAttribute("tabindex", "0");
    user.setAttribute("aria-haspopup", "true");
    user.setAttribute("aria-expanded", "false");
    const menu = document.createElement("div");
    menu.className = "account-menu";
    menu.hidden = true;
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Account menu");
    menu.innerHTML = `
      <div class="account-identity"><strong>Maria Santos</strong><small>maria.santos@camaligan.gov.ph</small></div>
      <button type="button" class="account-survey"><small>System Usability Scale (SUS) Evaluation</small></button>
      <a href="${isViewOnly ? "dashboard.html" : "dashboard-view-only.html"}" class="account-role">
        <span><small>Switch role view</small><strong>${isViewOnly ? "MSWDO Staff" : "Mayor / Council (Executive)"}</strong></span>
        <span class="role-pill">${isViewOnly ? "Switch" : "View Only"}</span>
      </a>
      <a href="logout.html" class="account-logout">Log out</a>`;
    user.after(menu);
    const toggle = () => {
      const expanded = user.getAttribute("aria-expanded") === "true";
      user.setAttribute("aria-expanded", String(!expanded));
      menu.hidden = expanded;
    };
    user.addEventListener("click", toggle);
    user.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle();
      }
    });
    menu.querySelector(".account-survey").addEventListener("click", () => {
      menu.hidden = true;
      user.setAttribute("aria-expanded", "false");
      openDialog(surveyDialog);
    });
    document.addEventListener("click", (event) => {
      if (!user.contains(event.target) && !menu.contains(event.target)) {
        menu.hidden = true;
        user.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !menu.hidden) {
        menu.hidden = true;
        user.setAttribute("aria-expanded", "false");
        user.focus();
      }
      if (event.key === "ArrowDown" && !menu.hidden) {
        event.preventDefault();
        const firstAction = menu.querySelector("button, a");
        firstAction?.focus();
      }
    });
  });

  document.querySelectorAll(".modal-backdrop [data-dialog-close]").forEach((button) => {
    button.addEventListener("click", () => closeDialog(button.closest(".modal-backdrop")));
  });

  if (document.querySelector(".senior-registry-page") || document.title.includes("Senior Citizen Registry")) {
    const registerDialog = makeDialog(
      "register-dialog",
      "Register Walk-In Senior",
      "Create a senior record and assign a prototype Senior Citizen ID.",
      `<form class="register-form">
        <div class="form-section-title"><span>1</span><strong>Personal &amp; Demographic Details</strong></div>
        <div class="form-grid">
          <label>Last Name <b>*</b><input name="lastName" required autocomplete="family-name" placeholder="e.g. Reyes"></label>
          <label>First Name <b>*</b><input name="firstName" required autocomplete="given-name" placeholder="e.g. Maria"></label>
          <label>Middle Name<input name="middleName" autocomplete="additional-name" placeholder="e.g. Cruz"></label>
          <label>Suffix / Extension<input name="suffix" placeholder="Jr., Sr., III"></label>
          <label>Date of Birth <b>*</b><input name="birthDate" type="date" required></label>
          <label>Sex / Gender <b>*</b><select name="gender" required><option value="">Select</option><option>Female</option><option>Male</option><option>Prefer not to say</option></select></label>
          <label>Civil Status <b>*</b><select name="civilStatus" required><option value="">Select</option><option>Single</option><option>Married</option><option>Widowed</option><option>Separated</option></select></label>
          <label>Senior Mobile Number<input name="mobile" type="tel" inputmode="numeric" pattern="09[0-9]{9}" placeholder="09XXXXXXXXX"></label>
          <label>Barangay Jurisdiction <b>*</b><select name="barangay" required><option value="">Select Barangay</option><option>Brgy. 1 - Poblacion</option><option>Brgy. 2 - Sta. Cruz</option><option>Brgy. 3 - San Roque</option><option>Brgy. 4 - Bagong Silang</option><option>Brgy. 5 - Mabini</option></select></label>
          <label class="wide-field">Purok / Street / Zone <b>*</b><input name="address" required placeholder="e.g. Zone 2, Santa Cruz Street"></label>
          <label>PhilSys Reference Number<input name="philsys" placeholder="XXXX-XXXX-XXXX"></label>
        </div>
        <p class="form-message" aria-live="polite"></p>
        <footer class="modal-actions"><button class="btn" type="button" data-dialog-close>Cancel</button><button class="btn btn-primary" type="submit">Register Senior</button></footer>
      </form>`
    );
    const registerButton = [...document.querySelectorAll("a, button")].find((item) => item.textContent.includes("Register Walk-In Senior"));
    const birthDate = registerDialog.querySelector('[name="birthDate"]');
    birthDate.max = new Date().toISOString().slice(0, 10);
    const renderSenior = (senior) => {
      const tbody = document.querySelector(".tbl tbody");
      const row = tbody.insertRow(0);
      row.innerHTML = `<td class="id"></td><td><b></b></td><td></td><td></td><td><span class="tag t-indigent">Pending</span></td><td class="date"></td><td><span class="tag s-pending dotted">Pending</span></td><td><div class="actions"><button class="btn" type="button">View</button></div></td>`;
      row.cells[0].textContent = senior.id;
      row.cells[1].querySelector("b").textContent = senior.name;
      row.cells[2].textContent = senior.barangay;
      row.cells[3].textContent = String(senior.age);
      row.cells[5].textContent = senior.encoded;
    };
    const updateRegistryCount = () => {
      const count = document.querySelector(".stat .num");
      const summary = document.querySelector(".card-head small");
      if (count) count.textContent = (3029 + storage.read("mswdo-seniors", []).length).toLocaleString();
      if (summary) {
        const total = 3029 + storage.read("mswdo-seniors", []).length;
        summary.textContent = `Showing 1–${document.querySelectorAll(".tbl tbody tr").length} of ${total.toLocaleString()} registered seniors`;
      }
    };
    const savedSeniors = storage.read("mswdo-seniors", []);
    savedSeniors.forEach((senior) => {
      if (!document.querySelector(`.tbl tbody .id`)) return;
      const alreadyShown = [...document.querySelectorAll(".tbl tbody .id")].some((cell) => cell.textContent.trim() === senior.id);
      if (!alreadyShown) renderSenior(senior);
    });
    if (savedSeniors.length) updateRegistryCount();
    registerButton?.addEventListener("click", (event) => {
      event.preventDefault();
      openDialog(registerDialog);
    });
    registerDialog.querySelector("form").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const fields = Object.fromEntries(new FormData(form).entries());
      const age = Math.floor((Date.now() - new Date(fields.birthDate).getTime()) / 31557600000);
      if (age < 60) {
        registerDialog.querySelector(".form-message").textContent = "The senior must be at least 60 years old.";
        return;
      }
      const stored = storage.read("mswdo-seniors", []);
      const maxId = [...document.querySelectorAll(".tbl tbody tr"), ...stored].reduce((max, row) => {
        const idText = typeof row === "object" && row.id ? row.id : row.querySelector?.(".id")?.textContent;
        return Math.max(max, Number(idText?.match(/SC-(\d+)/)?.[1] || 10000));
      }, 10000);
      const senior = {
        id: `SC-${maxId + 1}`,
        name: [fields.firstName, fields.middleName, fields.lastName, fields.suffix].filter(Boolean).join(" "),
        barangay: fields.barangay,
        age,
        category: "Pending",
        encoded: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        status: "Pending"
      };
      stored.push(senior);
      if (!storage.write("mswdo-seniors", stored)) {
        registerDialog.querySelector(".form-message").textContent = "Could not save this record in this browser. Please try again.";
        return;
      }
      renderSenior(senior);
      updateRegistryCount();
      applyRegistryFilters();
      closeDialog(registerDialog);
      form.reset();
      showNotice(`${senior.name} registered as ${senior.id}.`);
    });

    const registryTable = document.querySelector(".card-head + .table-wrap .tbl");
    const registrySearch = document.querySelector(".card-head .input");
    const registryFilters = [...document.querySelectorAll(".card-head .input-select")];
    if (registryTable && registrySearch && registryFilters.length >= 2) {
      const summary = document.querySelector(".card-head small");
      const applyRegistryFilters = () => {
        const query = registrySearch.value.trim().toLowerCase();
        const category = registryFilters[0].value.toLowerCase();
        const status = registryFilters[1].value.toLowerCase();
        const rows = [...registryTable.querySelectorAll("tbody tr")];
        let visibleCount = 0;
        rows.forEach((row) => {
          const matchesQuery = !query || row.textContent.toLowerCase().includes(query);
          const matchesCategory = category === "all categories" || row.cells[4]?.textContent.toLowerCase().includes(category);
          const matchesStatus = status === "all status" || row.cells[6]?.textContent.toLowerCase().includes(status);
          row.hidden = !(matchesQuery && matchesCategory && matchesStatus);
          if (!row.hidden) visibleCount += 1;
        });
        if (summary) {
          const total = 3029 + storage.read("mswdo-seniors", []).length;
          summary.textContent = query || category !== "all categories" || status !== "all status"
            ? `Showing ${visibleCount} matching ${visibleCount === 1 ? "senior" : "seniors"} of ${total.toLocaleString()} registered seniors`
            : `Showing 1–${rows.length} of ${total.toLocaleString()} registered seniors`;
        }
      };
      registrySearch.addEventListener("input", applyRegistryFilters);
      registryFilters.forEach((filter) => filter.addEventListener("change", applyRegistryFilters));
    }
  }

  const duplicatePage = document.querySelector(".dup-grid");
  if (duplicatePage) {
    const records = [...duplicatePage.querySelectorAll(".flagged .rec")];
    const comparison = duplicatePage.querySelector(".cmp");
    const title = duplicatePage.querySelector(".compare-head h2");
    const matchTag = duplicatePage.querySelector(".compare-head .tag");
    const detailMessage = document.createElement("p");
    detailMessage.className = "sub duplicate-detail-message";
    detailMessage.hidden = true;
    duplicatePage.querySelector(".compare-head").append(detailMessage);
    const counts = duplicatePage.querySelector(".flagged > .sub");
    let resolvedCount = 0;
    let selectedRecord = records.find((record) => record.classList.contains("sel")) || records[0];

    records.forEach((record) => {
      record.addEventListener("click", (event) => {
        event.preventDefault();
        records.forEach((item) => item.classList.toggle("sel", item === record));
        selectedRecord = record;
        const id = record.querySelector(".code")?.textContent.trim();
        const scoreTag = record.querySelector(".tag");
        const score = scoreTag?.textContent.trim();
        title.textContent = `Record Comparison — ${id}`;
        matchTag.textContent = score || "Flagged for review";
        matchTag.className = `${scoreTag?.className || "tag"} dotted`;
        const hasComparison = id === "DUP-001";
        comparison.hidden = !hasComparison;
        detailMessage.hidden = hasComparison;
        detailMessage.textContent = hasComparison
          ? ""
          : "Detailed profile comparison is not available for this sample record.";
      });
    });

    document.querySelectorAll(".dup-actions .pillbtn").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        if (!selectedRecord || selectedRecord.dataset.resolved === "true") {
          showNotice("Select a pending duplicate record before resolving it.");
          return;
        }
        const id = selectedRecord.querySelector(".code")?.textContent.trim() || "record";
        selectedRecord.dataset.resolved = "true";
        selectedRecord.classList.add("resolved");
        selectedRecord.setAttribute("aria-label", `${id}, resolved using ${button.textContent.trim()}`);
        const badge = selectedRecord.querySelector(".tag");
        if (badge) {
          badge.textContent = "Resolved";
          badge.className = "tag s-approved";
        }
        selectedRecord.remove();
        records.splice(records.indexOf(selectedRecord), 1);
        resolvedCount += 1;
        selectedRecord = records[0] || null;
        if (counts) counts.textContent = `${records.length} pending · ${resolvedCount} resolved`;
        if (selectedRecord) {
          selectedRecord.click();
        } else {
          comparison.hidden = true;
          detailMessage.hidden = true;
          title.textContent = "All flagged records resolved";
          matchTag.textContent = "No pending duplicates";
        }
        showNotice(`${id} resolved using ${button.textContent.trim()}.`);
      });
    });
  }

  const assistanceTabs = document.querySelectorAll(".tabs .tab");
  if (assistanceTabs.length && document.title.includes("Assistance")) {
    assistanceTabs.forEach((tab, index) => {
      tab.dataset.aidFilter = ["all", "medical", "cash", "nonmonetary"][index] || "all";
      tab.addEventListener("click", (event) => {
        event.preventDefault();
        assistanceTabs.forEach((item) => item.classList.toggle("on", item === tab));
        const filter = tab.dataset.aidFilter;
        document.querySelectorAll(".tbl tbody tr").forEach((row) => {
          const type = row.querySelector("td:nth-child(4)")?.textContent.toLowerCase() || "";
          row.hidden = filter !== "all" && !type.includes(filter === "cash" ? "aics" : filter === "nonmonetary" ? "non-monetary" : filter);
        });
      });
    });
    const applicationDialog = makeDialog(
      "application-dialog",
      "New Assistance Application",
      "Enter the applicant and assistance details. New rows remain in this page session.",
      `<form class="application-form">
        <div class="form-grid">
          <label>Senior ID <b>*</b><input name="seniorId" required placeholder="SC-10001"></label>
          <label>Senior Citizen <b>*</b><input name="name" required placeholder="Full name"></label>
          <label>Barangay <b>*</b><select name="barangay" required><option value="">Select Barangay</option><option>Brgy. 1 - Poblacion</option><option>Brgy. 2 - Sta. Cruz</option><option>Brgy. 3 - San Roque</option><option>Brgy. 4 - Bagong Silang</option><option>Brgy. 5 - Mabini</option></select></label>
          <label>Aid Type <b>*</b><select name="type" required><option>Medical Assistance</option><option>AICS Cash</option><option>Non-Monetary Aid</option></select></label>
          <label>Amount / Item <b>*</b><input name="amount" required placeholder="e.g. ₱1,500 or Food Pack"></label>
        </div>
        <p class="form-message" aria-live="polite"></p>
        <footer class="modal-actions"><button class="btn" type="button" data-dialog-close>Cancel</button><button class="btn btn-primary" type="submit">Save Application</button></footer>
      </form>`
    );
    const detailDialog = makeDialog(
      "application-detail-dialog",
      "Assistance Application Details",
      "Application record from the current prototype.",
      `<div class="detail-grid">
        <div><small>Aid ID</small><strong data-detail="id"></strong></div>
        <div><small>Senior ID</small><strong data-detail="seniorId"></strong></div>
        <div><small>Senior Citizen</small><strong data-detail="name"></strong></div>
        <div><small>Barangay</small><strong data-detail="barangay"></strong></div>
        <div><small>Aid Type</small><strong data-detail="type"></strong></div>
        <div><small>Amount / Item</small><strong data-detail="amount"></strong></div>
        <div><small>Date</small><strong data-detail="date"></strong></div>
        <div><small>Status</small><strong data-detail="status"></strong></div>
      </div>
      <footer class="modal-actions"><button class="btn" type="button" data-dialog-close>Close</button></footer>`
    );
    document.querySelector(".tbl tbody").addEventListener("click", (event) => {
      const button = event.target.closest("a.btn, button.btn");
      if (!button || button.textContent.trim() !== "View") return;
      event.preventDefault();
      const row = button.closest("tr");
      const cells = [...row.cells].map((cell) => cell.textContent.trim());
      const seniorCell = row.querySelector(".nm");
      const values = {
        id: cells[0],
        seniorId: seniorCell.querySelector("small")?.textContent.trim() || "",
        name: seniorCell.querySelector("b")?.textContent.trim() || cells[1],
        barangay: cells[2],
        type: cells[3],
        amount: cells[4],
        date: cells[5],
        status: cells[6]
      };
      Object.entries(values).forEach(([key, value]) => {
        detailDialog.querySelector(`[data-detail="${key}"]`).textContent = value;
      });
      openDialog(detailDialog);
    });
    document.querySelector(".tabs .btn-primary")?.addEventListener("click", (event) => {
      event.preventDefault();
      openDialog(applicationDialog);
    });
    applicationDialog.querySelector("form").addEventListener("submit", (event) => {
      event.preventDefault();
      const fields = Object.fromEntries(new FormData(event.currentTarget).entries());
      const aidId = `AID-${2043 + document.querySelectorAll(".tbl tbody tr").length - 8}`;
      const row = document.querySelector(".tbl tbody").insertRow(0);
      row.innerHTML = `<td class="id"></td><td class="nm"><b></b><small></small></td><td></td><td><span class="tag"></span></td><td class="amt"></td><td class="date"></td><td><span class="tag s-review dotted">Pending Review</span></td><td><button class="btn" type="button">View</button></td>`;
      row.cells[0].textContent = aidId;
      row.cells[1].querySelector("b").textContent = fields.name;
      row.cells[1].querySelector("small").textContent = fields.seniorId;
      row.cells[2].textContent = fields.barangay;
      row.cells[3].querySelector(".tag").textContent = fields.type;
      row.cells[3].querySelector(".tag").className = `tag ${fields.type === "Medical Assistance" ? "t-medical" : fields.type === "AICS Cash" ? "t-cash" : "t-nonmon"}`;
      row.cells[4].textContent = fields.amount;
      row.cells[5].textContent = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      closeDialog(applicationDialog);
      event.currentTarget.reset();
      showNotice(`${aidId} added as pending review.`);
    });
  }

  const auditTable = document.querySelector(".seg + .card .tbl");
  if (auditTable && document.title.includes("Audit Trail")) {
    const search = document.querySelector(".card-head .input");
    const filter = document.querySelector(".card-head .input-select");
    const exportButton = document.createElement("button");
    exportButton.className = "btn";
    exportButton.type = "button";
    exportButton.textContent = "Export CSV";
    document.querySelector(".card-head").append(exportButton);
    const applyAuditFilter = () => {
      const query = search.value.toLowerCase().trim();
      const action = filter.value.toLowerCase();
      auditTable.querySelectorAll("tbody tr").forEach((row) => {
        const text = row.textContent.toLowerCase();
        row.hidden = (query && !text.includes(query)) || (action !== "all actions" && !text.includes(action));
      });
    };
    search.addEventListener("input", applyAuditFilter);
    filter.addEventListener("change", applyAuditFilter);
    exportButton.addEventListener("click", () => {
      const rows = [...auditTable.querySelectorAll("tr")].filter((row) => !row.hidden);
      downloadCsv("mswdo-audit-trail.csv", rows);
    });
  }

  const payoutForm = document.querySelector(".verify-row");
  if (payoutForm) {
    const transactionInput = payoutForm.querySelector("input[name='txn']");
    const payoutRows = [...document.querySelectorAll(".queue .q")];
    payoutForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const transaction = transactionInput.value.trim();
      if (!transaction) {
        showNotice("Enter a Transaction ID or beneficiary QR code to verify a payout.");
        transactionInput.focus();
        return;
      }
      const seniorId = transaction.match(/SC-?\d+/i)?.[0]?.replace(/^SC-?/i, "SC-").toUpperCase();
      const row = payoutRows.find((item) => {
        const queuedId = item.querySelector(".who small")?.textContent.match(/SC-\d+/i)?.[0]?.toUpperCase();
        return seniorId && queuedId === seniorId;
      });
      if (!row) {
        showNotice("No matching payout was found in today's queue. Check the ID and try again.");
        return;
      }
      if (row.querySelector(".s-verified")) {
        showNotice("This payout has already been verified.");
        return;
      }
      const wasInProgress = Boolean(row.querySelector(".s-progress"));
      const status = row.querySelector(".when .tag");
      const time = row.querySelector(".when small");
      const number = row.querySelector(".no");
      if (status) {
        status.className = "tag s-verified";
        status.textContent = "Verified";
      }
      if (time) {
        time.textContent = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
      }
      if (number) number.textContent = "✓";
      row.classList.remove("sel");
      row.classList.add("done");
      const stats = [...document.querySelectorAll(".stats-4 .stat .num")];
      if (stats[0]) stats[0].textContent = String(Math.max(0, Number(stats[0].textContent) - 1));
      if (stats[1]) stats[1].textContent = String(Number(stats[1].textContent) + 1);
      if (wasInProgress && stats[2]) stats[2].textContent = String(Math.max(0, Number(stats[2].textContent) - 1));
      transactionInput.value = "";
      showNotice(`${seniorId} payout verified.`);
    });
  }

  const pensionCard = document.querySelector(".alert + .card");
  if (pensionCard && document.title.includes("Social Pension")) {
    const tabs = [...pensionCard.querySelectorAll(".tabs > a")];
    const existingTable = pensionCard.querySelector(".tbl");
    const activeRows = [
      ["SC-10088", "Catalina Morales", "Tarosanan", "Jan 2024", "Jun 28, 2026"],
      ["SC-10091", "Florentino Ramos", "San Roque", "Mar 2024", "Jun 28, 2026"],
      ["SC-10095", "Perpetua Domingo", "San Juan", "Jun 2024", "Jun 29, 2026"]
    ];
    let remainingVacancies = 2;
    let promotedCount = 0;
    const views = document.createElement("div");
    views.className = "pension-views";
    views.innerHTML = `
      <section class="pension-view" data-pension-view="waitlist">
        <p class="rank-title">Priority Ranked Waitlist</p>
        <p class="rank-sub">Ranking: indigency verification · age priority · waitlist timestamp · vulnerability factor</p>
      </section>
      <section class="pension-view" data-pension-view="active" hidden>
        <p class="rank-title">Active Pensioners Masterlist</p>
        <p class="rank-sub">Current DSWD-funded pension slots</p>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>SC-ID</th><th>Full Name</th><th>Barangay</th><th>Slot Since</th><th>Last Quarterly Payout</th><th>Status</th></tr></thead><tbody></tbody></table></div>
      </section>
      <section class="pension-view" data-pension-view="history" hidden>
        <p class="rank-title">Reallocation History</p><p class="rank-sub">Recent slot changes for the current fiscal year</p>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Senior</th><th>Change</th><th>Reason</th></tr></thead><tbody><tr><td class="date">Sep 14, 2026</td><td>Josefina Castillo</td><td>Slot opened</td><td>Deceased</td></tr><tr><td class="date">Sep 12, 2026</td><td>Elena Fernandez</td><td>Slot opened</td><td>Transferred</td></tr></tbody></table></div>
      </section>
      <section class="pension-view" data-pension-view="holders" hidden>
        <p class="rank-title">Current Slot Holders</p><p class="rank-sub">Sample of active DSWD-funded slots</p>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>SC-ID</th><th>Full Name</th><th>Barangay</th><th>Status</th></tr></thead><tbody></tbody></table></div>
      </section>`;
    existingTable.before(views);
    existingTable.classList.add("waitlist-table");
    const waitlistView = views.querySelector('[data-pension-view="waitlist"]');
    waitlistView.append(existingTable);
    const fillActive = () => {
      const bodies = [views.querySelector('[data-pension-view="active"] tbody'), views.querySelector('[data-pension-view="holders"] tbody')];
      bodies.forEach((tbody, index) => {
        tbody.replaceChildren();
        activeRows.forEach((senior) => {
          const row = tbody.insertRow();
          const cells = index === 0 ? senior : senior.slice(0, 3);
          cells.forEach((value) => {
            const cell = row.insertCell();
            cell.textContent = value;
          });
          const status = row.insertCell();
          status.innerHTML = '<span class="tag s-active dotted">Active</span>';
        });
      });
    };
    fillActive();
    const switchView = (view, activeTab) => {
      views.querySelectorAll(".pension-view").forEach((panel) => { panel.hidden = panel.dataset.pensionView !== view; });
      tabs.forEach((tab) => tab.classList.toggle("on", tab === activeTab));
    };
    tabs.forEach((tab, index) => {
      const view = ["waitlist", "active", "history", "export", "holders"][index];
      tab.addEventListener("click", (event) => {
        event.preventDefault();
        if (view === "export") {
          const rows = [...views.querySelector('[data-pension-view="active"] table').querySelectorAll("tr")];
          downloadCsv("dswd-active-pensioners.csv", rows);
          showNotice("DSWD report exported.");
          return;
        }
        switchView(view, tab);
      });
    });
    const promote = (row) => {
      if (!row || remainingVacancies === 0) return false;
      const name = row.querySelector(".nm b")?.textContent.trim();
      const id = row.querySelector("td:nth-child(2)")?.textContent.trim();
      const barangay = row.querySelector("td:nth-child(4)")?.textContent.trim();
      if (!name || !id || !barangay) return false;
      activeRows.push([id, name, barangay.replace(/^Brgy\.\s*\d+\s*-\s*/, ""), new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }), "—"]);
      row.remove();
      remainingVacancies -= 1;
      promotedCount += 1;
      [...existingTable.querySelectorAll("tbody tr")].forEach((queued, index) => {
        queued.cells[0].innerHTML = `<span class="rank">${index + 1}</span>`;
        if (index === 0) queued.classList.add("hl");
        else queued.classList.remove("hl");
      });
      fillActive();
      return true;
    };
    document.querySelectorAll(".alert .btn-primary, .waitlist-table .btn-primary").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        const count = button.closest(".alert") ? 2 : 1;
        let promoted = 0;
        for (let index = 0; index < count && remainingVacancies > 0; index += 1) {
          if (promote(existingTable.querySelector("tbody tr"))) promoted += 1;
        }
        if (promoted) {
          const stats = document.querySelectorAll(".stats-4 .stat .num");
          stats[0].textContent = String(982 + promotedCount);
          stats[1].textContent = String(532 - promotedCount);
          stats[2].textContent = String(5 - promotedCount);
          const alertCounts = document.querySelectorAll(".alert .box b");
          alertCounts[0].textContent = String(remainingVacancies);
          alertCounts[1].textContent = String(existingTable.querySelectorAll("tbody tr").length);
          const alertTitle = document.querySelector(".alert .txt b");
          const alertDescription = document.querySelector(".alert .txt span");
          if (remainingVacancies === 0) {
            alertTitle.textContent = "All Open Pensioner Vacancies Filled";
            alertDescription.textContent = "The promoted seniors now appear in the Active Pensioners Masterlist.";
          } else {
            alertTitle.textContent = `${remainingVacancies} Active Pensioner ${remainingVacancies === 1 ? "Vacancy" : "Vacancies"} Open`;
            alertDescription.textContent = "Promote the next waitlisted seniors using DSWD age, indigency, wait-time, and vulnerability rules.";
          }
          if (remainingVacancies === 0) {
            const promoteButton = document.querySelector(".alert .btn-primary");
            promoteButton.textContent = "All opened slots filled";
            promoteButton.setAttribute("aria-disabled", "true");
          }
        }
        if (promoted) showNotice(`${promoted} senior${promoted === 1 ? "" : "s"} promoted to active pensioner${promoted === 1 ? "" : "s"}.`);
        else showNotice(remainingVacancies === 0 ? "All opened pension slots are filled." : "There are no more applicants in the waitlist.");
      });
    });
    switchView("active", tabs[1]);
  }
})();
