var terminal = new Terminal();

var termInput = document.querySelector("#terminal-text");

var termHelper = document.querySelector("#terminal-helper");

var commandHistory = [];

var historyCursor = 0;

var typingTimer = null;

var focusTermInput = () => {
    if (!termInput) {
        return;
    }
    termInput.focus();
    var end = termInput.value.length;
    // Keep the caret at the end without touching the current selection logic.
    if (termInput.setSelectionRange) {
        termInput.setSelectionRange(end, end);
    }
};

var runCommand = (command) => {
    var trimmed = command.trim();
    if (trimmed !== "") {
        // Avoid storing the same command twice in a row.
        if (commandHistory[commandHistory.length - 1] !== trimmed) {
            commandHistory.push(trimmed);
        }
    }
    historyCursor = commandHistory.length;
    terminal.execute(command);
};

var terminalType = (txt, i) => {
    if (!termInput) {
        return;
    }
    if (i === 0) {
        clearTimeout(typingTimer);
        termInput.value = "";
        focusTermInput();
    }
    if (i < txt.length) {
        termInput.value += txt.charAt(i);
        typingTimer = setTimeout(terminalType, 50, txt, i + 1);
    }
};

if (termInput) {
    termInput.addEventListener("keydown", (event) => {
        // Do not run the command while an IME composition is being committed.
        if (event.key === "Enter" && !event.isComposing && event.keyCode !== 229) {
            event.preventDefault();
            runCommand(termInput.value);
            return;
        }

        if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            if (commandHistory.length === 0) {
                return;
            }
            event.preventDefault();
            if (event.key === "ArrowUp") {
                historyCursor = Math.max(0, historyCursor - 1);
                termInput.value = commandHistory[historyCursor];
            } else if (historyCursor < commandHistory.length - 1) {
                historyCursor += 1;
                termInput.value = commandHistory[historyCursor];
            } else {
                historyCursor = commandHistory.length;
                termInput.value = "";
            }
            focusTermInput();
        }
    });
}

if (termHelper) {
    termHelper.addEventListener("click", (event) => {
        event.preventDefault();
        focusTermInput();
        terminalType("help", 0);
    });
}

document.addEventListener("mouseup", (event) => {
    var target = event.target;
    //Never steal focus from interactive elements, otherwise links and the
    //textarea itself stop behaving like normal browser controls.
    if (target instanceof Element && target.closest("a, button, input, textarea")) {
        return;
    }
    //Do not steal focus while the user is selecting text to copy.
    var selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
        return;
    }
    focusTermInput();
});

window.addEventListener("load", () => {
    focusTermInput();

    var loader = document.getElementById("loading-bar-container");
    if (!loader) {
        return;
    }
    setTimeout(() => {
        loader.classList.add("is-hidden");
        setTimeout(() => {
            loader.remove();
        }, 500);
    }, 1500);
});
