
const language = document.getElementById("language");
const detail = document.getElementById("detail");
const messageBox = document.getElementById("message");
const statusBox = document.getElementById("status");
const locationStatus = document.getElementById("locationStatus");
const phoneInput = document.getElementById("phone");

let selectedCategory = "";
let currentLocation = null;
let locationIsCached = false;
try {
  const savedLocation = localStorage.getItem("mosaicLocation");

  if (savedLocation) {
    currentLocation = JSON.parse(savedLocation);
    locationIsCached = true;
  }
} catch (error) {
  currentLocation = null;
}

const messages = {
  en: {
    safety: "I need help with a safety concern. Please contact me.",
    medical: "I need medical assistance. Please contact me.",
    transport: "I need transport assistance. Please contact me.",
    other: "I am facing an emergency. Please help me.",
    following: "Someone may be following me.",
    unwell: "I am feeling unwell.",
    stranded: "I am stranded and need assistance.",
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
    following: "யாரோ என்னைப் பின்தொடர்கிறார்கள்.",
    unwell: "எனக்கு உடல்நிலை சரியில்லை.",
    stranded: "நான் வழியில் சிக்கியுள்ளேன்.",
    empty: "முதலில் உதவி வகையைத் தேர்ந்தெடுக்கவும்.",
    wait: "GPS இருப்பிடத்தைப் பெறுகிறது...",
    ready: "இருப்பிடம் வெற்றிகரமாக சேர்க்கப்பட்டது.",
    missing: "இருப்பிடம் சேர்க்கப்படவில்லை.",
    fail: "இருப்பிடத்தைப் பெற முடியவில்லை. GPS அனுமதியைச் சரிபார்க்கவும்."
  }
};

function currentText() {
  return messages[language.value] || messages.en;
}

// Emergency category selection
document.querySelectorAll("#categories button").forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.kind;

    document.querySelectorAll("#categories button")
      .forEach(item => item.classList.remove("selected"));

    button.classList.add("selected");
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
    locationStatus.textContent =
      "Location requires HTTPS or localhost.";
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
      localStorage.setItem(
  "mosaicLocation",
  JSON.stringify(currentLocation)
);

      locationStatus.textContent =
        text.ready + " Accuracy: " +
        currentLocation.accuracy + " metres.";

      statusBox.textContent = "GPS location received.";
    },

    error => {
      currentLocation = null;

      if (error.code === 1) {
        locationStatus.textContent =
          "Location permission denied. Allow location access.";
      } else if (error.code === 2) {
        locationStatus.textContent =
          "Location unavailable. Check device GPS settings.";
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

  if (detail.value && text[detail.value]) {
    finalMessage += " " + text[detail.value];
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

// Copy message
document.getElementById("copy").addEventListener("click", async () => {
  const message = messageBox.textContent;

  try {
    await navigator.clipboard.writeText(message);
    statusBox.textContent = "Message copied successfully.";
  } catch (error) {
    statusBox.textContent =
      "Copy unavailable. Please select and copy the message manually.";
  }
});

// Open SMS application
document.getElementById("sms").addEventListener("click", () => {
  const phone = phoneInput.value.trim();
  const digits = phone.replace(/\D/g, "");

  if (digits.length < 10 || digits.length > 15) {
    statusBox.textContent = "Enter a valid phone number.";
    return;
  }

  if (!generateMessage()) return;

  const message = messageBox.textContent;

  window.location.href =
    "sms:" + phone + "?body=" + encodeURIComponent(message);
});

// Discreet display
document.getElementById("discreet").addEventListener("click", event => {
  document.body.classList.toggle("discreet");

  const enabled = document.body.classList.contains("discreet");

  event.currentTarget.textContent =
    enabled ? "Discreet Display: On" : "Discreet Display: Off";
});

// Update location status when language changes
language.addEventListener("change", () => {
  const text = currentText();

  locationStatus.textContent = currentLocation
    ? text.ready + " Accuracy: " + currentLocation.accuracy + " metres."
    : text.missing;
});

console.log("MOSAIC GPS and SMS features loaded!");
// Register Service Worker for Offline Support

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then(() => {
        console.log("MOSAIC Offline Support Enabled!");
      })
      .catch((error) => {
        console.error("Service Worker Error:", error);
      });
  });
}