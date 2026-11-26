const dateInput = document.querySelector("#entry-date");
const contentInput = document.querySelector("#entry-content");
const saveButton = document.querySelector("#save-button");
const deleteButton = document.querySelector("#delete-button");
const message = document.querySelector("#message");
const entryList = document.querySelector("#entry-list");
const emptyHistory = document.querySelector("#empty-history");
const backupButton = document.querySelector("#backup-button");
const restoreInput = document.querySelector("#restore-input");
const pwaStatus = document.querySelector("#pwa-status");
const storageKey = "my-diary-entries";

// 설치형 웹 앱(PWA)은 서비스 워커가 있어야 오프라인에서도 기본 화면을 열 수 있습니다.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./service-worker.js");
      await navigator.serviceWorker.ready;
      pwaStatus.textContent = "오프라인 사용 준비가 완료되었습니다.";
    } catch {
      pwaStatus.textContent = "오프라인 기능을 준비하지 못했습니다.";
    }
  });
} else {
  pwaStatus.textContent = "이 브라우저에서는 오프라인 기능을 지원하지 않습니다.";
}

// 날짜 입력칸에 오늘 날짜를 기본값으로 넣습니다.
dateInput.value = new Date().toISOString().slice(0, 10);

function getEntries() {
  return JSON.parse(localStorage.getItem(storageKey) ?? "{}");
}

function loadEntry() {
  const entry = getEntries()[dateInput.value];
  contentInput.value = entry ?? "";
  message.textContent = entry ? "저장된 기록을 불러왔습니다." : "";
  renderEntryList();
}

function renderEntryList() {
  const dates = Object.keys(getEntries()).sort().reverse();
  entryList.replaceChildren();
  emptyHistory.hidden = dates.length > 0;

  dates.forEach((date) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = date;
    button.classList.toggle("active", date === dateInput.value);
    button.addEventListener("click", () => {
      dateInput.value = date;
      loadEntry();
    });
    item.append(button);
    entryList.append(item);
  });
}

saveButton.addEventListener("click", () => {
  const date = dateInput.value;
  const content = contentInput.value.trim();

  if (!date || !content) {
    message.textContent = "날짜와 내용을 모두 입력해 주세요.";
    return;
  }

  // localStorage에는 문자열만 저장할 수 있으므로, 기존 기록을 불러와 객체로 바꿉니다.
  const entries = getEntries();

  // 날짜를 열쇠로 사용합니다. 같은 날짜에 다시 저장하면 해당 날짜의 기록이 수정됩니다.
  entries[date] = content;
  localStorage.setItem(storageKey, JSON.stringify(entries));

  message.textContent = `${date}의 기록을 저장했습니다.`;
  renderEntryList();
});

deleteButton.addEventListener("click", () => {
  const date = dateInput.value;
  const entries = getEntries();

  if (!entries[date]) {
    message.textContent = "삭제할 기록이 없습니다.";
    return;
  }

  if (!window.confirm(`${date}의 기록을 삭제할까요?`)) {
    return;
  }

  delete entries[date];
  localStorage.setItem(storageKey, JSON.stringify(entries));
  contentInput.value = "";
  message.textContent = `${date}의 기록을 삭제했습니다.`;
  renderEntryList();
});

backupButton.addEventListener("click", () => {
  const backupData = JSON.stringify(getEntries(), null, 2);
  const file = new Blob([backupData], { type: "application/json" });
  const downloadUrl = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = `my-diary-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(downloadUrl);
  message.textContent = "백업 파일을 내려받았습니다.";
});

restoreInput.addEventListener("change", async () => {
  const file = restoreInput.files[0];
  if (!file) return;

  try {
    const restoredEntries = JSON.parse(await file.text());
    const isValidBackup = Object.values(restoredEntries).every((entry) => typeof entry === "string");

    if (!restoredEntries || Array.isArray(restoredEntries) || !isValidBackup) {
      throw new Error("invalid backup");
    }

    if (!window.confirm("현재 기록을 백업 파일의 내용으로 교체할까요?")) {
      return;
    }

    localStorage.setItem(storageKey, JSON.stringify(restoredEntries));
    loadEntry();
    message.textContent = "백업 파일에서 기록을 복원했습니다.";
  } catch {
    message.textContent = "다이어리 백업 파일을 읽을 수 없습니다.";
  } finally {
    restoreInput.value = "";
  }
});

dateInput.addEventListener("change", loadEntry);
loadEntry();
