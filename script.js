/**
 * =========================================================
 *  Recursive JSON Flattener — script.js
 *  B.Tech CSE Semester II Case Study
 * 
 *  Demonstrates:
 *    • Recursion & object traversal
 *    • Dynamic dot-notated key generation
 *    • DOM manipulation
 *    • ES6 features: arrow functions, template literals,
 *      Object.entries(), const/let, spread operator
 * =========================================================
 */

// ─── DOM Element References ────────────────────────────────
const jsonInput = document.getElementById("json-input");
const highlightCode = document.getElementById("highlight-code");
const highlightLayer = document.getElementById("highlight-layer");
const flattenBtn = document.getElementById("flatten-btn");
const clearBtn = document.getElementById("clear-btn");
const formatBtn = document.getElementById("format-btn");
const errorOutput = document.getElementById("error-output");
const errorText = document.getElementById("error-text");
const successBanner = document.getElementById("success-banner");
const outputSection = document.getElementById("output-section");
const jsonOutput = document.getElementById("json-output");
const jsonOutputCode = document.getElementById("json-output-code");
const charCount = document.getElementById("char-count");
const lineNumbers = document.getElementById("line-numbers");
const statsBar = document.getElementById("stats-bar");
const statKeys = document.getElementById("stat-keys");
const statDepth = document.getElementById("stat-depth");
const statTime = document.getElementById("stat-time");
const copyBtn = document.getElementById("copy-btn");
const canvas = document.getElementById("particles-canvas");

// ─── Particle Background ──────────────────────────────────
const initParticles = () => {
  const ctx = canvas.getContext("2d");
  let w, h;
  let particles = [];
  const PARTICLE_COUNT = 60;

  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };

  const createParticle = () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 1.8 + 0.4,
    dx: (Math.random() - 0.5) * 0.3,
    dy: (Math.random() - 0.5) * 0.3,
    opacity: Math.random() * 0.4 + 0.1,
  });

  const init = () => {
    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, createParticle);
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    particles.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(124, 108, 240, ${p.opacity})`;
      ctx.fill();
      p.x += p.dx;
      p.y += p.dy;
      if (p.x < -5) p.x = w + 5;
      if (p.x > w + 5) p.x = -5;
      if (p.y < -5) p.y = h + 5;
      if (p.y > h + 5) p.y = -5;
    });

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(124, 108, 240, ${0.06 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  };

  window.addEventListener("resize", resize);
  init();
  draw();
};

initParticles();

// ═══════════════════════════════════════════════════════════
//  SYNTAX HIGHLIGHTER — Regex-based JSON tokenizer
//  Scans the raw text and wraps tokens in <span> elements
//  with CSS classes for color coding.
// ═══════════════════════════════════════════════════════════

/**
 * Escape HTML special characters so raw input is safe
 * to inject into innerHTML without XSS risk.
 */
const escapeHtml = (str) =>
  str.replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/**
 * Tokenize and highlight a raw JSON string.
 *
 * Token types detected (in order):
 *   1. Strings — "..."  (distinguishes keys vs values by context)
 *   2. Numbers — integers and floats, including negatives
 *   3. Booleans — true / false
 *   4. Null — null
 *   5. Brackets — { } [ ]
 *   6. Colons — :
 *   7. Commas — ,
 *
 * @param {string} text — Raw text from the textarea.
 * @returns {string} — HTML with <span class="token-*"> wrappers.
 */
const highlightJSON = (text) => {
  if (!text) return "";

  // The master regex matches each JSON token individually.
  // Order matters: strings must be matched first to avoid
  // partial matches inside string contents.
  const tokenRegex =
    /("(?:[^"\\]|\\.)*")\s*(:)|("(?:[^"\\]|\\.)*")|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b|(true|false)\b|(null)\b|([{}[\]])|(:)|(,)/g;

  let result = "";
  let lastIndex = 0;

  let match;
  while ((match = tokenRegex.exec(text)) !== null) {
    // Append any unmatched characters (whitespace, etc.) between tokens
    if (match.index > lastIndex) {
      result += escapeHtml(text.slice(lastIndex, match.index));
    }

    if (match[1] !== undefined) {
      // Group 1 + 2: a string followed by a colon → it's an object KEY
      result += `<span class="token-key">${escapeHtml(match[1])}</span>`;
      result += `<span class="token-colon">${escapeHtml(match[2])}</span>`;
    } else if (match[3] !== undefined) {
      // Group 3: a standalone string → it's a VALUE
      result += `<span class="token-string">${escapeHtml(match[3])}</span>`;
    } else if (match[4] !== undefined) {
      // Group 4: a number
      result += `<span class="token-number">${escapeHtml(match[4])}</span>`;
    } else if (match[5] !== undefined) {
      // Group 5: boolean (true / false)
      result += `<span class="token-boolean">${escapeHtml(match[5])}</span>`;
    } else if (match[6] !== undefined) {
      // Group 6: null
      result += `<span class="token-null">${escapeHtml(match[6])}</span>`;
    } else if (match[7] !== undefined) {
      // Group 7: brackets { } [ ]
      result += `<span class="token-bracket">${escapeHtml(match[7])}</span>`;
    } else if (match[8] !== undefined) {
      // Group 8: standalone colon
      result += `<span class="token-colon">${escapeHtml(match[8])}</span>`;
    } else if (match[9] !== undefined) {
      // Group 9: comma
      result += `<span class="token-comma">${escapeHtml(match[9])}</span>`;
    }

    lastIndex = tokenRegex.lastIndex;
  }

  // Append any remaining non-token characters
  if (lastIndex < text.length) {
    result += escapeHtml(text.slice(lastIndex));
  }

  return result;
};

// ─── Highlight Sync ────────────────────────────────────────
/**
 * Update the highlighted overlay to match the textarea content.
 * Called on every input event and programmatic value changes.
 */
const updateHighlight = () => {
  const text = jsonInput.value;
  // The trailing newline ensures the pre height matches the textarea
  highlightCode.innerHTML = highlightJSON(text) + "\n";
};

// ─── Scroll Sync ───────────────────────────────────────────
/**
 * Keep the highlight-layer and line-numbers scrolled in perfect
 * sync with the textarea so highlighting doesn't drift.
 */
const syncScroll = () => {
  highlightLayer.scrollTop = jsonInput.scrollTop;
  highlightLayer.scrollLeft = jsonInput.scrollLeft;
  lineNumbers.scrollTop = jsonInput.scrollTop;
};

jsonInput.addEventListener("scroll", syncScroll);

// ─── Line Numbers ──────────────────────────────────────────
const updateLineNumbers = () => {
  const lines = jsonInput.value.split("\n").length;
  lineNumbers.textContent = Array.from({ length: lines }, (_, i) => i + 1).join("\n");
};

// ─── Input Event (highlight + line numbers + char count) ───
jsonInput.addEventListener("input", () => {
  updateHighlight();
  updateLineNumbers();
  const len = jsonInput.value.length;
  charCount.textContent = `${len} char${len !== 1 ? "s" : ""}`;
  charCount.classList.toggle("active", len > 0);
});

// Initial render
updateLineNumbers();
updateHighlight();

// ═══════════════════════════════════════════════════════════
//  AUTO-CLOSING BRACKETS & EDITOR SHORTCUTS
//  Intercepts keydown events to provide IDE-like editing:
//    • Auto-close { } [ ] " "
//    • Tab inserts 2 spaces
//    • Shift+Tab removes indentation
//    • Enter auto-indents
//    • Ctrl+Shift+F formats / pretty-prints
// ═══════════════════════════════════════════════════════════

/** Map of opening brackets/quotes to their closing counterparts */
const BRACKET_PAIRS = {
  "{": "}",
  "[": "]",
  '"': '"',
};

/** Set of closing characters used for "skip-over" behavior */
const CLOSING_CHARS = new Set(["}", "]", '"']);

/**
 * Insert text at the current cursor position, optionally placing
 * the cursor between inserted characters (for bracket pairs).
 */
const insertAtCursor = (textarea, before, after = "") => {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const val = textarea.value;

  textarea.value =
    val.slice(0, start) + before + val.slice(start, end) + after + val.slice(end);

  // Place cursor between "before" and "after"
  const cursorPos = start + before.length;
  textarea.setSelectionRange(cursorPos, cursorPos);

  // Fire input event so highlight updates
  textarea.dispatchEvent(new Event("input"));
};

jsonInput.addEventListener("keydown", (e) => {
  const { key, ctrlKey, metaKey, shiftKey } = e;
  const start = jsonInput.selectionStart;
  const end = jsonInput.selectionEnd;
  const val = jsonInput.value;

  // ── Ctrl/Cmd + Enter → Flatten ──
  if ((ctrlKey || metaKey) && key === "Enter") {
    e.preventDefault();
    flattenBtn.click();
    return;
  }

  // ── Ctrl/Cmd + Shift + F → Format ──
  if ((ctrlKey || metaKey) && shiftKey && key.toLowerCase() === "f") {
    e.preventDefault();
    formatJSON();
    return;
  }

  // ── Tab → Insert 2 spaces (or remove indent with Shift) ──
  if (key === "Tab") {
    e.preventDefault();
    if (shiftKey) {
      // Remove up to 2 leading spaces on the current line
      const beforeCursor = val.slice(0, start);
      const lineStart = beforeCursor.lastIndexOf("\n") + 1;
      const linePrefix = val.slice(lineStart, start);
      const spacesToRemove = linePrefix.startsWith("  ") ? 2 : linePrefix.startsWith(" ") ? 1 : 0;
      if (spacesToRemove > 0) {
        jsonInput.value = val.slice(0, lineStart) + val.slice(lineStart + spacesToRemove);
        jsonInput.setSelectionRange(start - spacesToRemove, start - spacesToRemove);
        jsonInput.dispatchEvent(new Event("input"));
      }
    } else {
      insertAtCursor(jsonInput, "  ");
    }
    return;
  }

  // ── Auto-close brackets and quotes ──
  if (BRACKET_PAIRS[key]) {
    // Don't auto-close quote if next char is alphanumeric (typing within a string)
    if (key === '"') {
      const charAfter = val[end] || "";
      // If there's selected text, wrap it in quotes
      if (start !== end) {
        e.preventDefault();
        const selected = val.slice(start, end);
        jsonInput.value = val.slice(0, start) + '"' + selected + '"' + val.slice(end);
        jsonInput.setSelectionRange(start + 1, end + 1);
        jsonInput.dispatchEvent(new Event("input"));
        return;
      }
      // Skip over closing quote if the next character is already a quote
      if (charAfter === '"') {
        e.preventDefault();
        jsonInput.setSelectionRange(end + 1, end + 1);
        return;
      }
    }
    // For { and [, wrap selected text if any
    if (key !== '"' && start !== end) {
      e.preventDefault();
      const selected = val.slice(start, end);
      jsonInput.value = val.slice(0, start) + key + selected + BRACKET_PAIRS[key] + val.slice(end);
      jsonInput.setSelectionRange(start + 1, end + 1);
      jsonInput.dispatchEvent(new Event("input"));
      return;
    }
    e.preventDefault();
    insertAtCursor(jsonInput, key, BRACKET_PAIRS[key]);
    return;
  }

  // ── Skip over closing brackets/quotes ──
  if (CLOSING_CHARS.has(key) && val[end] === key) {
    e.preventDefault();
    jsonInput.setSelectionRange(end + 1, end + 1);
    return;
  }

  // ── Backspace: Delete matching pair ──
  if (key === "Backspace" && start === end && start > 0) {
    const charBefore = val[start - 1];
    const charAfter = val[start];
    if (BRACKET_PAIRS[charBefore] && charAfter === BRACKET_PAIRS[charBefore]) {
      e.preventDefault();
      jsonInput.value = val.slice(0, start - 1) + val.slice(start + 1);
      jsonInput.setSelectionRange(start - 1, start - 1);
      jsonInput.dispatchEvent(new Event("input"));
      return;
    }
  }

  // ── Enter: Auto-indent ──
  if (key === "Enter") {
    e.preventDefault();
    const beforeCursor = val.slice(0, start);
    const afterCursor = val.slice(end);

    // Find indentation of the current line
    const lastNewline = beforeCursor.lastIndexOf("\n");
    const currentLine = beforeCursor.slice(lastNewline + 1);
    const indentMatch = currentLine.match(/^(\s*)/);
    const currentIndent = indentMatch ? indentMatch[1] : "";

    // If cursor is between { } or [ ], add extra indentation
    const charBefore = val[start - 1];
    const charAfter = val[start];
    if ((charBefore === "{" && charAfter === "}") || (charBefore === "[" && charAfter === "]")) {
      const innerIndent = currentIndent + "  ";
      const newText = "\n" + innerIndent + "\n" + currentIndent;
      jsonInput.value = beforeCursor + newText + afterCursor;
      const newPos = start + 1 + innerIndent.length;
      jsonInput.setSelectionRange(newPos, newPos);
    } else {
      // Continue with same indentation
      // If line ends with { or [, increase indent
      const trimmedLine = currentLine.trimEnd();
      const lastChar = trimmedLine[trimmedLine.length - 1];
      const extraIndent = (lastChar === "{" || lastChar === "[") ? "  " : "";
      const newIndent = currentIndent + extraIndent;
      jsonInput.value = beforeCursor + "\n" + newIndent + afterCursor;
      const newPos = start + 1 + newIndent.length;
      jsonInput.setSelectionRange(newPos, newPos);
    }

    jsonInput.dispatchEvent(new Event("input"));
  }
});

// ─── Format / Pretty-Print ─────────────────────────────────
/**
 * Attempt to parse the current input and re-format it with
 * standard JSON indentation (2 spaces).
 */
const formatJSON = () => {
  const raw = jsonInput.value.trim();
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw);
    jsonInput.value = JSON.stringify(parsed, null, 2);
    jsonInput.dispatchEvent(new Event("input"));
  } catch {
    // If JSON is invalid, don't format — let the user fix it
  }
};

formatBtn.addEventListener("click", formatJSON);

// ═══════════════════════════════════════════════════════════
//  CORE LOGIC — Recursive JSON Flattening
// ═══════════════════════════════════════════════════════════

// ─── Helper: isObject() ────────────────────────────────────
const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

// ─── Helper: getMaxDepth() ─────────────────────────────────
const getMaxDepth = (obj, depth = 0) => {
  if (!isObject(obj) && !Array.isArray(obj)) return depth;
  let max = depth;
  const entries = isObject(obj) ? Object.values(obj) : obj;
  entries.forEach((v) => {
    const d = getMaxDepth(v, depth + 1);
    if (d > max) max = d;
  });
  return max;
};

// ─── Core: flattenObject() — RECURSIVE ─────────────────────
/**
 * Recursively flatten a nested JSON object into a single-level
 * object with dot-notated keys.
 *
 * How it works:
 *   1. Iterate over every [key, value] pair using Object.entries().
 *   2. Build a new key by combining the parentKey and the
 *      current key with a dot separator.
 *   3. If the value is a plain object  → recurse deeper.
 *      If the value is an array       → recurse into each
 *                                       element using its index.
 *      Otherwise (primitive value)    → store it in the result.
 *
 * @param {Object} obj       - The object to flatten.
 * @param {string} parentKey - Accumulated key path (dot-notated).
 * @param {Object} result    - Accumulator for the flattened pairs.
 * @returns {Object} The flattened object.
 */
const flattenObject = (obj, parentKey = "", result = {}) => {
  Object.entries(obj).forEach(([key, value]) => {
    const newKey = parentKey ? `${parentKey}.${key}` : key;

    if (isObject(value)) {
      flattenObject(value, newKey, result);
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => {
        const arrayKey = `${newKey}.${index}`;
        if (isObject(item)) {
          flattenObject(item, arrayKey, result);
        } else if (Array.isArray(item)) {
          flattenObject(
            { ...item.reduce((acc, v, i) => ({ ...acc, [i]: v }), {}) },
            arrayKey,
            result
          );
        } else {
          result[arrayKey] = item;
        }
      });
    } else {
      result[newKey] = value;
    }
  });

  return result;
};

// ═══════════════════════════════════════════════════════════
//  UI RENDERING
// ═══════════════════════════════════════════════════════════

const hideAll = () => {
  errorOutput.classList.remove("visible");
  successBanner.classList.remove("visible");
  outputSection.classList.remove("visible");
  statsBar.classList.remove("visible");
};

// ─── Render with syntax highlighting ───────────────────────
const renderOutput = (flatResult, parsed, elapsed) => {
  hideAll();

  // Update stats
  const keyCount = Object.keys(flatResult).length;
  const depth = getMaxDepth(parsed);
  statKeys.textContent = keyCount;
  statDepth.textContent = depth;
  statTime.textContent = `${elapsed}ms`;
  statsBar.classList.add("visible");

  // Show success banner briefly
  successBanner.classList.add("visible");
  setTimeout(() => successBanner.classList.remove("visible"), 2500);

  // Syntax-highlight the output JSON
  const formattedText = JSON.stringify(flatResult, null, 2);
  jsonOutputCode.innerHTML = highlightJSON(formattedText);
  outputSection.classList.add("visible");
};

const showError = (message) => {
  hideAll();
  errorText.textContent = message;
  errorOutput.classList.add("visible");
};

// ─── Event: Flatten Button Click ───────────────────────────
flattenBtn.addEventListener("click", () => {
  const input = jsonInput.value.trim();

  if (!input) {
    showError("Input is empty. Please enter a JSON object.");
    return;
  }

  flattenBtn.classList.add("processing");

  try {
    const t0 = performance.now();
    const parsed = JSON.parse(input);

    if (!isObject(parsed)) {
      flattenBtn.classList.remove("processing");
      showError("The input must be a JSON object (not an array, string, or number).");
      return;
    }

    const flattened = flattenObject(parsed);
    const t1 = performance.now();
    const elapsed = Math.max(1, Math.round(t1 - t0));

    setTimeout(() => {
      flattenBtn.classList.remove("processing");
      renderOutput(flattened, parsed, elapsed);
    }, 300);
  } catch (error) {
    flattenBtn.classList.remove("processing");
    showError("Invalid JSON input. Please check the syntax.");
  }
});

// ─── Event: Clear Button ───────────────────────────────────
clearBtn.addEventListener("click", () => {
  jsonInput.value = "";
  updateLineNumbers();
  updateHighlight();
  charCount.textContent = "0 chars";
  charCount.classList.remove("active");
  hideAll();
  jsonInput.focus();
});

// ─── Event: Copy Button ────────────────────────────────────
copyBtn.addEventListener("click", () => {
  const text = jsonOutputCode.textContent;
  if (!text) return;

  navigator.clipboard.writeText(text).then(() => {
    copyBtn.classList.add("copied");
    copyBtn.querySelector("span").textContent = "Copied!";
    setTimeout(() => {
      copyBtn.classList.remove("copied");
      copyBtn.querySelector("span").textContent = "Copy";
    }, 2000);
  });
});

// ─── Event: "Try This" Example Buttons ─────────────────────
document.querySelectorAll(".example-card .try-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.closest(".example-card");
    const exampleText = card.querySelector("pre").textContent;

    jsonInput.value = exampleText;
    updateLineNumbers();
    updateHighlight();
    charCount.textContent = `${exampleText.length} chars`;
    charCount.classList.add("active");

    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => flattenBtn.click(), 400);
  });
});
