
/* =====================================
   STUDYSPACE
   TASK MANAGER + INDEPENDENT TIMERS
===================================== */


/* =====================================
   1. GET HTML ELEMENTS
===================================== */

const taskForm = document.getElementById("task-form");
const taskTitle = document.getElementById("task-title");
const taskDate = document.getElementById("task-date");
const taskPriority = document.getElementById("task-priority");

const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const addTaskButton = document.getElementById("add-task-button");

const focusTask = document.getElementById("focus-task");

const timerDisplay = document.getElementById("timer-display");
const timerStatus = document.getElementById("timer-status");
const timerStartButton = document.getElementById("timer-start");
const timerResetButton = document.getElementById("timer-reset");
const timerModeButtons = document.querySelectorAll(".timer-mode");


/* =====================================
   2. LOAD SAVED DATA
===================================== */

function loadData(key, fallback) {

    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch (error) {
        return fallback;
    }

}

let tasks = loadData("studyspace-tasks", []);
let taskProgress = loadData("studyspace-progress", {});

let editingTaskId = null;


/* =====================================
   3. SAVE TASKS AND PROGRESS
===================================== */

function saveTasks() {

    localStorage.setItem(
        "studyspace-tasks",
        JSON.stringify(tasks)
    );

}

function saveProgress() {

    localStorage.setItem(
        "studyspace-progress",
        JSON.stringify(taskProgress)
    );

}


/* =====================================
   4. FORMAT DUE DATES
===================================== */

function formatDate(dateString) {

    if (!dateString) {
        return "No due date";
    }

    const [year, month, day] = dateString.split("-");

    const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    return "Due " + date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


/* =====================================
   5. DISPLAY TASKS
===================================== */

function displayTasks() {

    taskList.innerHTML = "";

    const priorities = ["High", "Medium", "Low"];

    if (tasks.length === 0) {

        taskList.innerHTML = `
            <div class="empty-state">
                <span>✧</span>
                <h3>Your space is waiting.</h3>
                <p>Add a task to begin your journey.</p>
            </div>
        `;

        taskCount.textContent = "0 tasks";

        updateFocusTaskOptions();

        return;
    }

    taskCount.textContent =
        tasks.length + (tasks.length === 1 ? " task" : " tasks");


    priorities.forEach(priority => {

        const priorityTasks = tasks.filter(
            task => task.priority === priority
        );

        if (priorityTasks.length === 0) {
            return;
        }

        const group = document.createElement("div");
        group.className = "task-group";

        const heading = document.createElement("h3");
        heading.className = "priority-heading " + priority.toLowerCase();
        heading.textContent = priority + " priority";

        group.appendChild(heading);


        priorityTasks.forEach(task => {

            const progress = taskProgress[task.id] ?? 0;

            const card = document.createElement("div");
            card.className = "task-card";

            const main = document.createElement("div");
            main.className = "task-card-main";

            const title = document.createElement("h3");
            title.className = "task-title";
            title.textContent = task.title;

            const date = document.createElement("p");
            date.className = "task-date";
            date.textContent = formatDate(task.date);


            // PROGRESS

            const progressSection = document.createElement("div");
            progressSection.className = "task-progress";

            const progressTop = document.createElement("div");
            progressTop.className = "progress-top";

            const progressLabel = document.createElement("label");
            progressLabel.textContent = "YOUR PROGRESS";

            const progressInput = document.createElement("input");
            progressInput.type = "number";
            progressInput.min = "0";
            progressInput.max = "100";
            progressInput.value = progress;
            progressInput.className = "progress-number";
            progressInput.dataset.id = task.id;

            progressInput.setAttribute(
                "aria-label",
                "Task progress percentage"
            );

            progressTop.append(progressLabel, progressInput);

            const progressTrack = document.createElement("div");
            progressTrack.className = "progress-track";

            const progressFill = document.createElement("div");
            progressFill.className = "progress-fill";
            progressFill.style.width = progress + "%";

            progressTrack.appendChild(progressFill);

            progressSection.append(progressTop, progressTrack);

            main.append(title, date, progressSection);


            // TASK ACTIONS

            const actions = document.createElement("div");
            actions.className = "task-card-actions";

            const badge = document.createElement("span");
            badge.className =
                "priority-badge " + task.priority.toLowerCase();

            badge.textContent = task.priority;

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "task-edit";
            editButton.textContent = "✎";
            editButton.dataset.id = task.id;
            editButton.setAttribute("aria-label", "Edit task");

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "task-delete";
            deleteButton.textContent = "×";
            deleteButton.dataset.id = task.id;
            deleteButton.setAttribute("aria-label", "Delete task");

            actions.append(badge, editButton, deleteButton);

            card.append(main, actions);

            group.appendChild(card);

        });

        taskList.appendChild(group);

    });

    updateFocusTaskOptions();

}


/* =====================================
   6. ADD AND EDIT TASKS
===================================== */

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) {
        return;
    }

    if (editingTaskId !== null) {

        const task = tasks.find(
            item => item.id === editingTaskId
        );

        if (task) {

            task.title = title;
            task.date = taskDate.value;
            task.priority = taskPriority.value;

        }

        editingTaskId = null;

        addTaskButton.textContent = "+ Add task";

    } else {

        const newTask = {

            id: Date.now().toString() +
                Math.random().toString(16).slice(2),

            title: title,
            date: taskDate.value,
            priority: taskPriority.value

        };

        tasks.push(newTask);

    }

    saveTasks();

    taskForm.reset();

    taskPriority.value = "Medium";

    displayTasks();

});


/* =====================================
   7. EDIT AND DELETE TASKS
===================================== */

taskList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-id]");

    if (!button) {
        return;
    }

    const taskId = button.dataset.id;


    // EDIT TASK

    if (button.classList.contains("task-edit")) {

        const task = tasks.find(
            item => item.id === taskId
        );

        if (!task) {
            return;
        }

        taskTitle.value = task.title;
        taskDate.value = task.date;
        taskPriority.value = task.priority;

        editingTaskId = taskId;

        addTaskButton.textContent = "Save changes";

        taskTitle.focus();

        taskForm.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }


    // DELETE TASK

    if (button.classList.contains("task-delete")) {

        tasks = tasks.filter(
            item => item.id !== taskId
        );

        delete taskProgress[taskId];

        if (editingTaskId === taskId) {

            editingTaskId = null;

            taskForm.reset();

            taskPriority.value = "Medium";

            addTaskButton.textContent = "+ Add task";

        }

        saveTasks();
        saveProgress();

        displayTasks();

    }

});


/* =====================================
   8. UPDATE TASK PROGRESS
===================================== */

function updateProgress(input) {

    let progress = Number(input.value);

    if (input.value === "" || !Number.isFinite(progress)) {
        progress = 0;
    }

    progress = Math.round(
        Math.max(0, Math.min(100, progress))
    );

    taskProgress[input.dataset.id] = progress;

    const card = input.closest(".task-card");

    if (card) {

        card.querySelector(".progress-fill").style.width =
            progress + "%";

    }

    saveProgress();

}


taskList.addEventListener("input", function(event) {

    if (!event.target.classList.contains("progress-number")) {
        return;
    }

    updateProgress(event.target);

});


taskList.addEventListener("change", function(event) {

    if (!event.target.classList.contains("progress-number")) {
        return;
    }

    updateProgress(event.target);

    event.target.value =
        taskProgress[event.target.dataset.id];

});


/* =====================================
   9. UPDATE FOCUS TASK DROPDOWN
===================================== */

function updateFocusTaskOptions() {

    const previousSelection = focusTask.value;

    focusTask.innerHTML = "";

    const placeholder = document.createElement("option");

    placeholder.value = "";
    placeholder.textContent = "Choose a task";

    focusTask.appendChild(placeholder);


    tasks.forEach(task => {

        const option = document.createElement("option");

        option.value = task.id;
        option.textContent = task.title;

        focusTask.appendChild(option);

    });


    const selectionStillExists = tasks.some(
        task => task.id === previousSelection
    );

    if (selectionStillExists) {
        focusTask.value = previousSelection;
    }

}


/* =====================================
   10. INDEPENDENT TIMER SETTINGS
===================================== */

const timerDurations = {

    study: 25 * 60,
    break: 5 * 60

};

const TIMER_KEY = "studyspace-timers";

let currentMode = "study";

let timerInterval = null;


const defaultTimers = {

    study: {
        elapsed: 0,
        running: false,
        startedAt: null
    },

    break: {
        elapsed: 0,
        running: false,
        startedAt: null
    }

};


let timers = loadData(TIMER_KEY, defaultTimers);


// Make sure both timers exist and have valid values.

["study", "break"].forEach(mode => {

    if (!timers[mode]) {

        timers[mode] = {
            elapsed: 0,
            running: false,
            startedAt: null
        };

    }

    timers[mode].elapsed = Math.max(
        0,
        Math.min(
            Number(timers[mode].elapsed) || 0,
            timerDurations[mode]
        )
    );

    // Both timers resume in paused mode after refresh.

    timers[mode].running = false;
    timers[mode].startedAt = null;

});


/* =====================================
   11. SAVE AND DISPLAY TIMERS
===================================== */

function saveTimers() {

    localStorage.setItem(
        TIMER_KEY,
        JSON.stringify(timers)
    );

}


function formatTimer(seconds) {

    const minutes = Math.floor(seconds / 60);
    const secondsLeft = seconds % 60;

    return (

        String(minutes).padStart(2, "0") +
        ":" +
        String(secondsLeft).padStart(2, "0")

    );

}


function updateTimerDisplay() {

    timerDisplay.textContent = formatTimer(
        timers[currentMode].elapsed
    );

}


function stopTimerInterval() {

    if (timerInterval !== null) {

        clearInterval(timerInterval);

        timerInterval = null;

    }

}


/* =====================================
   12. TIMER ENGINE
===================================== */

function runTimer() {

    const timer = timers[currentMode];

    if (!timer.running || timer.startedAt === null) {
        return;
    }

    const additionalSeconds = Math.floor(
        (Date.now() - timer.startedAt) / 1000
    );

    const totalSeconds = timer.elapsed + additionalSeconds;


    // TIMER COMPLETED

    if (totalSeconds >= timerDurations[currentMode]) {

        timer.elapsed = timerDurations[currentMode];

        timer.running = false;
        timer.startedAt = null;

        stopTimerInterval();

        timerStartButton.textContent = "Start";

        timerStatus.textContent =
            currentMode === "study"
                ? "Study session complete. Well done!"
                : "Break complete. Take your time.";

        updateTimerDisplay();

        saveTimers();

        return;

    }


    // UPDATE TIMER DISPLAY

    timerDisplay.textContent = formatTimer(totalSeconds);

}


/* =====================================
   13. PAUSE A TIMER
===================================== */

function pauseTimer(mode) {

    const timer = timers[mode];

    if (!timer.running) {
        return;
    }

    const additionalSeconds = Math.floor(
        (Date.now() - timer.startedAt) / 1000
    );

    timer.elapsed = Math.min(
        timer.elapsed + additionalSeconds,
        timerDurations[mode]
    );

    timer.running = false;
    timer.startedAt = null;

    saveTimers();

}


/* =====================================
   14. SWITCH BETWEEN STUDY AND BREAK
===================================== */

timerModeButtons.forEach(button => {

    button.addEventListener("click", function() {

        const newMode = button.dataset.mode;

        // Clicking the already active mode does nothing.

        if (newMode === currentMode) {
            return;
        }


        // Pause the previous timer.

        pauseTimer(currentMode);

        stopTimerInterval();


        // Switch modes without resetting either timer.

        currentMode = newMode;

        timerModeButtons.forEach(item => {

            item.classList.toggle(
                "active",
                item.dataset.mode === currentMode
            );

        });


        const timer = timers[currentMode];


        timerStartButton.textContent =
            timer.elapsed > 0 ? "Resume" : "Start";


        timerStatus.textContent =
            timer.elapsed > 0
                ? "Your previous session is saved."
                : currentMode === "study"
                    ? "Ready when you are."
                    : "Take a little breather.";


        updateTimerDisplay();

        saveTimers();


        // Automatically resume the selected timer
        // if it was already running before the switch.

        if (timer.running) {

            timer.startedAt = Date.now();

            timerInterval = setInterval(runTimer, 250);

        }

    });

});


/* =====================================
   15. START AND PAUSE TIMER
===================================== */

timerStartButton.addEventListener("click", function() {

    const timer = timers[currentMode];


    // PAUSE

    if (timer.running) {

        runTimer();

        if (!timer.running) {
            return;
        }

        pauseTimer(currentMode);

        stopTimerInterval();

        timerStartButton.textContent = "Resume";

        timerStatus.textContent = "Timer paused.";

        updateTimerDisplay();

        return;

    }


    // REQUIRE A TASK FOR STUDY MODE

    if (currentMode === "study" && !focusTask.value) {

        timerStatus.textContent =
            "Please choose a task before starting.";

        focusTask.focus();

        return;

    }


    // RESTART IF TIMER COMPLETED

    if (timer.elapsed >= timerDurations[currentMode]) {

        timer.elapsed = 0;

    }


    // START OR RESUME

    timer.running = true;

    timer.startedAt = Date.now();

    timerStartButton.textContent = "Pause";

    timerStatus.textContent =
        currentMode === "study"
            ? "You're doing great. Stay focused."
            : "Relax. You've earned this break.";

    saveTimers();

    runTimer();

    if (timer.running) {

        timerInterval = setInterval(runTimer, 250);

    }

});


/* =====================================
   16. RESET CURRENT TIMER ONLY
===================================== */

timerResetButton.addEventListener("click", function() {

    stopTimerInterval();

    timers[currentMode] = {

        elapsed: 0,
        running: false,
        startedAt: null

    };

    timerStartButton.textContent = "Start";

    timerStatus.textContent =
        currentMode === "study"
            ? "Ready when you are."
            : "Take a little breather.";

    updateTimerDisplay();

    saveTimers();

});


/* =====================================
   17. HANDLE PAGE REFRESH
===================================== */

window.addEventListener("pagehide", function() {

    const timer = timers[currentMode];

    if (timer.running) {

        const additionalSeconds = Math.floor(
            (Date.now() - timer.startedAt) / 1000
        );

        timer.elapsed = Math.min(
            timer.elapsed + Math.max(0, additionalSeconds),
            timerDurations[currentMode]
        );

        timer.startedAt = null;
        timer.running = false;

        saveTimers();

    }

});


/* =====================================
   18. DISPLAY TODAY'S DATE
===================================== */

const dateElement = document.getElementById("current-date");

dateElement.textContent = new Date().toLocaleDateString("en-IN", {

    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"

});


/* =====================================
   19. SIDEBAR NAVIGATION
===================================== */

const navigationLinks = document.querySelectorAll(".nav-link");

navigationLinks.forEach(link => {

    link.addEventListener("click", function() {

        navigationLinks.forEach(item => {

            item.classList.remove("active");

        });

        link.classList.add("active");

    });

});


/* =====================================
   20. START APPLICATION
===================================== */

displayTasks();

timerModeButtons.forEach(button => {

    button.classList.toggle(
        "active",
        button.dataset.mode === currentMode
    );

});

updateTimerDisplay();


const activeTimer = timers[currentMode];

timerStartButton.textContent =
    activeTimer.elapsed > 0 ? "Resume" : "Start";

timerStatus.textContent =
    activeTimer.elapsed > 0
        ? "Your previous session is saved."
        : currentMode === "study"
            ? "Ready when you are."
            : "Take a little breather.";

saveTimers();


