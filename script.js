
const language = document.getElementById("language");
const detail = document.getElementById("detail");
const messageBox = document.getElementById("message");
const statusBox = document.getElementById("status");
const locationStatus = document.getElementById("locationStatus");
const phoneInput = document.getElementById("phone");

let selectedCategory = "";
let currentLocation = null;
let locationIsCached = false;

// Load saved GPS location
try {
  const savedLocation = localStorage.getItem("mosaicLocation");

  if (savedLocation) {
    currentLocation = JSON.parse(savedLocation);

    if (
      currentLocation &&
      Number.isFinite(currentLocation.lat) &&
      Number.isFinite(currentLocation.lon)
    ) {
      locationIsCached = true;
    } else {
      currentLocation = null;
    }
  }
} catch (error) {
  currentLocation = null;
  locationIsCached = false;
}

// Main messages
const messages = {
  en: {
    safety: "I need help with a safety concern. Please contact me.",
    medical: "I need medical assistance. Please contact me.",
    transport: "I need transport assistance. Please contact me.",
    other: "I am facing an emergency. Please help me.",
    empty: "Select an emergency category.",
    wait: "Getting GPS location...",
    ready: "Location added successfully.",
    missing: "No location added.",
    fail: "Unable to get location. Check GPS permission and device location settings."
  },

  ta: {
    safety: "எனக்கு பாதுகாப்பு உதவி தேவை. தயவுசெய்து தொடர்பு கொள்ளுங்கள்.",
    medical: "எனக்கு மருத்துவ உதவி தேவை. தயவுசெய்து தொடர்பு கொள்ளுங்கள்.",
    transport: "எனக்கு பயண உதவி தேவை. தயவுசெய்து தொடர்பு கொள்ளுங்கள்.",
    other: "நான் அவசரநிலையில் இருக்கிறேன். எனக்கு உதவி தேவை.",
    empty: "முதலில் உதவி வகையைத் தேர்ந்தெடுக்கவும்.",
    wait: "GPS இருப்பிடத்தைப் பெறுகிறது...",
    ready: "இருப்பிடம் வெற்றிகரமாக சேர்க்கப்பட்டது.",
    missing: "இருப்பிடம் சேர்க்கப்படவில்லை.",
    fail: "இருப்பிடத்தைப் பெற முடியவில்லை. GPS அனுமதியைச் சரிபார்க்கவும்."
  }
};

// Category-specific details
const helpOptions = {
  safety: [
    { value: "following", en: "Someone may be following me", ta: "யாரோ என்னைப் பின்தொடர்கிறார்கள்" },
    { value: "unsafe", en: "I feel unsafe", ta: "நான் பாதுகாப்பற்ற நிலையில் உணர்கிறேன்" },
    { value: "harassment", en: "I am being harassed", ta: "நான் துன்புறுத்தப்படுகிறேன்" },
    { value: "threat", en: "I am facing a threat", ta: "எனக்கு அச்சுறுத்தல் உள்ளது" }
  ],

  medical: [
    { value: "palpitations", en: "Palpitations / Fast heartbeat", ta: "இதயத் துடிப்பு அதிகரித்தல்" },
    { value: "accident", en: "Accident / Injury", ta: "விபத்து / காயம்" },
    { value: "chestpain", en: "Chest pain", ta: "மார்பு வலி" },
    { value: "breathing", en: "Breathing difficulty", ta: "மூச்சுத் திணறல்" },
    { value: "bodypain", en: "Severe body pain", ta: "கடுமையான உடல் வலி" },
    { value: "dizziness", en: "Dizziness / Fainting", ta: "தலைச்சுற்றல் / மயக்கம்" },
    { value: "bleeding", en: "Bleeding", ta: "இரத்தப்போக்கு" },
    { value: "othermedical", en: "Other medical emergency", ta: "பிற மருத்துவ அவசரநிலை" }
  ],

  transport: [
    { value: "puncture", en: "Vehicle puncture", ta: "வாகன டயர் பஞ்சர்" },
    { value: "breakdown", en: "Vehicle breakdown", ta: "வாகனம் பழுதடைந்துவிட்டது" },
    { value: "stopped", en: "Vehicle stopped midway", ta: "வாகனம் பாதியில் நின்றுவிட்டது" },
    { value: "nobus", en: "No bus / Public transport unavailable", ta: "பேருந்து கிடைக்கவில்லை" },
    { value: "caraccident", en: "Car accident", ta: "கார் விபத்து" },
    { value: "fuel", en: "Fuel empty", ta: "வாகனத்தில் எரிபொருள் இல்லை" },
    { value: "stranded", en: "Stranded during travel", ta: "பயணத்தின் போது வழியில் சிக்கியுள்ளேன்" },
    { value: "othertransport", en: "Other transport problem", ta: "பிற போக்குவரத்து பிரச்சினை" }
  ],

  other: [
    { value: "police", en: "Police assistance needed", ta: "காவல்துறை உதவி தேவை" },
    { value: "fire", en: "Fire emergency", ta: "தீ விபத்து அவசரநிலை" },
    { value: "natural", en: "Natural disaster", ta: "இயற்கை பேரிடர்" },
    { value: "roadaccident", en: "Road accident", ta: "சாலை விபத்து" },
    { value: "personal", en: "Personal emergency", ta: "தனிப்பட்ட அவசரநிலை" },
    { value: "otheremergency", en: "Other emergency", ta: "பிற அவசரநிலை" }
  ]
};

// Detail messages
const detailMessages = {
  following: ["Someone may be following me.", "யாரோ என்னைப் பின்தொடர்கிறார்கள்."],
  unsafe: ["I feel unsafe.", "நான் பாதுகாப்பற்ற நிலையில் உணர்கிறேன்."],
  harassment: ["I am being harassed.", "நான் துன்புறுத்தப்படுகிறேன்."],
  threat: ["I am facing a threat.", "எனக்கு அச்சுறுத்தல் உள்ளது."],

  palpitations: ["I am experiencing palpitations or a fast heartbeat.", "எனக்கு இதயத் துடிப்பு அதிகமாக உள்ளது."],
  accident: ["I have been involved in an accident or suffered an injury.", "எனக்கு விபத்து ஏற்பட்டுள்ளது அல்லது காயம் ஏற்பட்டுள்ளது."],
  chestpain: ["I am experiencing chest pain.", "எனக்கு மார்பு வலி உள்ளது."],
  breathing: ["I am having difficulty breathing.", "எனக்கு மூச்சுத் திணறல் உள்ளது."],
  bodypain: ["I am experiencing severe body pain.", "எனக்கு கடுமையான உடல் வலி உள்ளது."],
  dizziness: ["I am experiencing dizziness or fainting.", "எனக்கு தலைச்சுற்றல் அல்லது மயக்கம் ஏற்படுகிறது."],
  bleeding: ["I have bleeding and need medical assistance.", "எனக்கு இரத்தப்போக்கு உள்ளது. மருத்துவ உதவி தேவை."],
  othermedical: ["I have another medical emergency.", "எனக்கு வேறு மருத்துவ அவசரநிலை உள்ளது."],

  puncture: ["My vehicle has a punctured tyre.", "எனது வாகனத்தின் டயர் பஞ்சராகிவிட்டது."],
  breakdown: ["My vehicle has broken down.", "எனது வாகனம் பழுதடைந்துவிட்டது."],
  stopped: ["My vehicle stopped midway during the journey.", "எனது வாகனம் பயணத்தின் பாதியில் நின்றுவிட்டது."],
  nobus: ["I cannot find a bus or public transport.", "எனக்கு பேருந்து அல்லது பொதுப் போக்குவரத்து கிடைக்கவில்லை."],
  caraccident: ["I have witnessed or been involved in a car accident.", "கார் விபத்து ஏற்பட்டுள்ளது."],
  fuel: ["My vehicle has run out of fuel.", "எனது வாகனத்தில் எரிபொருள் தீர்ந்துவிட்டது."],
  stranded: ["I am stranded during my journey.", "நான் பயணத்தின் போது வழியில் சிக்கியுள்ளேன்."],
  othertransport: ["I have another transport problem.", "எனக்கு வேறு போக்குவரத்து பிரச்சினை உள்ளது."],

  police: ["I need police assistance.", "எனக்கு காவல்துறை உதவி தேவை."],
  fire: ["There is a fire emergency.", "இங்கு தீ விபத்து ஏற்பட்டுள்ளது."],
  natural: ["I need assistance due to a natural disaster.", "இயற்கை பேரிடர் காரணமாக எனக்கு உதவி தேவை."],
  roadaccident: ["There is a road accident.", "சாலை விபத்து ஏற்பட்டுள்ளது."],
  personal: ["I am facing a personal emergency.", "நான் தனிப்பட்ட அவசரநிலையில் இருக்கிறேன்."],
  otheremergency: ["I am facing another emergency.", "நான் வேறு அவசரநிலையை எதிர்கொள்கிறேன்."]
};

function currentText() {
  return messages[language.value] || messages.en;
}

// Update details
function updateHelpOptions(category, keepSelection = false) {
  if (!detail) return;

  const oldValue = keepSelection ? detail.value : "";
  const options = helpOptions[category] || [];
  const lang = language.value === "ta" ? "ta" : "en";

  detail.innerHTML = "";

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent =
    lang === "ta" ? "விவரத்தைத் தேர்ந்தெடுக்கவும்" : "Choose a detail";

  detail.appendChild(placeholder);

  options.forEach(option => {
    const item = document.createElement("option");
    item.value = option.value;
    item.textContent = option[lang];
    detail.appendChild(item);
  });

  detail.value = options.some(option => option.value === oldValue)
    ? oldValue
    : "";
}

// Category selection
document.querySelectorAll("#categories button").forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.kind;

    document.querySelectorAll("#categories button")
      .forEach(item => item.classList.remove("selected"));

    button.classList.add("selected");

    updateHelpOptions(selectedCategory);
    messageBox.textContent = "";
    statusBox.textContent = "";
  });
});

// Get GPS location
document.getElementById("getLocation").addEventListener("click", () => {
  const text = currentText();

  if (!navigator.geolocation) {
    locationStatus.textContent = text.fail;
    return;
  }

  if (!window.isSecureContext) {
    locationStatus.textContent = "Location requires HTTPS or localhost.";
    return;
  }

  locationStatus.textContent = text.wait;

  navigator.geolocation.getCurrentPosition(
    position => {
      currentLocation = {
        lat: position.coords.latitude,
        lon: position.coords.longitude,
        accuracy: Math.round(position.coords.accuracy)
      };

      locationIsCached = false;

      try {
        localStorage.setItem("mosaicLocation", JSON.stringify(currentLocation));
      } catch (error) {
        console.error("Location storage error:", error);
      }

      locationStatus.textContent =
        text.ready + " Accuracy: " + currentLocation.accuracy + " metres.";

      statusBox.textContent = "GPS location received.";
    },

    error => {
      if (error.code === 1) {
        locationStatus.textContent = "Location permission denied. Allow location access.";
      } else if (error.code === 2) {
        locationStatus.textContent = "Location unavailable. Check device GPS settings.";
      } else {
        locationStatus.textContent = text.fail;
      }
    },

    {
      enableHighAccuracy: true,
      timeout: 30000,
      maximumAge: 0
    }
  );
});

// Generate emergency message
function generateMessage() {
  const text = currentText();

  if (!selectedCategory) {
    messageBox.textContent = text.empty;
    return false;
  }

  let finalMessage = text[selectedCategory];

  if (detail.value && detailMessages[detail.value]) {
    const langIndex = language.value === "ta" ? 1 : 0;
    finalMessage += " " + detailMessages[detail.value][langIndex];
  }

  if (currentLocation) {
    const lat = currentLocation.lat;
    const lon = currentLocation.lon;

    finalMessage +=
      "\n\n" + (locationIsCached
        ? "Last saved GPS Location (may not be current):"
        : "Current GPS Location:") +
      "\nLatitude: " + lat +
      "\nLongitude: " + lon +
      "\nAccuracy: " + currentLocation.accuracy + " metres" +
      "\nGoogle Maps: https://maps.google.com/?q=" + lat + "," + lon;
  } else {
    finalMessage += "\n" + text.missing;
  }

  messageBox.textContent = finalMessage;
  statusBox.textContent = "Emergency message prepared.";

  return true;
}

document.getElementById("generate")
  .addEventListener("click", generateMessage);

// Copy message with fallback
document.getElementById("copy").addEventListener("click", async () => {
  if (!generateMessage()) return;

  const message = messageBox.textContent;

  try {
    await navigator.clipboard.writeText(message);
    statusBox.textContent = "Message copied successfully.";
  } catch (error) {
    statusBox.textContent =
      "Automatic copy unavailable. Select and copy the message manually.";
  }
});

// Open SMS application with laptop fallback
document.getElementById("sms").addEventListener("click", async () => {
  const phone = phoneInput.value.trim();
  const digits = phone.replace(/\D/g, "");

  if (digits.length < 10 || digits.length > 15) {
    statusBox.textContent = "Enter a valid phone number.";
    return;
  }

  if (!generateMessage()) return;

  const message = messageBox.textContent;

  const smsLink =
    "sms:" + digits + "?body=" + encodeURIComponent(message);

  // On desktop, prepare a copyable message as a fallback.
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (!isMobile) {
    try {
      await navigator.clipboard.writeText(message);
      statusBox.textContent =
        "Message copied. Laptop has no guaranteed SMS handler. Test Open SMS on your mobile phone.";
    } catch (error) {
      statusBox.textContent =
        "SMS may not open on laptop. Please copy the message manually and test on your phone.";
    }
    return;
  }

  // On mobile, open the SMS composer.
  statusBox.textContent = "Opening SMS application...";

  window.location.href = smsLink;
});

// Discreet display
document.getElementById("discreet").addEventListener("click", event => {
  document.body.classList.toggle("discreet");

  const enabled = document.body.classList.contains("discreet");

  event.currentTarget.textContent =
    enabled ? "Discreet Display: On" : "Discreet Display: Off";
});

// Language change
language.addEventListener("change", () => {
  const text = currentText();

  if (selectedCategory) {
    updateHelpOptions(selectedCategory, true);
  }

  locationStatus.textContent = currentLocation
    ? text.ready + " Accuracy: " + currentLocation.accuracy + " metres."
    : text.missing;
});

console.log("MOSAIC GPS, Emergency and SMS features loaded!");

// Register Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then(() => {
        console.log("MOSAIC Offline Support Enabled!");
      })
      .catch(error => {
        console.error("Service Worker Error:", error);
      });
  });
}
