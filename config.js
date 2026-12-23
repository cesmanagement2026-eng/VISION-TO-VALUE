// Keep your current Apps Script /exec URL here (do not deploy a blank URL).
window.CES_BACKEND_URL = window.CES_BACKEND_URL || "https://script.google.com/macros/s/AKfycbzuhyMkKJmXzzOOf3wn1MhSath4l1uK4XZxLPzWOxFYkcJLa2zBHJ69-MV6zL5rrqtl/exec";
// Simulation parameters; must match backend Config.gs.
var CES_GAME_CONFIG = {
  "siteIds": [
    "G18",
    "G2",
    "G3",
    "G5",
    "B1",
    "UN",
    "B2",
    "PK",
    "UNE",
    "US",
    "EA",
    "LNE",
    "LS",
    "LN",
    "CE",
    "WE",
    "NEB",
    "EB",
    "WS",
    "WA",
    "SS",
    "SB",
    "NT",
    "NS"
  ],
  "pt": {
    "fee": 2400,
    "capacity": 20,
    "maxPerDay": 4
  },
  "cesAI": {
    "cost": 150000,
    "daily": 3000,
    "boost": 0.3
  },
  "labManagement": {
    "cost": 180000,
    "daily": 3500,
    "boost": 0.3,
    "pairedRevenue": 1.5
  },
  "missionMaxDays": 2,
  "smartBooking": {"revenueMultiplier": 1.1},
  "repairFeePerUnit": 300
};
