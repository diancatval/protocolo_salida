(function () {
  const config = window.PAGE_CONFIG;

  if (!config) {
    throw new Error("PAGE_CONFIG is required");
  }

  const body = document.body;
  body.classList.add("page-" + config.page);
  body.innerHTML = [
    '<canvas class="matrix-canvas" aria-hidden="true"></canvas>',
    '<main class="screen">',
    '  <section class="panel">',
    '    <p class="eyebrow">Sistema interactivo</p>',
    '    <h1 class="title"></h1>',
    '    <div class="text-block"></div>',
    '    <div class="question"></div>',
    '    <div class="inputs"></div>',
    '    <div class="options"></div>',
    '    <div class="controls"></div>',
    '    <div class="feedback" aria-live="polite"></div>',
    '    <div class="next-block"></div>',
    '  </section>',
    '</main>'
  ].join("");

  const titleEl = document.querySelector(".title");
  const textBlockEl = document.querySelector(".text-block");
  const questionEl = document.querySelector(".question");
  const inputsEl = document.querySelector(".inputs");
  const optionsEl = document.querySelector(".options");
  const controlsEl = document.querySelector(".controls");
  const feedbackEl = document.querySelector(".feedback");
  const nextBlockEl = document.querySelector(".next-block");

  titleEl.textContent = config.content.title || config.page.replaceAll("_", " ").toUpperCase();

  if (config.content.text) {
    revealLines(textBlockEl, config.content.text);
  }

  if (config.content.question) {
    setTimeout(function () {
      questionEl.textContent = config.content.question;
    }, lineDelay(config.content.text || []));
  }

  if (config.inputs) {
    renderInputs(config.inputs);
  } else if (config.input) {
    renderInputs([config.input]);
  }

  if (config.options) {
    renderOptions(config.options, config.feedback);
  }

  if (config.buttons) {
    renderButtons(config.buttons);
  } else if (config.button) {
    renderButtons([config.button]);
  }

  startMatrixRain();

  function lineDelay(lines) {
    return (lines.length + 1) * 500;
  }

  function revealLines(container, lines) {
    container.innerHTML = "";
    lines.forEach(function (line, index) {
      const row = document.createElement("p");
      row.className = line ? "line" : "line spacer";
      container.appendChild(row);
      setTimeout(function () {
        typeLine(row, line);
      }, index * 500);
    });
  }

  function typeLine(element, text) {
    if (!text) {
      element.textContent = "";
      return;
    }

    let index = 0;
    const timer = setInterval(function () {
      element.textContent = text.slice(0, index + 1);
      index += 1;
      if (index >= text.length) {
        clearInterval(timer);
      }
    }, 18);
  }

  function normalizeFeedback(value) {
    return Array.isArray(value) ? value : [value];
  }

  function renderInputs(inputs) {
    inputs.forEach(function (input) {
      const field = document.createElement("input");
      field.className = "matrix-input";
      field.type = input.type || "text";
      field.placeholder = input.placeholder || "Dato";
      field.inputMode = field.type === "number" ? "numeric" : "text";
      inputsEl.appendChild(field);
    });
  }

  function renderOptions(options, feedback) {
    options.forEach(function (option) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "matrix-button";
      button.dataset.correct = option.correct ? "true" : "false";
      button.textContent = option.value;
      button.addEventListener("click", function () {
        nextBlockEl.innerHTML = "";
        const lines = option.correct ? feedback.correct : [feedback.incorrect];
        feedbackEl.className = option.correct ? "feedback" : "feedback error";
        revealLines(feedbackEl, normalizeFeedback(lines));
      });
      optionsEl.appendChild(button);
    });
  }

  function renderButtons(buttons) {
    buttons.forEach(function (buttonConfig) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "matrix-button";
      button.textContent = buttonConfig.label;
      button.addEventListener("click", function () {
        handleButton(buttonConfig);
      });
      controlsEl.appendChild(button);
    });
  }

  function handleButton(buttonConfig) {
    feedbackEl.innerHTML = "";
    feedbackEl.className = "feedback";

    if (buttonConfig.action === "show_text" && buttonConfig.next && buttonConfig.next.text) {
      revealLines(nextBlockEl, buttonConfig.next.text);
      return;
    }

    if (buttonConfig.next && buttonConfig.next.text) {
      revealLines(nextBlockEl, buttonConfig.next.text);
      return;
    }

    if (buttonConfig.validation) {
      const inputValues = Array.from(inputsEl.querySelectorAll("input")).map(function (input) {
        return input.value.trim();
      });
      const expected = buttonConfig.validation.correct;
      const isValid = Array.isArray(expected)
        ? expected.every(function (value, index) {
            return String(value) === inputValues[index];
          })
        : String(expected) === inputValues[0];

      const result = isValid ? buttonConfig.validation.success : buttonConfig.validation.error;
      feedbackEl.className = isValid ? "feedback" : "feedback error";
      revealLines(feedbackEl, normalizeFeedback(result));
    }
  }

  function startMatrixRain() {
    const canvas = document.querySelector(".matrix-canvas");
    const context = canvas.getContext("2d");
    const glyphs = "01アイウエオカキクケコサシスセソ";
    let width = 0;
    let height = 0;
    let columns = [];
    let fontSize = 16;

    function resize() {
      width = canvas.width = window.innerWidth * window.devicePixelRatio;
      height = canvas.height = window.innerHeight * window.devicePixelRatio;
      context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
      fontSize = Math.max(14, Math.floor(window.innerWidth / 24));
      columns = Array.from({ length: Math.ceil(window.innerWidth / fontSize) }, function () {
        return Math.random() * window.innerHeight;
      });
    }

    function draw() {
      context.fillStyle = "rgba(0, 0, 0, 0.08)";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.font = fontSize + "px monospace";

      columns.forEach(function (y, index) {
        const char = glyphs[Math.floor(Math.random() * glyphs.length)];
        const x = index * fontSize;
        context.fillStyle = index % 5 === 0 ? "#003300" : "#00ff00";
        context.fillText(char, x, y);
        columns[index] = y > window.innerHeight + Math.random() * 1000 ? 0 : y + fontSize;
      });

      requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener("resize", resize);
  }
})();
