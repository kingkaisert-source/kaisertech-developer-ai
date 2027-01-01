/* KTS real authentication — Supabase Auth only. */
(() => {
  "use strict";
  const config = window.KTS_SUPABASE_CONFIG || {};
  const status = document.getElementById("account-status");
  const signInForm = document.getElementById("auth-signin");
  const signUpForm = document.getElementById("auth-signup");
  const resetButton = document.getElementById("auth-reset");
  const signOutButton = document.getElementById("auth-signout");
  const recoveryForm = document.getElementById("auth-recovery");
  const userLabel = document.getElementById("auth-user-label");
  const userEmail = document.getElementById("auth-user-email");
  const protectedRoutes = new Set([
    "agent-workspace","project-builder","repository-scanner","website-studio",
    "user-dashboard","profile","user-settings","workbench"
  ]);
  let client = null;
  let currentSession = null;
  let initialized = false;
  const setStatus = (message, type) => {
    if (!status) return;
    status.textContent = message;
    status.dataset.state = type || "info";
  };
  const setBusy = (form, busy) => {
    if (!form) return;
    form.querySelectorAll('button[type="submit"]').forEach(button => {
      button.disabled = busy;
      if (busy) button.dataset.originalText = button.textContent;
      else if (button.dataset.originalText) button.textContent = button.dataset.originalText;
    });
  };
  const updateIdentity = (session) => {
    const user = session && session.user;
    const email = user ? user.email || "" : "";
    const display = user && user.user_metadata && user.user_metadata.display_name;
    const name = display || (email ? email.split("@")[0] : "Mtumiaji wa KTS");
    if (userLabel) userLabel.textContent = user ? name : "Hujaingia";
    if (userEmail) userEmail.textContent = user ? email : "Hakuna session inayotumika.";
    if (signOutButton) signOutButton.disabled = !user;
    // Keep the Home header in sync with the authoritative Supabase session.
    const homeSignIn = document.querySelector(".home-account-actions .account-entry-login");
    const homeSignUp = document.querySelector(".home-account-actions .account-entry-register");
    [homeSignIn, homeSignUp].forEach((link) => {
      if (!link) return;
      link.hidden = Boolean(user);
      link.setAttribute("aria-hidden", String(Boolean(user)));
      if (user) link.setAttribute("tabindex", "-1");
      else link.removeAttribute("tabindex");
    });
    const homeMode = document.querySelector(".home-account-actions .home-mode");
    if (homeMode) homeMode.textContent = user ? "Akaunti imeunganishwa" : "KTS AI · Cloud + Local";
    const sideName = document.getElementById("sidebar-profile-name");
    const sideAvatar = document.getElementById("sidebar-avatar");
    const profileName = document.getElementById("profile-page-name");
    const profileAvatar = document.getElementById("profile-page-avatar");
    const userSummary = document.getElementById("user-summary-name");
    const greeting = document.getElementById("user-greeting");
    const avatar = document.getElementById("user-avatar");
    if (sideName) sideName.textContent = name;
    if (sideAvatar) sideAvatar.textContent = name.charAt(0).toUpperCase();
    if (profileName) profileName.textContent = name;
    if (profileAvatar) profileAvatar.textContent = name.charAt(0).toUpperCase();
    if (userSummary) userSummary.textContent = email || "Akaunti ya KTS";
    if (greeting) greeting.textContent = user ? "Karibu, " + name : "Karibu";
    if (avatar) avatar.textContent = name.charAt(0).toUpperCase();
  };
  const guardRoute = () => {
    if (!initialized || !client) return;
    const route = (location.hash || "#home").slice(1);
    if (protectedRoutes.has(route) && !currentSession) {
      try { sessionStorage.setItem("kts-auth-return-route", route); } catch (_) {}
      history.replaceState(null, "", location.pathname + location.search + "#account-access");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      setStatus("Ingia kwanza ili kufungua ukurasa huu.", "warning");
    }
  };
  const showAuthPanel = (name) => {
    document.querySelectorAll("[data-auth-tab]").forEach((button) => {
      if (button.matches("button.auth-tab")) {
        const active = button.dataset.authTab === name;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-selected", String(active));
      }
    });
    if (signInForm) signInForm.hidden = name !== "signin";
    if (signUpForm) signUpForm.hidden = name !== "signup";
    if (recoveryForm && name !== "recovery" && !recoveryForm.hidden) recoveryForm.hidden = true;
  };
  document.querySelectorAll("[data-auth-tab]").forEach((button) => {
    button.addEventListener("click", () => showAuthPanel(button.dataset.authTab));
  });
  document.querySelectorAll("[data-auth-open]").forEach((link) => {
    link.addEventListener("click", () => showAuthPanel(link.dataset.authOpen));
  });
  document.querySelectorAll("[data-password-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.passwordToggle);
      if (!input) return;
      const visible = input.type === "password";
      input.type = visible ? "text" : "password";
      button.textContent = visible ? "Ficha" : "Onyesha";
      button.setAttribute("aria-label", visible ? "Ficha nenosiri" : "Onyesha nenosiri");
    });
  });
  const configured = Boolean(config.url && config.anonKey);
  if (!configured) {
    setStatus("Supabase bado haijaunganishwa. Weka Project URL na publishable/anon key kwenye web/supabase-config.js.", "warning");
    window.KTSAuth = { configured: false, isAuthenticated: () => false, getUser: () => null };
    return;
  }
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    setStatus("Maktaba ya Supabase haikupatikana. Angalia muunganisho wa intaneti kisha pakia upya.", "error");
    window.KTSAuth = { configured: false, isAuthenticated: () => false, getUser: () => null };
    return;
  }
  try {
    client = window.supabase.createClient(config.url, config.anonKey, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
    });
  } catch (error) {
    setStatus("Usanidi wa Supabase si sahihi: " + error.message, "error");
    window.KTSAuth = { configured: false, isAuthenticated: () => false, getUser: () => null };
    return;
  }
  window.KTSAuth = {
    configured: true,
    isAuthenticated: () => Boolean(currentSession),
    isReady: () => initialized,
    canAccess: (route) => !protectedRoutes.has(route) || Boolean(currentSession),
    getUser: () => currentSession ? currentSession.user : null,
    client
  };
  if (signInForm) signInForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("auth-email").value.trim();
    const password = document.getElementById("auth-password").value;
    setBusy(signInForm, true);
    setStatus("Inaingia kwenye akaunti...", "info");
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    setBusy(signInForm, false);
    if (error) { setStatus("Imeshindikana kuingia: " + error.message, "error"); return; }
    currentSession = data.session;
    updateIdentity(currentSession);
    setStatus("Umeingia salama kwenye akaunti yako.", "success");
    let next = "user-dashboard";
    try { next = sessionStorage.getItem("kts-auth-return-route") || next; sessionStorage.removeItem("kts-auth-return-route"); } catch (_) {}
    location.hash = next;
  });
  if (signUpForm) signUpForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = document.getElementById("auth-name").value.trim();
    const email = document.getElementById("auth-new-email").value.trim();
    const password = document.getElementById("auth-new-password").value;
    const confirmPassword = document.getElementById("auth-confirm-password").value;
    if (password !== confirmPassword) { setStatus("Nenosiri uliloandika halifanani. Hakikisha sehemu zote mbili zinafanana.", "warning"); document.getElementById("auth-confirm-password").focus(); return; }
    if (password.length < 8) { setStatus("Nenosiri liwe na angalau herufi 8.", "warning"); return; }
    setBusy(signUpForm, true);
    setStatus("Inatengeneza akaunti...", "info");
    const { data, error } = await client.auth.signUp({
      email, password,
      options: { data: { display_name: name }, emailRedirectTo: location.origin + location.pathname + location.search + "#account-access" }
    });
    setBusy(signUpForm, false);
    if (error) { setStatus("Usajili umeshindikana: " + error.message, "error"); return; }
    if (data.session) {
      currentSession = data.session;
      updateIdentity(currentSession);
      setStatus("Akaunti imetengenezwa na umeingia.", "success");
      location.hash = "user-dashboard";
    } else {
      signUpForm.reset();
      showAuthPanel("signin");
      setStatus("Akaunti imeanzishwa. Fungua barua pepe yako kuthibitisha kabla ya kuingia.", "success");
    }
  });
  if (resetButton) resetButton.addEventListener("click", async () => {
    const email = document.getElementById("auth-email").value.trim();
    if (!email) { setStatus("Andika barua pepe kwenye sehemu ya Ingia kwanza.", "warning"); return; }
    setStatus("Inatuma maelekezo ya kubadilisha nenosiri...", "info");
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: location.origin + location.pathname + "#account-access"
    });
    setStatus(error ? "Imeshindikana kutuma ombi: " + error.message : "Ikiwa akaunti ipo, utapokea barua pepe ya kubadilisha nenosiri.", error ? "error" : "success");
  });
  if (recoveryForm) recoveryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = document.getElementById("auth-recovery-password").value;
    if (password.length < 8) { setStatus("Nenosiri liwe na angalau herufi 8.", "warning"); return; }
    setBusy(recoveryForm, true);
    const { error } = await client.auth.updateUser({ password });
    setBusy(recoveryForm, false);
    if (error) { setStatus("Imeshindikana kubadilisha nenosiri: " + error.message, "error"); return; }
    recoveryForm.hidden = true;
    recoveryForm.reset();
    setStatus("Nenosiri limebadilishwa. Sasa unaweza kuendelea kutumia akaunti yako.", "success");
  });
  if (signOutButton) signOutButton.addEventListener("click", async () => {
    signOutButton.disabled = true;
    const { error } = await client.auth.signOut();
    if (error) { setStatus("Imeshindikana kutoka: " + error.message, "error"); signOutButton.disabled = false; return; }
    currentSession = null;
    updateIdentity(null);
    setStatus("Umetoka kwenye akaunti.", "success");
    location.hash = "home";
  });
  client.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY" && recoveryForm) { showAuthPanel("recovery"); recoveryForm.hidden = false; setStatus("Weka nenosiri jipya kwa akaunti yako.", "info"); }
    currentSession = session;
    updateIdentity(session);
    if (event === "SIGNED_OUT") {
      const route = (location.hash || "#home").slice(1);
      if (protectedRoutes.has(route)) location.hash = "account-access";
    }
  });
  client.auth.getSession().then(({ data, error }) => {
    currentSession = data ? data.session : null;
    initialized = true;
    updateIdentity(currentSession);
    if (error) setStatus("Imeshindikana kusoma session: " + error.message, "error");
    else setStatus(currentSession ? "Umeingia kama " + currentSession.user.email : "Tayari. Ingia au tengeneza akaunti mpya.", "success");
    guardRoute();
  }).catch((error) => {
    initialized = true;
    setStatus("Hitilafu ya uthibitishaji: " + error.message, "error");
  });
  window.addEventListener("hashchange", guardRoute);
})();
