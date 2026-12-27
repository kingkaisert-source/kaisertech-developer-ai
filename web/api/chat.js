"use strict";

// Legacy cloud-chat endpoint intentionally disabled on the offline-first branch.
// All inference must run through KTSLocalAI in the browser/device.
module.exports = function handler(_req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.status(410).json({
    error: "Njia ya AI ya wingu imezimwa. Pakia modeli ya ndani kwenye KTS Local AI."
  });
};
