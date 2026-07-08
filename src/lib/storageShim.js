// storageShim.js
//
// This file replaces `window.storage`, which only exists inside Claude.ai's
// artifact preview sandbox. Every screen in this app (Login, Dashboard, and
// all 11 inspection modules) calls window.storage.get/set/delete/list — this
// shim makes those exact same calls work in a normal deployed website by
// backing them with the browser's localStorage.
//
// IMPORTANT LIMITATION:
// localStorage is per-browser, per-device. That means if Sayed submits a
// report on his phone and Sharan opens the Dashboard on her own phone, she
// will NOT see Sayed's data — each device has its own separate local copy.
// This is fine for single-device testing and demos, but for real day-to-day
// use across two people on two phones, you need a real shared backend.
//
// TO UPGRADE TO A REAL BACKEND LATER (e.g. Firebase Firestore):
// Replace the three function bodies below with calls to your backend's
// read/write/delete API, keeping the same function signatures. Nothing in
// LoginScreen.jsx, Dashboard.jsx, or any of the 11 module files needs to
// change — they only ever call window.storage.get/set/delete/list.

function keyName(key, shared) {
  // "shared" is accepted for interface compatibility with the original
  // Claude.ai storage API, but localStorage has no concept of shared vs
  // personal data — everything is local to this one browser regardless.
  return "jgapp_" + key;
}

const storageShim = {
  async get(key, shared = false) {
    const raw = localStorage.getItem(keyName(key, shared));
    if (raw === null) return null;
    return { key, value: raw, shared };
  },

  async set(key, value, shared = false) {
    localStorage.setItem(keyName(key, shared), value);
    return { key, value, shared };
  },

  async delete(key, shared = false) {
    const existed = localStorage.getItem(keyName(key, shared)) !== null;
    localStorage.removeItem(keyName(key, shared));
    return { key, deleted: existed, shared };
  },

  async list(prefix = "", shared = false) {
    const keys = [];
    const fullPrefix = "jgapp_" + prefix;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(fullPrefix)) {
        keys.push(k.slice("jgapp_".length));
      }
    }
    return { keys, prefix, shared };
  },
};

// Install the shim globally so every existing component's window.storage
// calls work unmodified.
if (typeof window !== "undefined" && !window.storage) {
  window.storage = storageShim;
}

export default storageShim;
