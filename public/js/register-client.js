const TOTAL_STEPS = 3;
      let currentStep = 1;

      const titles = ["App Identity", "Endpoints", "Review & Register"];
      const descs = [
        "Give your OAuth client a name and a short description so users know what they're authorizing.",
        "Provide the base URL for your application and the redirect URI for the authorization callback.",
        "Everything look good? Submit to register your client and receive credentials.",
      ];

      function wireCounter(inputId, countId, max) {
        const el = document.getElementById(inputId);
        const ct = document.getElementById(countId);
        el.addEventListener("input", () => {
          const len = el.value.length;
          ct.textContent = `${len}/${max}`;
          ct.classList.toggle("warn", len > max * 0.85);
        });
      }
      wireCounter("appName", "appNameCount", 50);
      wireCounter("appDesc", "appDescCount", 200);

      function isValidUrl(str) {
        try {
          const u = new URL(str);
          return !!u.hostname;
        } catch {
          return false;
        }
      }

      function setError(inputId, errId, show) {
        document.getElementById(inputId).classList.toggle("error", show);
        document.getElementById(errId).classList.toggle("visible", show);
      }

      function validateStep(step) {
        if (step === 1) {
          const nameEl = document.getElementById("appName");
          const descEl = document.getElementById("appDesc");
          const name = nameEl.value.trim();
          const desc = descEl.value.trim();

          const nameOk = name.length >= 3 && name.length <= 50;
          const descOk = desc.length >= 10 && desc.length <= 200;

          if (!nameOk) {
            const msg =
              name.length < 3
                ? "Application name must be at least 3 characters"
                : "Application name must be at most 50 characters";
            document.getElementById("appNameErr").textContent = msg;
          } else {
            document.getElementById("appNameErr").textContent =
              "Name is required (max 50 chars)";
          }

          if (!descOk) {
            const msg =
              desc.length < 10
                ? "Application description must be at least 10 characters"
                : "Application description must be at most 200 characters";
            document.getElementById("appDescErr").textContent = msg;
          } else {
            document.getElementById("appDescErr").textContent =
              "Description is required (max 200 chars)";
          }

          setError("appName", "appNameErr", !nameOk);
          setError("appDesc", "appDescErr", !descOk);
          return nameOk && descOk;
        }

        if (step === 2) {
          const appUrl = document.getElementById("appUrl").value.trim();
          const redir = document.getElementById("redirectUrl").value.trim();
          const appOk = isValidUrl(appUrl);
          const redOk = isValidUrl(redir);

          if (!appOk) {
            document.getElementById("appUrlErr").textContent =
              "Invalid application URL";
          } else {
            document.getElementById("appUrlErr").textContent = "";
          }

          if (!redOk) {
            document.getElementById("redirectUrlErr").textContent =
              "Invalid redirect URL";
          } else {
            document.getElementById("redirectUrlErr").textContent = "";
          }

          setError("appUrl", "appUrlErr", !appOk);
          setError("redirectUrl", "redirectUrlErr", !redOk);
          return appOk && redOk;
        }
        return true;
      }

      function updateUI() {
        for (let i = 1; i <= TOTAL_STEPS; i++) {
          const el = document.getElementById(`step${i}`);
          if (el) el.classList.toggle("active", i === currentStep);
        }
        document.querySelectorAll("#stepList .step-item").forEach((li) => {
          const s = +li.dataset.step;
          li.className =
            "step-item " +
            (s === currentStep
              ? "active"
              : s < currentStep
                ? "done"
                : "pending");
        });
        document.getElementById("progressFill").style.width =
          `${(currentStep / TOTAL_STEPS) * 100}%`;
        document.getElementById("stepTitle").textContent =
          titles[currentStep - 1];
        document.getElementById("stepDesc").textContent =
          descs[currentStep - 1];
        document.getElementById("btnBack").style.display =
          currentStep > 1 ? "inline-flex" : "none";
        const btn = document.getElementById("btnNext");
        if (currentStep === TOTAL_STEPS) {
          btn.innerHTML = `Submit <div class="spinner" id="btnSpinner"></div><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
        } else {
          btn.innerHTML = `Continue <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
        }
      }

      function buildReview() {
        const rows = [
          {
            label: "App Name",
            value: document.getElementById("appName").value.trim(),
          },
          {
            label: "Description",
            value: document.getElementById("appDesc").value.trim(),
          },
          {
            label: "Application URL",
            value: document.getElementById("appUrl").value.trim(),
          },
          {
            label: "Redirect URI",
            value: document.getElementById("redirectUrl").value.trim(),
          },
        ];
        const card = document.getElementById("reviewCard");
        card.innerHTML = rows
          .map(
            (r, i) => `
      <div style="display:flex;flex-direction:column;gap:3px;padding:13px 16px;${i < rows.length - 1 ? "border-bottom:1px solid var(--line)" : ""}">
        <span style="font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink-3)">${r.label}</span>
        <span style="font-size:13.5px;word-break:break-all;color:var(--ink);font-family:${r.value.startsWith("https") ? "var(--mono)" : "inherit"};font-size:${r.value.startsWith("https") ? "12px" : "13.5px"}">${r.value}</span>
      </div>
    `,
          )
          .join("");
      }

      function goNext() {
        if (!validateStep(currentStep)) return;
        if (currentStep < TOTAL_STEPS) {
          currentStep++;
          if (currentStep === TOTAL_STEPS) buildReview();
          updateUI();
        } else {
          submitForm();
        }
      }

      function goBack() {
        if (currentStep > 1) {
          currentStep--;
          updateUI();
        }
      }

      async function submitForm() {
        const payload = {
          applicationName: document.getElementById("appName").value.trim(),
          applicationDescription: document
            .getElementById("appDesc")
            .value.trim(),
          applicationUrl: document.getElementById("appUrl").value.trim(),
          redirectUrl: document.getElementById("redirectUrl").value.trim(),
        };

        const btn = document.getElementById("btnNext");
        btn.disabled = true;
        const sp = document.getElementById("btnSpinner");
        if (sp) sp.classList.add("visible");
        document.getElementById("apiError").classList.remove("visible");

        try {
          const res = await fetch("/client/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

          const json = await res.json().catch(() => ({}));
          if (!res.ok) {
            if (json && json.error) {
              throw { _structured: true, payload: json.error };
            }
            const msg =
              json.message ||
              (json.data && json.data.message) ||
              `Server responded ${res.status}`;
            throw new Error(msg);
          }

          const body = json.data || json;
          const clientId =
            body.clientId ||
            body.client_id ||
            (body.data && (body.data.clientId || body.data.client_id));
          const clientSecret =
            body.clientSecret ||
            body.client_secret ||
            (body.data &&
              (body.data.clientSecret || body.data.client_secret)) ||
            "";

          for (let i = 1; i <= TOTAL_STEPS; i++) {
            const el = document.getElementById(`step${i}`);
            if (el) el.classList.remove("active");
          }
          document.getElementById("actions").style.display = "none";
          document.getElementById("progressFill").style.width = "100%";
          document.getElementById("successScreen").classList.add("visible");
          document.getElementById("clientIdVal").textContent =
            clientId || "(see your dashboard)";
          document.getElementById("clientSecretVal").textContent =
            clientSecret || "(see your dashboard)";

          initCopyButtons();

          document
            .querySelectorAll("#stepList .step-item")
            .forEach((li) => (li.className = "step-item done"));
        } catch (e) {
          if (e && e._structured) {
            const err = e.payload;
            const code = err.code;
            const message = err.message || "Something went wrong.";
            const details = Array.isArray(err.details) ? err.details : [];

            setError("appName", "appNameErr", false);
            setError("appDesc", "appDescErr", false);
            setError("appUrl", "appUrlErr", false);
            setError("redirectUrl", "redirectUrlErr", false);

            if (code === "BAD_REQUEST" || code === "INVALID_REQUEST") {
              details.forEach((d) => {
                const path = Array.isArray(d.path) ? d.path[0] : d.path;
                const msg = d.message || "Invalid";
                if (path === "applicationName" || path === "application_name") {
                  document.getElementById("appNameErr").textContent = msg;
                  setError("appName", "appNameErr", true);
                } else if (
                  path === "applicationDescription" ||
                  path === "application_description"
                ) {
                  document.getElementById("appDescErr").textContent = msg;
                  setError("appDesc", "appDescErr", true);
                } else if (
                  path === "applicationUrl" ||
                  path === "application_url"
                ) {
                  document.getElementById("appUrlErr").textContent = msg;
                  setError("appUrl", "appUrlErr", true);
                } else if (path === "redirectUrl" || path === "redirect_url") {
                  document.getElementById("redirectUrlErr").textContent = msg;
                  setError("redirectUrl", "redirectUrlErr", true);
                }
              });
              document.getElementById("apiErrorText").textContent = message;
              document.getElementById("apiError").classList.add("visible");
            } else if (code === "CONFLICT") {
              document.getElementById("apiErrorText").textContent = message;
              document.getElementById("apiError").classList.add("visible");

              if (/(name|application name)/i.test(message)) {
                setError("appName", "appNameErr", true);
                document.getElementById("appNameErr").textContent = message;
              }
            } else {
              document.getElementById("apiErrorText").textContent = message;
              document.getElementById("apiError").classList.add("visible");
            }
          } else {
            document.getElementById("apiErrorText").textContent =
              (e && e.message) || "Something went wrong.";
            document.getElementById("apiError").classList.add("visible");
          }

          btn.disabled = false;
          if (sp) sp.classList.remove("visible");
        }
      }

      function initCopyButtons() {
        document.querySelectorAll(".copy-btn").forEach((btn) => {
          btn.addEventListener("click", async (ev) => {
            const t = ev.currentTarget;
            const id = t.getAttribute("data-target");
            if (!id) return;
            const el = document.getElementById(id);
            if (!el) return;
            const text = el.textContent || "";
            try {
              await navigator.clipboard.writeText(text);
              t.classList.add("copied");
              const prev = t.textContent;
              t.textContent = "Copied";
              setTimeout(() => {
                t.classList.remove("copied");
                t.textContent = prev;
              }, 1600);
            } catch {
              const range = document.createRange();
              range.selectNodeContents(el);
              const sel = window.getSelection();
              sel.removeAllRanges();
              sel.addRange(range);
              try {
                document.execCommand("copy");
                t.classList.add("copied");
                const prev = t.textContent;
                t.textContent = "Copied";
                setTimeout(() => {
                  t.classList.remove("copied");
                  t.textContent = prev;
                }, 1600);
              } catch {
                alert("Copy failed — please copy manually");
              }
              sel.removeAllRanges();
            }
          });
        });
      }

      updateUI();
