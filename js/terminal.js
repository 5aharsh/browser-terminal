class Options {
    constructor(behaviour = {}, commands = {}, files = {}, downloadFiles = {}) {
        this.behaviour = behaviour;
        this.commands = commands;
        this.files = files;
        this.downloadFiles = downloadFiles;
    }

    setBehaviour(behaviour) {
        this.behaviour = behaviour;
    }

    setCommands(commands) {
        this.commands = commands;
    }

    setFiles(files) {
        this.files = files;
    }

    setDownloadFiles(downloadFiles) {
        this.downloadFiles = downloadFiles;
    }
}

class Terminal {
    constructor(selector = "#terminal", options = null) {
        this.terminal = document.querySelector(selector) || document.body;
        this.print = Terminal.getTerminalPrint();
        this.input = document.querySelector("#terminal-text");
        this.options = options === null ? this.createDefaultOptions() : options;
    }

    static getTerminalPrint(selector = "#terminal-print") {
        return document.querySelector(selector);
    }

    /**
     * Own-property check. Guards against inherited keys such as "constructor",
     * "toString" or "__proto__" being treated as valid commands/files.
     */
    static has(object, key) {
        return !!object && Object.prototype.hasOwnProperty.call(object, key);
    }

    static escapeHTML(text) {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };
        return String(text).replace(/[&<>"']/g, (char) => replacements[char]);
    }

    createDefaultOptions() {
        const options = new Options();

        options.setFiles({
            "about.txt": [
                "<h3>Hi 👋,</h3>",
                "&nbsp;",
                "I am Saharsh, a software Developer from India.",
                "Currently, I am working as an engineering Vice President at Goldman Sachs.",
                "I love working on complex software problems and building simple solutions.",
                "I tend to write silly code now and then. This portfolio being an example for instance.",
                "&nbsp;",
                "Feel free to hack around!",
            ],
            "socials.txt": [
                "LinkedIn - [ <a href='https://www.linkedin.com/in/5aharsh/'>https://www.linkedin.com/in/5aharsh/</a> ]",
                "Stackoverflow - [ <a href='https://stackoverflow.com/users/4720652'>https://stackoverflow.com/users/4720652</a> ]",
                "GitHub - [ <a href='https://github.com/5aharsh'>https://github.com/5aharsh</a> ]",
                "Website - [ <a href='https://5aharsh.github.io'>https://5aharsh.github.io</a> ]",
            ],
            "projects.txt": [
                "GitHub Reader - [ <a href='https://github.com/5aharsh/github-reader'>https://github.com/5aharsh/github-reader</a> ]",
                "Mesh - [ <a href='https://github.com/5aharsh/mesh'>https://github.com/5aharsh/mesh</a> ]",
                "Toolkit - [ <a href='https://github.com/5aharsh/toolkit'>https://github.com/5aharsh/toolkit</a> ]",
                "Audio Stream - [ <a href='https://github.com/5aharsh/audio-stream'>https://github.com/5aharsh/audio-stream</a> ]",
                "Blog - [ <a href='https://github.com/5aharsh/blog-json'>https://github.com/5aharsh/blog-json</a> ]",
                "More at <a href='https://github.com/5aharsh?tab=repositories'>my github</a>",
            ],
            "resume.pdf": [
                "Can't display the PDF file. Try \"wget resume.pdf\" instead."
            ],
        });

        options.setDownloadFiles({
            "resume.pdf": "https://5aharsh.github.io/static/Saharsh_Resume.pdf",
        });

        options.setCommands({
            whoami: () => {
                this.appendText("Saharsh Anand (@5aharsh)");
            },
            date: () => {
                this.appendText(String(new Date()));
            },
            pwd: () => {
                this.appendText(window.location.href);
            },
            clear: () => {
                this.clearTerminal();
            },
            ls: () => {
                this.appendText(this.listFiles());
            },
            cat: (commandLine) => {
                const file = commandLine[1];
                if (file === undefined) {
                    this.appendText('Usage: cat <file>. Try "ls" to see available files.');
                } else if (!Terminal.has(this.options.files, file)) {
                    this.appendText("File not found");
                } else {
                    this.appendMultiLine(this.options.files[file]);
                }
            },
            wget: (commandLine) => {
                const file = commandLine[1];
                let url = null;
                if (file !== undefined && Terminal.has(this.options.downloadFiles, file)) {
                    url = this.options.downloadFiles[file];
                }

                if (url === null) {
                    this.appendText('File not found. Try "ls" to see available files.');
                    return;
                }

                // Use an anchor instead of window.location so the page is not
                // navigated away from when the file cannot be downloaded inline.
                const link = document.createElement("a");
                link.href = url;
                link.download = file;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                document.body.appendChild(link);
                link.click();
                link.remove();
                this.appendText(`Downloading ${file}...`);
            },
            help: () => {
                this.appendMultiLine(this.showHelp());
            },
        });

        options.setBehaviour({
            unknown: ["Unknown command... Try 'help'"],
        });

        return options;
    }

    execute(command) {
        const value = String(command === undefined || command === null ? "" : command);
        this.appendPrompt();
        if (value.trim() !== "") {
            // Echoed user input is escaped, never injected as markup.
            this.appendText(value, "t-thin");
        }
        this.processCommand(value);
        if (this.input) {
            this.input.value = "";
        }
    }

    appendPrompt() {
        const terminalLine = document.createElement("span");
        terminalLine.className = "terminal-line terminal-pointer";
        terminalLine.innerHTML =
            "[ <span>Saharsh@Desktop (@5aharsh) ~</span> ]";
        this.mountLine(terminalLine);
    }

    /** Appends a line of trusted HTML markup. */
    appendLine(text, modifierClass = null) {
        const terminalLine = document.createElement("span");
        terminalLine.className = "terminal-line";
        if (modifierClass) {
            terminalLine.className += " " + modifierClass;
        }
        terminalLine.innerHTML = String(text);
        this.mountLine(terminalLine);
    }

    /** Appends a line of plain text. Use this for anything user supplied. */
    appendText(text, modifierClass = null) {
        const terminalLine = document.createElement("span");
        terminalLine.className = "terminal-line";
        if (modifierClass) {
            terminalLine.className += " " + modifierClass;
        }
        terminalLine.textContent = String(text);
        this.mountLine(terminalLine);
    }

    mountLine(terminalLine) {
        if (!this.print) {
            return;
        }
        this.print.appendChild(terminalLine);
        this.scrollToBottom();
    }

    scrollToBottom() {
        const doc = document.documentElement;
        const height = Math.max(
            document.body ? document.body.scrollHeight : 0,
            doc ? doc.scrollHeight : 0
        );
        window.scrollTo(0, height);
    }

    appendMultiLine(textArray) {
        const lines = Array.isArray(textArray) ? textArray : [textArray];
        for (const line of lines) {
            this.appendLine(line);
        }
    }

    processCommand(command) {
        const cleaned = String(command).replace(/\r\n|[\r\n]/g, "").trim();
        if (cleaned === "") {
            return;
        }

        const [name, ...args] = cleaned.split(/\s+/);

        if (Terminal.has(this.options.commands, name)) {
            this.options.commands[name]([name, ...args]);
            return;
        }

        const behaviour = this.options.behaviour;
        const output = Terminal.has(behaviour, name)
            ? behaviour[name]
            : behaviour.unknown;

        this.appendMultiLine(output === undefined ? ["Unknown command... Try 'help'"] : output);
    }

    showHelp() {
        const help = ["Try following commands"];
        for (const command of Object.keys(this.options.commands)) {
            help.push("- " + command);
        }
        return help;
    }

    listFiles() {
        const files = Object.keys(this.options.files);
        return files.length === 0 ? "No files here." : files.join("    ");
    }

    clearTerminal() {
        if (this.print) {
            this.print.innerHTML = "";
        }
    }
}
