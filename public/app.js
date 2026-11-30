
const state = {
  language: "en-IN",
  mode: "patient",
  history: [],
  reminders: [],
  photoUrl: null
};

const $ = id => document.getElementById(id);

const messages = {
  "en-IN": "The photo is selected, but automatic label reading is not connected in this prototype. Please ask a pharmacist to help read the printed label. Do not guess the dose.",
  "hi-IN": "फोटो चुनी गई है, लेकिन इस प्रोटोटाइप में दवा का लेबल अपने आप पढ़ने की सुविधा उपलब्ध नहीं है। कृपया फार्मासिस्ट से मदद लें। खुराक का अनुमान न लगाएं।",
  "kn-IN": "ಫೋಟೋ ಆಯ್ಕೆಯಾಗಿದೆ. ಆದರೆ ಈ ಮಾದರಿಯಲ್ಲಿ ಔಷಧಿ ಲೇಬಲ್ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಓದುವ ಸೌಲಭ್ಯ ಇಲ್ಲ. ದಯವಿಟ್ಟು ಫಾರ್ಮಸಿಸ್ಟ್ ಸಹಾಯ ಪಡೆಯಿರಿ. ಔಷಧದ ಪ್ರಮಾಣವನ್ನು ಊಹಿಸಬೇಡಿ."
};

function switchTab(name) {
  document.querySelectorAll(".screen").forEach(section => {
    section.hidden = section.id !== name;
  });

  document.querySelectorAll(".tab").forEach(button => {
    button.classList.toggle("active", button.dataset.tab === name);
  });

  if (name === "history") renderHistory();
  if (name === "reminders") renderReminders();
}

document.querySelectorAll(".tab").forEach(button => {
  button.addEventListener("click", () => switchTab(button.dataset.tab));
});

$("language").addEventListener("change", event => {
  state.language = event.target.value;
  $("explanation").textContent = messages[state.language];
});

document.querySelectorAll(".mode").forEach(button => {
  button.addEventListener("click", () => {
    state.mode = button.dataset.mode;

    document.querySelectorAll(".mode").forEach(item => {
      item.classList.toggle("selected", item === button);
    });

    $("mode-help").textContent =
      state.mode === "patient"
        ? "Big text and a voice that reads the explanation aloud."
        : "Pharmacist mode: review printed label details with the patient and confirm instructions.";
  });
});

function choosePhoto(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please choose an image file.");
    return;
  }

  if (state.photoUrl) URL.revokeObjectURL(state.photoUrl);

  state.photoUrl = URL.createObjectURL(file);
  $("preview").src = state.photoUrl;
  $("preview-area").hidden = false;
  $("explanation").textContent = messages[state.language];
}

$("camera").addEventListener("change", choosePhoto);
$("gallery").addEventListener("change", choosePhoto);

$("remove").addEventListener("click", () => {
  if (state.photoUrl) URL.revokeObjectURL(state.photoUrl);

  state.photoUrl = null;
  $("preview").removeAttribute("src");
  $("preview-area").hidden = true;
  $("camera").value = "";
  $("gallery").value = "";
});

$("speak").addEventListener("click", () => {
  if (!("speechSynthesis" in window)) {
    alert("Voice playback is not supported in this browser.");
    return;
  }

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(
    $("explanation").textContent
  );

  utterance.lang = state.language;
  utterance.rate = 0.9;
  speechSynthesis.speak(utterance);
});

$("save").addEventListener("click", () => {
  state.history.unshift({
    text: $("explanation").textContent,
    language: $("language").selectedOptions[0].text,
    time: new Date().toLocaleString()
  });

  renderHistory();
  alert("Text note saved for this session. No photo was saved.");
});

function makeEntry(title, detail, onDelete) {
  const row = document.createElement("div");
  row.className = "entry";

  const content = document.createElement("div");
  const strong = document.createElement("strong");
  const small = document.createElement("small");

  strong.textContent = title;
  small.textContent = detail;

  content.append(strong, small);

  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "⌫";
  remove.setAttribute("aria-label", "Delete");
  remove.addEventListener("click", onDelete);

  row.append(content, remove);
  return row;
}

function renderHistory() {
  const list = $("history-list");
  list.replaceChildren();

  state.history.forEach((item, index) => {
    const row = makeEntry(
      "Medicine label note",
      `${item.language} · ${item.time}`,
      () => {
        state.history.splice(index, 1);
        renderHistory();
      }
    );

    const note = document.createElement("p");
    note.className = "warning";
    note.textContent = item.text;

    row.firstElementChild.append(note);
    list.append(row);
  });

  $("history-empty").hidden = state.history.length > 0;
}

$("add").addEventListener("click", () => {
  $("dialog").showModal();
});

$("cancel").addEventListener("click", () => {
  $("dialog").close();
});

$("reminder-form").addEventListener("submit", event => {
  event.preventDefault();

  const name = $("name").value.trim();
  if (!name) {
    $("name").focus();
    return;
  }

  state.reminders.push({
    name,
    time: $("time").value,
    repeat: $("repeat").value
  });

  $("reminder-form").reset();
  $("time").value = "08:00";
  $("dialog").close();

  renderReminders();
});

function renderReminders() {
  const list = $("reminder-list");
  list.replaceChildren();

  state.reminders.forEach((item, index) => {
    list.append(
      makeEntry(
        item.name,
        `${item.time} · ${item.repeat}`,
        () => {
          state.reminders.splice(index, 1);
          renderReminders();
        }
      )
    );
  });

  $("reminder-empty").hidden = state.reminders.length > 0;
}

renderHistory();
renderReminders();

window.addEventListener("beforeunload", () => {
  if (state.photoUrl) URL.revokeObjectURL(state.photoUrl);

  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
});
