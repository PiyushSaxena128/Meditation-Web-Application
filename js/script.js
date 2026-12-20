
document.addEventListener("DOMContentLoaded", function () {

    // Login Elements

    const loginSection = document.getElementById("loginSection");
    const appSection = document.getElementById("appSection");

    const loginForm = document.getElementById("loginForm");
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");

    const welcomeUser = document.getElementById("welcomeUser");
    const logoutBtn = document.getElementById("logoutBtn");

    // Navigation Elements

    const pageSections = document.querySelectorAll(".page-section");
    const navigationLinks = document.querySelectorAll("[data-page]");

    // Timer Elements

    const timerDisplay = document.getElementById("timerDisplay");
    const startPauseBtn = document.getElementById("startPauseBtn");
    const stopBtn = document.getElementById("stopBtn");
    const resetBtn = document.getElementById("resetBtn");
    const saveBtn = document.getElementById("saveBtn");

    const timerMessage = document.getElementById("timerMessage");

    // Music Elements

    const musicToggleBtn = document.getElementById("musicToggleBtn");
    const meditationAudio = document.getElementById("meditationAudio");

    // History Elements

    const historyList = document.getElementById("historyList");
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");

    // Feedback Elements

    const feedbackForm = document.getElementById("feedbackForm");
    const feedbackMessage = document.getElementById("feedbackMessage");
    const feedbackList = document.getElementById("feedbackList");
    const feedbackStatus = document.getElementById("feedbackStatus");


    // Global Variables

    let currentUser = "";

    let timerInterval = null;
    let elapsedMilliseconds = 0;
    let timerStartedAt = null;
    let isTimerRunning = false;

    let isMusicPlaying = false;


    // Storage Key

    function userStorageKey(type) {
        return type + "_" + currentUser;
    }


    // Login Function

    function showApplication(username) {

        currentUser = username;

        welcomeUser.textContent = "Hello, " + username;

        loginSection.classList.add("hidden");
        appSection.classList.remove("hidden");

        showPage("homeSection");

        renderHistory();
        renderFeedback();

    }


    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        if (!username || !password) {
            return;
        }

        localStorage.setItem("loggedInUser", username);

        showApplication(username);

        loginForm.reset();

    });


    // Logout Function

    logoutBtn.addEventListener("click", function () {

        stopMusic();
        pauseTimer();

        localStorage.removeItem("loggedInUser");

        appSection.classList.add("hidden");
        loginSection.classList.remove("hidden");

        currentUser = "";

        elapsedMilliseconds = 0;

        updateTimerDisplay();
        updateTimerButtons();

    });


    // Navigation Function

    function showPage(pageId) {

        // Stop music when leaving Timer page

        if (pageId !== "timerSection") {
            stopMusic();
        }

        pageSections.forEach(function (section) {

            section.classList.toggle(
                "hidden",
                section.id !== pageId
            );

        });

        document.querySelectorAll(".nav-link").forEach(function (link) {

            link.classList.toggle(
                "active",
                link.dataset.page === pageId
            );

        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    navigationLinks.forEach(function (link) {

        link.addEventListener("click", function (event) {

            event.preventDefault();

            const targetPage = this.dataset.page;

            showPage(targetPage);

        });

    });


    // Timer Functions

    function formatTime(milliseconds) {

        const totalSeconds = Math.floor(milliseconds / 1000);

        const hours = Math.floor(totalSeconds / 3600);

        const minutes = Math.floor(
            (totalSeconds % 3600) / 60
        );

        const seconds = totalSeconds % 60;

        return [hours, minutes, seconds]
            .map(function (value) {
                return String(value).padStart(2, "0");
            })
            .join(":");

    }


    function getCurrentElapsed() {

        if (isTimerRunning && timerStartedAt !== null) {

            return elapsedMilliseconds +
                (Date.now() - timerStartedAt);

        }

        return elapsedMilliseconds;

    }


    function updateTimerDisplay() {

        timerDisplay.textContent = formatTime(
            getCurrentElapsed()
        );

    }


    function updateTimerButtons() {

        startPauseBtn.textContent = isTimerRunning
            ? "Pause"
            : (elapsedMilliseconds > 0 ? "Resume" : "Start");

        stopBtn.disabled =
            elapsedMilliseconds === 0 && !isTimerRunning;

        resetBtn.disabled =
            elapsedMilliseconds === 0 && !isTimerRunning;

        saveBtn.disabled =
            elapsedMilliseconds === 0 || isTimerRunning;

    }


    function startTimer() {

        if (isTimerRunning) {
            return;
        }

        isTimerRunning = true;

        timerStartedAt = Date.now();

        timerInterval = setInterval(function () {

            updateTimerDisplay();
            updateTimerButtons();

        }, 200);

        timerMessage.textContent =
            "Your meditation session is in progress.";

        updateTimerButtons();

    }


    function pauseTimer() {

        if (!isTimerRunning) {
            return;
        }

        elapsedMilliseconds = getCurrentElapsed();

        isTimerRunning = false;

        timerStartedAt = null;

        clearInterval(timerInterval);

        timerInterval = null;

        updateTimerDisplay();
        updateTimerButtons();

        timerMessage.textContent =
            "Timer paused. Resume whenever you are ready.";

    }


    startPauseBtn.addEventListener("click", function () {

        if (isTimerRunning) {
            pauseTimer();
        } else {
            startTimer();
        }

    });


    stopBtn.addEventListener("click", function () {

        if (isTimerRunning) {
            pauseTimer();
        }

        timerMessage.textContent =
            "Session stopped. You can save or reset it.";

        updateTimerButtons();

    });


    resetBtn.addEventListener("click", function () {

        pauseTimer();

        elapsedMilliseconds = 0;
        timerStartedAt = null;

        updateTimerDisplay();
        updateTimerButtons();

        timerMessage.textContent =
            "Timer reset. Start a fresh session whenever you like.";

    });


    // Save Meditation Session

    saveBtn.addEventListener("click", function () {

        if (
            !currentUser ||
            isTimerRunning ||
            elapsedMilliseconds <= 0
        ) {
            return;
        }

        const sessions = JSON.parse(
            localStorage.getItem(userStorageKey("history")) || "[]"
        );

        sessions.unshift({

            duration: elapsedMilliseconds,
            date: new Date().toLocaleString()

        });

        localStorage.setItem(
            userStorageKey("history"),
            JSON.stringify(sessions)
        );

        renderHistory();

        timerMessage.textContent =
            "Your meditation session has been saved.";

        elapsedMilliseconds = 0;
        timerStartedAt = null;

        updateTimerDisplay();
        updateTimerButtons();

    });

    // MEDITATION MUSIC FUNCTIONS

    function stopMusic() {

        if (!meditationAudio) {
            return;
        }

        meditationAudio.pause();

        meditationAudio.currentTime = 0;

        isMusicPlaying = false;

        musicToggleBtn.textContent = "▶ Play Music";

    }


    musicToggleBtn.addEventListener("click", function () {

        // Music can only play on Timer page.

        const timerIsVisible =
            !document.getElementById("timerSection")
                .classList.contains("hidden");

        if (!timerIsVisible) {

            stopMusic();

            return;

        }


        // Pause Music

        if (isMusicPlaying) {

            meditationAudio.pause();

            isMusicPlaying = false;

            musicToggleBtn.textContent = "▶ Play Music";

            return;

        }


        // Play Music

        meditationAudio.play()

            .then(function () {

                isMusicPlaying = true;

                musicToggleBtn.textContent = "Ⅱ Pause Music";

            })

            .catch(function (error) {

                isMusicPlaying = false;

                musicToggleBtn.textContent = "▶ Play Music";

                timerMessage.textContent =
                    "Music could not be played. Check your MP3 file.";

                console.log(error);

            });

    });


    meditationAudio.addEventListener("ended", function () {

        isMusicPlaying = false;

        musicToggleBtn.textContent = "▶ Play Music";

    });

    // HISTORY FUNCTIONS

    function renderHistory() {

        if (!currentUser) {
            return;
        }

        const sessions = JSON.parse(
            localStorage.getItem(userStorageKey("history")) || "[]"
        );

        historyList.innerHTML = "";

        if (sessions.length === 0) {

            historyList.innerHTML =
                '<p class="empty-state">No sessions saved yet.</p>';

            return;

        }


        sessions.forEach(function (session, index) {

            const row = document.createElement("div");

            row.className = "history-row";


            const details = document.createElement("div");

            const title = document.createElement("strong");

            title.textContent =
                "Meditation Session " + (sessions.length - index);

            const date = document.createElement("small");

            date.textContent = session.date;

            details.appendChild(title);
            details.appendChild(date);


            const duration = document.createElement("span");

            duration.className = "history-duration";

            duration.textContent = formatTime(session.duration);


            row.appendChild(details);
            row.appendChild(duration);

            historyList.appendChild(row);

        });

    }


    clearHistoryBtn.addEventListener("click", function () {

        if (!currentUser) {
            return;
        }

        if (confirm("Are you sure you want to clear your history?")) {

            localStorage.removeItem(userStorageKey("history"));

            renderHistory();

        }

    });

    // FEEDBACK FUNCTIONS

    function renderFeedback() {

        if (!currentUser) {
            return;
        }

        const feedbackItems = JSON.parse(
            localStorage.getItem(userStorageKey("feedback")) || "[]"
        );

        feedbackList.innerHTML = "";

        if (feedbackItems.length === 0) {

            feedbackList.innerHTML =
                '<p class="empty-state">Your submitted feedback will appear here.</p>';

            return;

        }


        feedbackItems.forEach(function (item) {

            const wrapper = document.createElement("div");

            wrapper.className = "feedback-item";


            const message = document.createElement("p");

            message.textContent = item.message;


            const date = document.createElement("small");

            date.textContent = item.date;


            wrapper.appendChild(message);
            wrapper.appendChild(date);

            feedbackList.appendChild(wrapper);

        });

    }


    feedbackForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!currentUser) {
            return;
        }

        const message = feedbackMessage.value.trim();

        if (!message) {
            return;
        }

        const feedbackItems = JSON.parse(
            localStorage.getItem(userStorageKey("feedback")) || "[]"
        );

        feedbackItems.unshift({

            message: message,
            date: new Date().toLocaleString()

        });

        localStorage.setItem(
            userStorageKey("feedback"),
            JSON.stringify(feedbackItems)
        );

        feedbackForm.reset();

        feedbackStatus.textContent =
            "Thank you! Your feedback has been saved.";

        renderFeedback();

    });


    // Restore Login Session

    const savedUser = localStorage.getItem("loggedInUser");

    if (savedUser) {

        showApplication(savedUser);

    } else {

        loginSection.classList.remove("hidden");

        appSection.classList.add("hidden");

    }


    updateTimerDisplay();

    updateTimerButtons();

});
