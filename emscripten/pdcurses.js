export class PDCurses {
  constructor() {
    this.PDC_BUTTON_SHIFT = 0x0008;
    this.PDC_BUTTON_CONTROL = 0x0010;
    this.PDC_BUTTON_ALT = 0x0020;
    this.BUTTON_RELEASED = 0x0000;
    this.BUTTON_PRESSED = 0x0001;
    this.BUTTON_CLICKED = 0x0002;
    this.BUTTON_DOUBLE_CLICKED = 0x0003;
    this.BUTTON_TRIPLE_CLICKED = 0x0004;
    this.BUTTON_MOVED = 0x0005;
    this.KEY_CODE_FLAG = 0x80000000;
    this.KEY_MOUSE = 0x21b | this.KEY_CODE_FLAG;
    this.KEY_RESIZE = 0x222 | this.KEY_CODE_FLAG;
    this.MAX_BUTTONS = 3;
    this.MAX_CLICKS = 3;
    this.PDC_MOUSE_MOVED = 0x0008;
    this.PDC_MOUSE_WHEEL_UP = 0x0020;
    this.PDC_MOUSE_WHEEL_DOWN = 0x0040;
    this.PDC_MOUSE_WHEEL_LEFT = 0x0080;
    this.PDC_MOUSE_WHEEL_RIGHT = 0x0100;
    this.PDC_KEY_MODIFIER_SHIFT = 1;
    this.PDC_KEY_MODIFIER_CONTROL = 2;
    this.PDC_KEY_MODIFIER_ALT = 4;
    this.PDC_RESIZE_WAIT = 25;

    this.KEY_MAP = Object.freeze({
      "Escape": 0x1b,
      "Backspace": 0x08,
      "Tab": 0x09,
      "Enter": 0x0d,
      "Insert": 0x14b | this.KEY_CODE_FLAG,
      "Delete": 0x14a | this.KEY_CODE_FLAG,
      "Home": 0x106 | this.KEY_CODE_FLAG,
      "End": 0x166 | this.KEY_CODE_FLAG,
      "PageUp": 0x153 | this.KEY_CODE_FLAG,
      "PageDown": 0x152 | this.KEY_CODE_FLAG,
      "ArrowDown": 0x102 | this.KEY_CODE_FLAG,
      "ArrowUp": 0x103 | this.KEY_CODE_FLAG,
      "ArrowLeft": 0x104 | this.KEY_CODE_FLAG,
      "ArrowRight": 0x105 | this.KEY_CODE_FLAG,

      "F1": 0x109 | this.KEY_CODE_FLAG,
      "F2": 0x10a | this.KEY_CODE_FLAG,
      "F3": 0x10b | this.KEY_CODE_FLAG,
      "F4": 0x10c | this.KEY_CODE_FLAG,
      "F5": 0x10d | this.KEY_CODE_FLAG,
      "F6": 0x10e | this.KEY_CODE_FLAG,
      "F7": 0x10f | this.KEY_CODE_FLAG,
      "F8": 0x110 | this.KEY_CODE_FLAG,
      "F9": 0x111 | this.KEY_CODE_FLAG,
      "F10": 0x112 | this.KEY_CODE_FLAG,
      "F11": 0x113 | this.KEY_CODE_FLAG,
      "F12": 0x114 | this.KEY_CODE_FLAG,

      "Shift+ArrowUp": 0x223 | this.KEY_CODE_FLAG,
      "Shift+ArrowDown": 0x224 | this.KEY_CODE_FLAG,
      "Shift+ArrowLeft": 0x187 | this.KEY_CODE_FLAG,
      "Shift+ArrowRight": 0x190 | this.KEY_CODE_FLAG,
      "Shift+Home": 0x184 | this.KEY_CODE_FLAG,
      "Shift+End": 0x180 | this.KEY_CODE_FLAG,
      "Shift+Insert": 0x185 | this.KEY_CODE_FLAG,
      "Shift+Delete": 0x17d | this.KEY_CODE_FLAG,
      "Shift+Tab": 0x15f | this.KEY_CODE_FLAG,

      "Control+ArrowUp": 0x1e0 | this.KEY_CODE_FLAG,
      "Control+ArrowDown": 0x1e1 | this.KEY_CODE_FLAG,
      "Control+ArrowLeft": 0x1bb | this.KEY_CODE_FLAG,
      "Control+ArrowRight": 0x1bc | this.KEY_CODE_FLAG,
      "Control+Home": 0x1bf | this.KEY_CODE_FLAG,
      "Control+End": 0x1c0 | this.KEY_CODE_FLAG,
      "Control+PageUp": 0x1bd | this.KEY_CODE_FLAG,
      "Control+PageDown": 0x1be | this.KEY_CODE_FLAG,
      "Control+Backspace": 0x1f9 | this.KEY_CODE_FLAG,
      "Control+Delete": 0x20f | this.KEY_CODE_FLAG,
      "Control+Enter": 0x211 | this.KEY_CODE_FLAG,
      "Control+Tab": 0x1e2 | this.KEY_CODE_FLAG,
      "Control+Insert": 0x1dd | this.KEY_CODE_FLAG,

      "Alt+ArrowUp": 0x1ea | this.KEY_CODE_FLAG,
      "Alt+ArrowDown": 0x1eb | this.KEY_CODE_FLAG,
      "Alt+ArrowLeft": 0x1ed | this.KEY_CODE_FLAG,
      "Alt+ArrowRight": 0x1ec | this.KEY_CODE_FLAG,
      "Alt+Home": 0x1e6 | this.KEY_CODE_FLAG,
      "Alt+End": 0x1e9 | this.KEY_CODE_FLAG,
      "Alt+PageUp": 0x1e7 | this.KEY_CODE_FLAG,
      "Alt+PageDown": 0x1e8 | this.KEY_CODE_FLAG,
      "Alt+Backspace": 0x1f8 | this.KEY_CODE_FLAG,
      "Alt+Delete": 0x1de | this.KEY_CODE_FLAG,
      "Alt+Enter": 0x1ee | this.KEY_CODE_FLAG,
      "Alt+Tab": 0x1e3 | this.KEY_CODE_FLAG,
      "Alt+Insert": 0x1df | this.KEY_CODE_FLAG,
      "Alt+Escape": 0x1ef | this.KEY_CODE_FLAG
    });

    this.MODIFIER_KEYS = new Set(["Alt", "Control", "Meta", "Shift"]);

    this.BG_LAYER = 0;
    this.BLINK_INTERVAL = 600;
    this.BOLD_LAYER = 4;
    this.CELLS_LAYER = 2;
    this.TEXT_LAYER = 3;
    this.UNDERLINE_LAYER = 1;

    this.CURSOR_ID = "pdc-cursor";
    this.ERR = -1;
    this.FONT_TIMEOUT = 3000;
    this.MAX_STOPS_PER_GRADIENT = 61;
    this.OK = 0;
    this.SCREEN_ID = "pdc-screen";
    this.SIZEOF_CELL = 4;
    this.SPACE = 0x20;
    this.TRANSPARENT = -1;

    this.ATTR_SHIFT = 0xb;

    this.ACTIVE_MASK = 0x8000;
    this.BLINK_MASK = 0x0800;
    this.BOLD_MASK = 0x1000;
    this.COLOR_MASK = 0x3ff;
    this.ITALIC_MASK = 0x2000;
    this.RGB_MASK = 0x1000000;
    this.UNDERLINE_MASK = 0x4000;

    this.WHITE_SPACE_CHARS = new Set([
      0x0009, 0x000a, 0x000b, 0x000c, 0x000d, 0x0020, 0x0085, 0x00a0,
      0x1680, 0x180e, 0x2000, 0x2001, 0x2002, 0x2003, 0x2004, 0x2005,
      0x2006, 0x2007, 0x2008, 0x2009, 0x200a, 0x200b, 0x200c, 0x200d,
      0x2060, 0x2028, 0x2029, 0x202f, 0x205f, 0x3000, 0xfeff
    ]);

    this.blurHandler = this.blurHandler.bind(this);
    this.clickHandler = this.clickHandler.bind(this);
    this.contextmenuHandler = this.contextmenuHandler.bind(this);
    this.keydownHandler = this.keydownHandler.bind(this);
    this.keyupHandler = this.keyupHandler.bind(this);
    this.mousedownHandler = this.mousedownHandler.bind(this);
    this.mousemoveHandler = this.mousemoveHandler.bind(this);
    this.mouseupHandler = this.mouseupHandler.bind(this);
    this.pasteHandler = this.pasteHandler.bind(this);
    this.resizeHandler = this.resizeHandler.bind(this);
    this.wheelHandler = this.wheelHandler.bind(this);
    this.copyHandler = this.copyHandler.bind(this);
    this.render = this.render.bind(this);
    this.textDecoder = new TextDecoder("utf-16le");

    this.reset();
  }

  blurHandler() {
    this.currentModifiers = 0;
  }

  // Build CSS gradients for the row, combining adjacent columns with the same
  // color. Chromium mishandles gradients with too many stops
  // (https://issues.chromium.org/issues/443106929), so split them into bounded
  // chunks and use transparent stops to keep each chunk aligned.
  buildGradients(stops, overrideColor = this.TRANSPARENT) {
    let gradients = [];

    for (let chunkStart = 0; chunkStart < stops.length; chunkStart += this.MAX_STOPS_PER_GRADIENT) {
      let chunkStops = "";
      let chunkEnd = Math.min(chunkStart + this.MAX_STOPS_PER_GRADIENT, stops.length);

      if (chunkStart > 0) {
        chunkStops += `#0000 0 ${chunkStart}ch,`;
      }

      for (let col = chunkStart; col < chunkEnd; col++) {
        if (col === chunkEnd - 1 || stops[col] !== stops[col + 1]) {
          const color = stops[col];
          const hex = color !== this.TRANSPARENT
            ? this.colorMap[overrideColor !== this.TRANSPARENT ? overrideColor : color]
            : "#0000";
          const suffix = this.stopSuffixes[col];
          chunkStops += `${hex}${suffix},`;
        }
      }

      if (chunkEnd < stops.length) {
        chunkStops += `#0000 ${chunkEnd}ch`;
      } else {
        chunkStops = chunkStops.slice(0, -1);
      }

      gradients.push(`linear-gradient(to right, ${chunkStops})`);
    }

    return gradients.join(", ");
  }

  buildRow(cols) {
    const rowElement = document.createElement("div");

    rowElement.className = "row";
    rowElement.layers = [];

    const bgLayer = document.createElement("div");
    const boldLayer = document.createElement("div");
    const cellsLayer = document.createElement("div");
    const textLayer = document.createElement("div");
    const underlineLayer = document.createElement("div");

    bgLayer.className = "layer bg";
    bgLayer.cachedBgGradients = "";

    boldLayer.className = "layer bold text";
    boldLayer.hidden = true;
    boldLayer.textNode = document.createTextNode("");
    boldLayer.append(boldLayer.textNode);
    boldLayer.cachedNormalGradients = "";
    boldLayer.cachedBlinkGradients = "";
    boldLayer.hasBlink = false;

    cellsLayer.className = "layer cells";
    cellsLayer.hidden = true;
    cellsLayer.cells = new Array(cols).fill(null).map(() => document.createElement("div"));
    for (const cell of cellsLayer.cells) {
      cell.textNode = document.createTextNode("");
      cell.append(cell.textNode);
      cell.className = "cell";
    }

    textLayer.className = "layer text";
    textLayer.textNode = document.createTextNode("");
    textLayer.append(textLayer.textNode);
    textLayer.cachedNormalGradients = "";
    textLayer.cachedBlinkGradients = "";
    textLayer.hasBlink = false;

    underlineLayer.className = "layer underline";
    underlineLayer.hidden = true;
    underlineLayer.cachedNormalGradients = "";
    underlineLayer.cachedBlinkGradients = "";
    underlineLayer.hasBlink = false;

    rowElement.layers.push(bgLayer, underlineLayer, cellsLayer, textLayer, boldLayer);

    let zIndex = 0;
    for (const layer of rowElement.layers) {
      layer.style.setProperty("--pdc-layer-width", `${cols * this.cellWidth}px`);
      layer.style.setProperty("--pdc-layer", zIndex++);
    }

    rowElement.back = this.buildRowBuffers(cols);
    rowElement.front = this.buildRowBuffers(cols);

    rowElement.append(...rowElement.layers);

    return rowElement;
  }

  buildRowBuffers(cols) {
    return {
      bgStops: new Int16Array(cols).fill(this.TRANSPARENT),
      blinkBoldStops: new Int16Array(cols).fill(this.TRANSPARENT),
      blinkTextStops: new Int16Array(cols).fill(this.TRANSPARENT),
      blinkUnderlineStops: new Int16Array(cols).fill(this.TRANSPARENT),
      fgStops: new Int16Array(cols).fill(this.TRANSPARENT),
      underlineStops: new Int16Array(cols).fill(this.TRANSPARENT),

      cellsData: new Uint16Array(cols).fill(0),
      codePoints: new Uint16Array(cols).fill(this.SPACE),

      boldChars: new Uint16Array(cols).fill(this.SPACE),
      textChars: new Uint16Array(cols).fill(this.SPACE)
    };
  }

  buildStopSuffixCaches() {
    for (let col = 0; col < this.numCols; col++) {
      this.stopSuffixes[col] = ` 0 ${col + 1}ch`;
    }
  }

  clickHandler(event) {
    if (this.isSelecting) {
      return;
    }

    event.preventDefault();

    const { col, row } = this.pixelToCell(event.clientX, event.clientY);
    const btn = event.button;
    const clicks = event.detail % (this.MAX_CLICKS + 1);
    const mods = this.getButtonModifiers(event);

    let action;

    if (this.mouseClickTracking[btn].count > 0) {
      if (clicks === 1) {
        action = this.BUTTON_CLICKED;
      } else if ((clicks === 2) && (this.mouseClickTracking[btn].count > 1)) {
        action = this.BUTTON_DOUBLE_CLICKED;
      } else if ((clicks === 3) && (this.mouseClickTracking[btn].count > 2)) {
        action = this.BUTTON_TRIPLE_CLICKED;
      }

      const buttons = new Array(this.MAX_BUTTONS).fill(this.BUTTON_RELEASED);
      buttons[btn] = action | mods;
      this.enqueueMouseEvent({
        x: col,
        y: row,
        button0: buttons[0],
        button1: buttons[1],
        button2: buttons[2],
        changes: (1 << btn)
      });
    }
  }

  contextmenuHandler(event) {
    if (this.isSelecting) {
      return;
    }

    event.preventDefault();
  }

  copyHandler(event) {
    const selection = window.getSelection();

    if (selection.isCollapsed || selection.rangeCount === 0) {
      return;
    }

    event.preventDefault();

    const range = selection.getRangeAt(0);
    let clipboardText = "";

    for (const row of this.rowBuffer) {
      if (!range.intersectsNode(row)) {
        continue;
      }

      let rowHasSelection = false;
      let start = 0;
      let end = row.front.codePoints.length;

      for (let layer = this.TEXT_LAYER; layer <= this.BOLD_LAYER; layer++) {
        const textNode = row.layers[layer].textNode;
        if (textNode && range.intersectsNode(textNode)) {
          rowHasSelection = true;

          if (range.startContainer === textNode) {
            start = range.startOffset;
          }

          if (range.endContainer === textNode) {
            end = range.endOffset;
          }
        }
      }

      const cellsLayer = row.layers[this.CELLS_LAYER];
      if (cellsLayer && range.intersectsNode(cellsLayer)) {
        for (let col = 0; col < cellsLayer.cells.length; col++) {
          const cellTextNode = cellsLayer.cells[col].textNode;
          if (cellTextNode && range.intersectsNode(cellTextNode)) {
            rowHasSelection = true;

            if (range.startContainer === cellTextNode) {
              start = col;
            }

            if (range.endContainer === cellTextNode) {
              end = col + 1;
            }
          }
        }
      }

      if (rowHasSelection) {
        let selectedText = this.textDecoder.decode(row.front.codePoints.slice(start, end).filter(cp => cp !== 0));
        clipboardText += selectedText + "\n";
      }
    }

    clipboardText = clipboardText.replace(/\n$/, "");
    event.clipboardData.setData("text/plain", clipboardText);
  }

  createAudioContext() {
    const AudioContextClass = globalThis.AudioContext ?? globalThis.webkitAudioContext;

    return AudioContextClass ? new AudioContextClass() : null;
  }

  dequeue_mouse_event() {
    return this.mouseEventQueue.shift();
  }

  enqueueMouseEvent(evt) {
    this.mouseEventQueue.push(evt);
    this.inputBuffer.push(this.KEY_MOUSE);
    this.notifyKeyWaiter();
  }

  getButtonModifiers(event) {
    let flags = 0;
    if (event.shiftKey) flags |= this.PDC_BUTTON_SHIFT;
    if (event.ctrlKey) flags |= this.PDC_BUTTON_CONTROL;
    if (event.altKey) flags |= this.PDC_BUTTON_ALT;
    return flags;
  }

  getCellDimensions(parent = this.screenElement) {
    const span = document.createElement("span");

    span.style.cssText = "position: fixed; color: transparent;";
    span.textContent = "0";
    parent.append(span);

    const rect = span.getBoundingClientRect();

    span.remove();

    return { cellHeight: rect.height, cellWidth: rect.width };
  }

  getGlyphWidth(codePoint) {
    if (this.glyphWidthMap.has(codePoint)) {
      return this.glyphWidthMap.get(codePoint);
    }

    if (!this.glyphWidthCtx) {
      this.glyphWidthCtx = document.createElement("canvas").getContext("2d");
      this.glyphWidthCtx.font = getComputedStyle(this.screenElement).font;
      this.refCharWidth = this.glyphWidthCtx.measureText("0").width;
    }

    const glyphWidth = this.glyphWidthCtx.measureText(String.fromCodePoint(codePoint)).width / this.refCharWidth;
    this.glyphWidthMap.set(codePoint, glyphWidth);

    return glyphWidth;
  }

  getGridDimensions(element) {
    ({ cellHeight: this.cellHeight, cellWidth: this.cellWidth } = this.getCellDimensions(element));

    return {
      numCols: Math.floor(window.visualViewport.width / this.cellWidth),
      numRows: Math.floor(window.visualViewport.height / this.cellHeight)
    };
  }

  hasActiveChars(chars) {
    for (let i = 0; i < chars.length; i++) {
      if (!this.WHITE_SPACE_CHARS.has(chars[i])) return true;
    }
    return false;
  }

  hasActiveStops(stops) {
    for (let i = 0; i < stops.length; i++) {
      if (stops[i] !== this.TRANSPARENT) return true;
    }
    return false;
  }

  initEventHandlers() {
    document.addEventListener("copy", this.copyHandler);
    document.addEventListener("keydown", this.keydownHandler);
    document.addEventListener("keyup", this.keyupHandler);
    document.addEventListener("paste", this.pasteHandler);
    window.addEventListener("blur", this.blurHandler);
    if (this.mouseEnabled) {
      document.addEventListener("mouseup", this.mouseupHandler);
    }
  }

  initObservers() {
    this.mutationObserver = new MutationObserver(() => this.updateUnderlineOffset());
    for (let element = this.screenElement; element; element = element.parentElement) {
      this.mutationObserver.observe(element, { attributes: true, attributeFilter: ["class", "style"] });
    }

    this.resizeObserver = new ResizeObserver(this.resizeHandler);
    this.resizeObserver.observe(this.screenElement);
  }

  keydownHandler(event) {
    if (this.keyboardBinaryMode || event.key === "Escape") {
      event.preventDefault();
    }

    this.restartCursorAnimation();

    if (this.beepContext?.state === "suspended") {
      this.beepContext.resume();
    }

    this.updateModifierState(event);

    const key = event.key;

    if (this.MODIFIER_KEYS.has(key)) {
      return;
    }

    // Intercept modern clipboard operations
    if (event.ctrlKey && event.shiftKey) {
      const lowerKey = key.toLowerCase();

      // Handle Ctrl+Shift+C
      if (lowerKey === "c") {
        event.preventDefault();

        // Dispatch a synthetic copy event
        const clipboardData = new DataTransfer();
        const copyEvent = new ClipboardEvent("copy", {
          clipboardData,
          bubbles: true,
          cancelable: true
        });

        document.dispatchEvent(copyEvent);

        const copiedText = clipboardData.getData("text/plain");
        if (copiedText && navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(copiedText).catch(e => console.error("Clipboard write failed:", e));
        }
        return;
      }

      // Handle Ctrl+Shift+V
      if (lowerKey === "v") {
        event.preventDefault();
        if (navigator.clipboard?.readText) {
          navigator.clipboard.readText()
            .then(text => this.processPaste(text))
            .catch(e => console.error("Clipboard read failed:", e));
        }
        return;
      }
    }

    let codePoint = null;
    let modPrefix = "";

    if (event.altKey) modPrefix = "Alt+";
    else if (event.ctrlKey) modPrefix = "Control+";
    else if (event.shiftKey) modPrefix = "Shift+";

    const searchKey = modPrefix + key;
    if (this.KEY_MAP[searchKey] !== undefined) {
      codePoint = this.KEY_MAP[searchKey];
    }

    if (codePoint === null && key.length === 1) {
      const charCode = key.toUpperCase().charCodeAt(0);

      if (event.ctrlKey) {
        if (charCode === 32) {
          codePoint = 0;
        } else if (charCode >= 63 && charCode <= 95) {
          codePoint = charCode ^ 64;
        }
      } else if (event.altKey) {
        if (charCode >= 65 && charCode <= 90) {
          codePoint = 0x1a1 + (charCode - 65);
        } else if (charCode >= 48 && charCode <= 57) {
          codePoint = 0x197 + (charCode - 48);
        }
      } else {
        codePoint = key.charCodeAt(0);
      }
    }

    if (codePoint !== null) {
      this.inputBuffer.push(codePoint);
      this.notifyKeyWaiter();
    } else {
      console.warn(`Key "${key}" doesn't map to a valid PDCurses code point.`);
    }
  }

  keyupHandler(event) {
    this.updateModifierState(event);
  }

  mousedownHandler(event) {
    const isContextMenuTrigger = event.button === 2 || (event.button === 0 && event.ctrlKey);

    if (this.isSelecting && isContextMenuTrigger && window.getSelection()?.toString() !== "") {
      return;
    }

    if (event.shiftKey) {
      this.isSelecting = true;
      window.getSelection()?.removeAllRanges();
      return;
    }

    this.isSelecting = false;
    window.getSelection()?.removeAllRanges();

    event.preventDefault();

    const { col, row } = this.pixelToCell(event.clientX, event.clientY);
    const btn = event.button;
    const mods = this.getButtonModifiers(event);

    this.pressedButtons |= (1 << btn);
    this.lastMoveCol = col;
    this.lastMoveRow = row;

    this.mouseClickTracking[btn].currentCol = col;
    this.mouseClickTracking[btn].currentRow = row;

    if (col !== this.mouseClickTracking[btn].lastCol || row !== this.mouseClickTracking[btn].lastRow) {
      this.mouseClickTracking[btn].count = 0;
    }

    const buttons = new Array(this.MAX_BUTTONS).fill(this.BUTTON_RELEASED);
    buttons[btn] = this.BUTTON_PRESSED | mods;
    this.enqueueMouseEvent({
      x: col,
      y: row,
      button0: buttons[0],
      button1: buttons[1],
      button2: buttons[2],
      changes: (1 << btn)
    });
  }

  mousemoveHandler(event) {
    if ((!event.buttons) || (this.isSelecting)) {
      return;
    }

    const { col, row } = this.pixelToCell(event.clientX, event.clientY);

    if (this.pressedButtons && (col !== this.lastMoveCol || row !== this.lastMoveRow)) {
      this.lastMoveCol = col;
      this.lastMoveRow = row;

      const mods = this.getButtonModifiers(event);
      const button0 = (this.pressedButtons & 1) ? (this.BUTTON_MOVED | mods) : this.BUTTON_RELEASED;
      const button1 = (this.pressedButtons & 2) ? (this.BUTTON_MOVED | mods) : this.BUTTON_RELEASED;
      const button2 = (this.pressedButtons & 4) ? (this.BUTTON_MOVED | mods) : this.BUTTON_RELEASED;

      let changes = this.PDC_MOUSE_MOVED;
      if (this.pressedButtons & 1) changes |= 1;
      if (this.pressedButtons & 2) changes |= 2;
      if (this.pressedButtons & 4) changes |= 4;

      this.enqueueMouseEvent({ x: col, y: row, button0, button1, button2, changes });
    }
  }

  mouseupHandler(event) {
    if (this.beepContext?.state === "suspended") {
      this.beepContext.resume();
    }

    if (this.isSelecting) return;

    if (event.button === 1 && (this.pressedButtons & (1 << event.button))) {
      event.preventDefault();
    }

    const { col, row } = this.pixelToCell(event.clientX, event.clientY);
    const btn = event.button;
    const mods = this.getButtonModifiers(event);

    if (col !== this.mouseClickTracking[btn].currentCol || row !== this.mouseClickTracking[btn].currentRow) {
      this.mouseClickTracking[btn].count = 0;
    } else if (this.mouseClickTracking[btn].count < this.MAX_CLICKS) {
      this.mouseClickTracking[btn].count++;
    }

    this.mouseClickTracking[btn].lastCol = col;
    this.mouseClickTracking[btn].lastRow = row;


    this.pressedButtons &= ~(1 << btn);

    if (!this.pressedButtons) {
      this.lastMoveCol = -1;
      this.lastMoveRow = -1;
    }

    const buttons = new Array(this.MAX_BUTTONS).fill(this.BUTTON_RELEASED);
    buttons[btn] = this.BUTTON_RELEASED | mods;
    this.enqueueMouseEvent({
      x: col,
      y: row,
      button0: buttons[0],
      button1: buttons[1],
      button2: buttons[2],
      changes: (1 << btn)
    });
  }

  notifyKeyWaiter() {
    if (this.keyReadyHeap) {
      Atomics.store(this.keyReadyHeap, this.keyReady, 1);
      Atomics.notify(this.keyReadyHeap, this.keyReady, 1);
    }
  }

  pasteHandler(event) {
    this.processPaste(event.clipboardData?.getData("text/plain"));
    event.preventDefault();
  }

  PDC_beep() {
    if ((!this.beepContext) || this.throttleBeep) {
      return;
    }

    this.throttleBeep = true;
    setTimeout(() => {
      this.throttleBeep = false;
    }, 250);

    const beepSound = this.beepContext.createOscillator();
    const beepGain = this.beepContext.createGain();

    beepSound.type = "sine";
    beepSound.frequency.value = "587.33";
    beepGain.gain.value = 0.5;
    beepGain.gain.exponentialRampToValueAtTime(
      0.01,
      this.beepContext.currentTime + 0.25
    );

    beepSound.connect(beepGain).connect(this.beepContext.destination);
    beepSound.start();
    beepSound.stop(this.beepContext.currentTime + 0.25);
  }

  PDC_curs_set(visibility) {
    this.cursorSet = visibility;
  }

  PDC_doupdate(lineColor) {
    if (lineColor !== this.lineColor) {
      this.lineColor = lineColor;
      for (let row = 0; row < this.rowBuffer.length; row++) {
        this.dirtyRowsFront.add(row);
      }
    }

    for (const row of this.dirtyRowsBack) {
      const back = this.rowBuffer[row].back;
      const front = this.rowBuffer[row].front;

      front.codePoints.set(back.codePoints);
      front.bgStops.set(back.bgStops);
      front.blinkBoldStops.set(back.blinkBoldStops);
      front.blinkTextStops.set(back.blinkTextStops);
      front.blinkUnderlineStops.set(back.blinkUnderlineStops);
      front.fgStops.set(back.fgStops);
      front.boldChars.set(back.boldChars);
      front.cellsData.set(back.cellsData);
      front.textChars.set(back.textChars);
      front.underlineStops.set(back.underlineStops);

      this.dirtyRowsFront.add(row);
    }

    this.dirtyRowsBack.clear();
  }

  PDC_flushinp() {
    this.inputBuffer.length = 0;
    this.mouseEventQueue.length = 0;
    if (this.keyReadyHeap) {
      Atomics.store(this.keyReadyHeap, this.keyReady, 0);
    }
  }

  PDC_get_columns() {
    return this.numCols;
  }

  PDC_get_key() {
    const key = this.inputBuffer.shift();

    if (!this.inputBuffer.length && this.keyReadyHeap) {
      Atomics.store(this.keyReadyHeap, this.keyReady, 0);
    }

    return key;
  }

  PDC_get_keyboard_binary() {
    return this.keyboardBinaryMode;
  }

  PDC_get_modifiers() {
    return this.currentModifiers;
  }

  PDC_get_rows() {
    return this.numRows;
  }

  async PDC_getclipboard_async(heap, status, onRead) {
    let result = 1; // PDC_CLIP_ACCESS_ERROR
    try {
      if (navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        result = onRead(text);
      }
    } catch {
      result = 1; // PDC_CLIP_ACCESS_ERROR
    } finally {
      Atomics.store(heap, status >>> 2, result + 1);
      Atomics.notify(heap, status >>> 2);
    }
  }

  PDC_gotoyx(row, col) {
    this.cursorElement.newCol = col;
    this.cursorElement.newRow = row;
  }

  PDC_init_color(num, rgb) {
    const hex = `#${(this.RGB_MASK | rgb).toString(16).slice(1)}`;

    if (hex !== this.colorMap[num]) {
      this.colorMap[num] = hex;

      for (let row = 0; row < this.rowBuffer.length; row++) {
        this.dirtyRowsFront.add(row);
      }
      if (num === this.lineColor && this.cursorElement &&
        this.cursorElement.col !== null && this.cursorElement.newCol === null) {
        this.cursorElement.newCol = this.cursorElement.col;
        this.cursorElement.newRow = this.cursorElement.row;
      }
    }
  }

  PDC_mouse_set(enable) {
    if (enable && !this.mouseEnabled) {
      this.screenElement.addEventListener("auxclick", this.clickHandler);
      this.screenElement.addEventListener("click", this.clickHandler);
      this.screenElement.addEventListener("mousedown", this.mousedownHandler);
      this.screenElement.addEventListener("mousemove", this.mousemoveHandler);
      this.screenElement.addEventListener("wheel", this.wheelHandler, { passive: true });
      this.screenElement.addEventListener("contextmenu", this.contextmenuHandler);
      if (this.screenElement.open) {
        document.addEventListener("mouseup", this.mouseupHandler);
      }
      this.mouseEnabled = true;
    } else if (!enable && this.mouseEnabled) {
      this.screenElement.removeEventListener("auxclick", this.clickHandler);
      this.screenElement.removeEventListener("click", this.clickHandler);
      this.screenElement.removeEventListener("mousedown", this.mousedownHandler);
      this.screenElement.removeEventListener("mousemove", this.mousemoveHandler);
      this.screenElement.removeEventListener("wheel", this.wheelHandler);
      this.screenElement.removeEventListener("contextmenu", this.contextmenuHandler);
      document.removeEventListener("mouseup", this.mouseupHandler);
      this.pressedButtons = 0;
      this.mouseEventQueue.length = 0;
      this.mouseEnabled = false;
    }
  }

  PDC_reset_prog_mode() {
    if (!this.screenElement || this.screenElement.open) return;

    this.screenElement.style.visibility = "visible";
    this.screenElement.showModal();
    this.initEventHandlers();
    this.renderAnimationFrameId = requestAnimationFrame(this.render);
  }

  PDC_resize_screen() {
    ({ numCols: this.numCols, numRows: this.numRows } = this.getGridDimensions(this.screenElement));
    this.buildStopSuffixCaches();

    this.rowBuffer.length = 0;
    this.screenElement.replaceChildren();

    for (let row = 0; row < this.numRows; row++) {
      const rowElement = this.buildRow(this.numCols);
      rowElement.style.setProperty("--pdc-row", row + 1);
      this.rowBuffer.push(rowElement);
      this.screenElement.append(rowElement);
    }

    console.log(`[C] PDC_resize_screen: ${this.numRows} rows × ${this.numCols} cols ` +
      `(cell ${this.cellWidth} × ${this.cellHeight})`);

    return this.OK;
  }

  PDC_scr_close() {
    if (!this.screenElement || !this.screenElement.open) return;

    document.removeEventListener("copy", this.copyHandler);
    document.removeEventListener("keydown", this.keydownHandler);
    document.removeEventListener("keyup", this.keyupHandler);
    document.removeEventListener("paste", this.pasteHandler);
    window.removeEventListener("blur", this.blurHandler);
    document.removeEventListener("mouseup", this.mouseupHandler);
    this.currentModifiers = 0;
    this.pressedButtons = 0;
    this.isSelecting = false;
    cancelAnimationFrame(this.renderAnimationFrameId);
    this.screenElement.style.visibility = "hidden";
    this.screenElement.close();
    console.log("Frames rendered: " + this.framesRendered);
  }

  PDC_scr_free() {
    if (!this.screenElement) return;

    this.PDC_scr_close();
    this.PDC_mouse_set(false);
    clearTimeout(this.resizeTimeoutId);
    this.mutationObserver.disconnect();
    this.resizeObserver.disconnect();
    this.screenElement.remove();
    if (this.keyReadyHeap) {
      Atomics.store(this.keyReadyHeap, this.keyReady, 0);
    }

    this.reset();
  }

  async PDC_scr_open_async(heap, screenReady, pageSync) {
    // If the a previous app didn't exit cleanly, clean up old instance
    // and screen element
    const existingScreenElement = document.getElementById(this.SCREEN_ID);
    if (existingScreenElement) {
      if (typeof existingScreenElement?.["PDC_scr_free"] === "function") {
        existingScreenElement["PDC_scr_free"]();
        existingScreenElement.remove();
      } else {
        throw new Error(`An element with id ${this.SCREEN_ID} exists`);
      }
    }
    this.screenElement = document.createElement("dialog");
    this.screenElement.className = "screen";
    this.screenElement.id = this.SCREEN_ID;
    this.screenElement.ariaLabel = "terminal";
    this.screenElement.style.visibility = "hidden";
    this.screenElement["PDC_scr_free"] = () => this.PDC_scr_free();
    this.screenElement.instance = this;
    document.body.append(this.screenElement);

    let fontLoadingTimeoutId;

    try {
      const requestedFontFamily = window.getComputedStyle(this.screenElement).getPropertyValue("--pdc-font-family");

      // This checks that the property is valid CSS for font-family
      if (requestedFontFamily &&
        !CSS.supports("font-family", requestedFontFamily)) {
        throw new Error("Invalid --pdc-font-family");
      }

      const computedFont = window.getComputedStyle(this.screenElement).font;

      const timeoutPromise = new Promise((_, reject) => {
        fontLoadingTimeoutId = setTimeout(() => {
          reject(new Error("Font load timeout"));
        }, this.FONT_TIMEOUT);
      });

      await Promise.race([
        document.fonts.load(computedFont, "0"),
        timeoutPromise
      ]);
    } catch (error) {
      console.warn(error);
      this.screenElement.classList.add("pdc-fallback-fonts");
    } finally {
      clearTimeout(fontLoadingTimeoutId);
    }

    this.cursorElement = document.createElement("div");
    this.cursorElement.textNode = document.createTextNode("");
    this.cursorElement.append(this.cursorElement.textNode);
    this.cursorElement.className = "cursor";
    this.cursorElement.col = null;
    this.cursorElement.id = this.CURSOR_ID;
    this.cursorElement.newCol = null;
    this.cursorElement.newRow = null;
    this.cursorElement.row = null;

    // sync with page if needed, use bracket notation to avoid the closure
    // compiler renaming
    try {
      if (pageSync !== undefined && typeof pageSync !== "function") {
        throw new TypeError("pdcurses.pageSync must be a function");
      }
      const sync = pageSync ?? window?.["pdcPageSync"];
      if (typeof sync === "function") {
        await sync();
      }
    } catch (error) {
      this.screenElement.remove();
      this.screenElement = null;
      throw error;
    }

    this.updateUnderlineOffset();
    this.PDC_resize_screen();
    this.screenElement.append(this.cursorElement);
    this.PDC_gotoyx(0, 0);
    this.initEventHandlers();
    this.initObservers();
    this.screenElement.style.visibility = "visible";
    this.screenElement.showModal();
    this.renderAnimationFrameId = requestAnimationFrame(this.render);

    Atomics.store(heap, screenReady >>> 2, 1);
    Atomics.notify(heap, screenReady >>> 2, 1);
  }

  PDC_set_keyboard_binary(mode) {
    this.keyboardBinaryMode = Boolean(mode);
  }

  PDC_set_tabsize(tabsize) {
    this.tabsize = tabsize;
    this.screenElement.style.setProperty("tab-size", tabsize);
  }

  async PDC_setclipboard_async(bytes, heap, status) {
    let result = 1; // PDC_CLIP_ACCESS_ERROR
    try {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        result = 0; // PDC_CLIP_SUCCESS
      }
    } catch {
      result = 1; // PDC_CLIP_ACCESS_ERROR
    } finally {
      Atomics.store(heap, status >>> 2, result + 1);
      Atomics.notify(heap, status >>> 2);
    }
  }

  PDC_transform_line(heap, base, rowIndex, colIndex, cols) {
    if (rowIndex >= this.rowBuffer.length) {
      return;
    }

    const row = this.rowBuffer[rowIndex];

    for (let col = colIndex; col < colIndex + cols; col++) {
      const offset = (col - colIndex) * this.SIZEOF_CELL;
      const bg = heap[base + offset + 2];
      const ch = heap[base + offset];
      const attrs = heap[base + offset + 3];
      const fg = heap[base + offset + 1];
      const blink = (attrs & 1) !== 0;
      const bold = (attrs & 2) !== 0;
      const italic = (attrs & 4) !== 0;
      const underline = (attrs & 8) !== 0;

      row.back.bgStops[col] = bg;
      row.back.codePoints[col] = ch;

      if (!ch) {
        row.back.blinkBoldStops[col] = this.TRANSPARENT;
        row.back.blinkTextStops[col] = this.TRANSPARENT;
        row.back.boldChars[col] = this.SPACE;
        row.back.cellsData[col] = 0;
        row.back.textChars[col] = this.SPACE;
        row.back.fgStops[col] = this.TRANSPARENT;
        row.back.blinkUnderlineStops[col] = this.TRANSPARENT;
        row.back.underlineStops[col] = this.TRANSPARENT;
        continue;
      }

      if ((this.getGlyphWidth(ch) !== 1) || italic) {
        row.back.cellsData[col] = (this.ACTIVE_MASK | (attrs << this.ATTR_SHIFT) | fg);
        row.back.blinkBoldStops[col] = this.TRANSPARENT;
        row.back.blinkTextStops[col] = this.TRANSPARENT;
        row.back.blinkUnderlineStops[col] = this.TRANSPARENT;
        row.back.fgStops[col] = this.TRANSPARENT;
        row.back.underlineStops[col] = this.TRANSPARENT;
        row.back.boldChars[col] = this.SPACE;
        row.back.textChars[col] = this.SPACE;
      } else {
        row.back.cellsData[col] = 0;
        row.back.fgStops[col] = fg;

        if (bold) {
          row.back.boldChars[col] = ch;
          row.back.textChars[col] = this.SPACE;
          row.back.blinkBoldStops[col] = blink ? this.TRANSPARENT : fg;
          row.back.blinkTextStops[col] = this.TRANSPARENT;
        } else {
          row.back.boldChars[col] = this.SPACE;
          row.back.textChars[col] = ch;
          row.back.blinkBoldStops[col] = this.TRANSPARENT;
          row.back.blinkTextStops[col] = blink ? this.TRANSPARENT : fg;
        }

        if (underline) {
          row.back.blinkUnderlineStops[col] = blink ? this.TRANSPARENT : fg;
          row.back.underlineStops[col] = fg;
        } else {
          row.back.blinkUnderlineStops[col] = this.TRANSPARENT;
          row.back.underlineStops[col] = this.TRANSPARENT;
        }
      }
      this.dirtyRowsBack.add(rowIndex);
    }
  }

  pixelToCell(clientX, clientY) {
    const rect = this.screenElement.getBoundingClientRect();

    return {
      col: Math.max(0, Math.min(this.numCols - 1, Math.floor((clientX - rect.left) / this.cellWidth))),
      row: Math.max(0, Math.min(this.numRows - 1, Math.floor((clientY - rect.top) / this.cellHeight)))
    };
  }

  processPaste(text) {
    const pastedText = (text ?? "").replace(/\r\n/g, "\n");

    if (pastedText) {
      for (const char of pastedText) {
        let codePoint = char.codePointAt(0);

        // Terminals conventionally use Carriage Return (0x0d) for Enter/Line feeds
        if (codePoint === 0x0a) {
          codePoint = 0x0d;
        }

        this.inputBuffer.push(codePoint);
      }
      this.notifyKeyWaiter();
    }
  }

  render() {
    for (const rowIndex of this.dirtyRowsFront) {
      if (rowIndex >= this.rowBuffer.length) continue;

      const row = this.rowBuffer[rowIndex];
      const bgLayer = row.layers[this.BG_LAYER];
      const underlineLayer = row.layers[this.UNDERLINE_LAYER];
      const cellsLayer = row.layers[this.CELLS_LAYER];
      const textLayer = row.layers[this.TEXT_LAYER];
      const boldLayer = row.layers[this.BOLD_LAYER];

      const bgGradients = this.buildGradients(row.front.bgStops);
      const fgGradients = this.buildGradients(row.front.fgStops);

      if (bgGradients !== bgLayer.cachedBgGradients) {
        bgLayer.style.setProperty("--pdc-bg-gradients", bgGradients);
        bgLayer.cachedBgGradients = bgGradients;
      }

      // --- Bold Layer Processing ---
      const hasBoldText = this.hasActiveChars(row.front.boldChars);
      boldLayer.hidden = !hasBoldText;

      if (hasBoldText) {
        const boldText = this.textDecoder.decode(row.front.boldChars);
        const blinkGradients = this.buildGradients(row.front.blinkBoldStops);
        const hasBlink = fgGradients !== blinkGradients;

        boldLayer.hasBlink = hasBlink;
        boldLayer.style.setProperty("--pdc-fg-gradients", this.blinkOpacity ? fgGradients : blinkGradients);

        if (fgGradients !== boldLayer.cachedNormalGradients || blinkGradients !== boldLayer.cachedBlinkGradients) {
          boldLayer.cachedNormalGradients = fgGradients;
          boldLayer.cachedBlinkGradients = blinkGradients;
        }
        if (boldText !== boldLayer.textNode.data) {
          boldLayer.textNode.data = boldText;
        }
      } else {
        boldLayer.hasBlink = false;
      }

      // --- Text Layer Processing ---
      const hasText = this.hasActiveChars(row.front.textChars);
      textLayer.hidden = !hasText;

      if (hasText) {
        const text = this.textDecoder.decode(row.front.textChars);
        const blinkGradients = this.buildGradients(row.front.blinkTextStops);
        const hasBlink = fgGradients !== blinkGradients;

        textLayer.hasBlink = hasBlink;
        textLayer.style.setProperty("--pdc-fg-gradients", this.blinkOpacity ? fgGradients : blinkGradients);

        if (fgGradients !== textLayer.cachedNormalGradients || blinkGradients !== textLayer.cachedBlinkGradients) {
          textLayer.cachedNormalGradients = fgGradients;
          textLayer.cachedBlinkGradients = blinkGradients;
        }
        if (text !== textLayer.textNode.data) {
          textLayer.textNode.data = text;
        }
      } else {
        textLayer.hasBlink = false;
      }

      // --- Underline Layer Processing ---
      const hasUnderline = this.hasActiveStops(row.front.underlineStops);
      underlineLayer.hidden = !hasUnderline;

      if (hasUnderline) {
        const underlineGradients = this.buildGradients(row.front.underlineStops, this.lineColor);
        const blinkGradients = this.buildGradients(row.front.blinkUnderlineStops, this.lineColor);
        const hasBlink = underlineGradients !== blinkGradients;

        underlineLayer.hasBlink = hasBlink;
        underlineLayer.style.setProperty("--pdc-underline-gradients", this.blinkOpacity ? underlineGradients : blinkGradients);

        if (underlineGradients !== underlineLayer.cachedNormalGradients || blinkGradients !== underlineLayer.cachedBlinkGradients) {
          underlineLayer.cachedNormalGradients = underlineGradients;
          underlineLayer.cachedBlinkGradients = blinkGradients;
        }
      } else {
        underlineLayer.hasBlink = false;
      }

      // --- Cells Layer Processing ---
      let hasCells = false;
      for (let col = 0; col < this.numCols; col++) {
        const cell = cellsLayer.cells[col];
        const cellsData = row.front.cellsData[col];

        if (!cellsData) {
          if (cell.parentNode) cell.remove();
          continue;
        }

        const color = this.colorMap[(cellsData & this.COLOR_MASK)];
        const underline = Boolean(cellsData & this.UNDERLINE_MASK);
        const italic = Boolean(cellsData & this.ITALIC_MASK);
        const bold = Boolean(cellsData & this.BOLD_MASK);
        const blink = Boolean(cellsData & this.BLINK_MASK);

        cell.style.setProperty("--pdc-col", col + 1);
        cell.style.setProperty("--pdc-fg-color", color);
        cell.style.setProperty("--pdc-line-color", this.lineColor === this.TRANSPARENT ? color : this.colorMap[this.lineColor]);
        cell.textNode.data = String.fromCodePoint(row.front.codePoints[col]);
        cell.classList.toggle("blink", blink);
        cell.classList.toggle("bold", bold);
        cell.classList.toggle("italic", italic);
        cell.classList.toggle("underline", underline);
        if (!cell.parentNode) cellsLayer.append(cell);
        hasCells = true;
      }

      cellsLayer.hidden = !hasCells;
    }

    if (this.dirtyRowsFront.size > 0) {
      this.framesRendered++;
    }

    this.dirtyRowsFront.clear();

    if (this.cursorSet !== null) {
      this.cursorElement.hidden = !this.cursorSet;
      this.cursorSet = null;
    }

    if (this.cursorElement.newCol !== null && this.cursorElement.newRow !== null) {
      const currentCol = this.cursorElement.col;
      const currentRow = this.cursorElement.row;
      const newCol = this.cursorElement.newCol;
      const newRow = this.cursorElement.newRow;
      const row = this.rowBuffer[newRow];
      const textContent = String.fromCodePoint(row.front.codePoints[newCol]);
      const isCell = row.layers[this.CELLS_LAYER].cells[newCol].parentNode;

      let bgColor = row.front.bgStops[newCol];
      let fgColor;
      let classList = "cursor";

      if (isCell) {
        fgColor = row.front.cellsData[newCol] & this.COLOR_MASK;
        if (row.front.cellsData[newCol] & this.BOLD_MASK) classList += " bold";
        if (row.front.cellsData[newCol] & this.ITALIC_MASK) classList += " italic";
        if (row.front.cellsData[newCol] & this.UNDERLINE_MASK) classList += " underline";
      } else {
        fgColor = row.front.fgStops[newCol];
        if (row.front.boldChars[newCol] !== this.SPACE) {
          classList += " bold";
        }

        if (row.front.underlineStops[newCol] !== this.TRANSPARENT) {
          classList += " underline";
        }
      }

      this.cursorElement.textNode.data = textContent;
      this.cursorElement.style.setProperty("--pdc-cursor-col", `${newCol + 1}`);
      this.cursorElement.style.setProperty("--pdc-cursor-row", `${newRow + 1}`);
      this.cursorElement.style.setProperty("--pdc-bg-color", `${(bgColor === "") || (bgColor === this.TRANSPARENT) ? "white" : this.colorMap[fgColor]}`);
      this.cursorElement.style.setProperty("--pdc-fg-color", `${(fgColor === "") || (fgColor === this.TRANSPARENT) ? "black" : this.colorMap[bgColor]}`);
      if (this.lineColor === this.TRANSPARENT) {
        this.cursorElement.style.removeProperty("--pdc-line-color");
      } else {
        this.cursorElement.style.setProperty("--pdc-line-color", this.colorMap[this.lineColor]);
      }
      this.cursorElement.className = classList;

      if ((currentCol !== newCol) || (currentRow !== newRow)) {
        this.cursorElement.remove();
        this.screenElement.append(this.cursorElement);
        this.restartCursorAnimation();
      }

      this.cursorElement.col = newCol;
      this.cursorElement.row = newRow;
      this.cursorElement.newCol = null;
      this.cursorElement.newRow = null;
    }

    // --- Synchronized Blinking Timer ---
    if (Date.now() >= this.nextBlink) {
      this.blinkOpacity ^= 1;

      // 1. Instantly update all .cell.blink opacities simultaneously
      this.screenElement.style.setProperty("--pdc-blink-cell-opacity", `${this.blinkOpacity}`);

      // 2. Only update gradient layers that actually contain actively blinking text
      for (const row of this.rowBuffer) {
        const boldLayer = row.layers[this.BOLD_LAYER];
        if (boldLayer.hasBlink) {
          boldLayer.style.setProperty("--pdc-fg-gradients", this.blinkOpacity ? boldLayer.cachedNormalGradients : boldLayer.cachedBlinkGradients);
        }

        const textLayer = row.layers[this.TEXT_LAYER];
        if (textLayer.hasBlink) {
          textLayer.style.setProperty("--pdc-fg-gradients", this.blinkOpacity ? textLayer.cachedNormalGradients : textLayer.cachedBlinkGradients);
        }

        const underlineLayer = row.layers[this.UNDERLINE_LAYER];
        if (underlineLayer.hasBlink) {
          underlineLayer.style.setProperty("--pdc-underline-gradients", this.blinkOpacity ? underlineLayer.cachedNormalGradients : underlineLayer.cachedBlinkGradients);
        }
      }
      this.nextBlink = Date.now() + this.BLINK_INTERVAL;
    }

    this.renderAnimationFrameId = requestAnimationFrame(this.render);
  }

  reset() {
    this.beepContext = this.createAudioContext();
    this.blinkOpacity = 1;
    this.cellHeight = 0;
    this.cellWidth = 0;
    this.colorMap = {};
    this.currentModifiers = 0;
    this.cursorElement = null;
    this.cursorSet = null;
    this.dirtyRowsBack = new Set();
    this.dirtyRowsFront = new Set();
    this.framesRendered = 0;
    this.glyphWidthCtx = null;
    this.glyphWidthMap = new Map();
    this.inputBuffer = [];
    this.isSelecting = false;
    this.keyboardBinaryMode = false;
    this.keyReadyHeap = null;
    this.keyReady = 0;
    this.lastClickTime = 0;
    this.lastClickCol = -1;
    this.lastClickRow = -1;
    this.lastClickButton = -1;
    this.lastMoveCol = -1;
    this.lastMoveRow = -1;
    this.lineColor = this.TRANSPARENT;
    this.mouseClickTracking = [];
    for (let i = 0; i < this.MAX_BUTTONS; i++) {
      this.mouseClickTracking.push({ count: 0, currentCol: -1, currentRow: -1, lastCol: -1, lastRow: -1 });
    }
    this.mouseEnabled = false;
    this.mouseEventQueue = [];
    this.nextBlink = Date.now() + this.BLINK_INTERVAL;
    this.numCols = 0;
    this.numRows = 0;
    this.mutationObserver = null;
    this.pressedButtons = 0;
    this.refCharWidth = null;
    this.renderAnimationFrameId = null;
    this.resizeObserver = null;
    this.resizeTimeoutId = null;
    this.rowBuffer = [];
    this.screenElement = null;
    this.stopSuffixes = [];
    this.throttleBeep = false;
  }

  resizeHandler() {
    clearTimeout(this.resizeTimeoutId);
    this.resizeTimeoutId = setTimeout(() => {
      const { numCols: newCols, numRows: newRows } = this.getGridDimensions(this.screenElement);

      if ((newCols !== this.numCols || newRows !== this.numRows) &&
        this.inputBuffer[0] !== this.KEY_RESIZE) {
        this.inputBuffer.unshift(this.KEY_RESIZE);
        this.notifyKeyWaiter();
      }
    }, this.PDC_RESIZE_WAIT);
  }

  restartCursorAnimation() {
    if (!this.cursorElement) {
      return;
    }

    this.cursorElement.style.setProperty("animation-name", "none");
    this.cursorElement.offsetWidth;
    this.cursorElement.style.setProperty("animation-name", "blink-cursor");
  }

  set_key_notify(heap, keyReady) {
    this.keyReadyHeap = heap;
    this.keyReady = keyReady >>> 2;
  }

  updateModifierState(event) {
    this.currentModifiers = 0;
    if (event.shiftKey) this.currentModifiers |= this.PDC_KEY_MODIFIER_SHIFT;
    if (event.ctrlKey) this.currentModifiers |= this.PDC_KEY_MODIFIER_CONTROL;
    if (event.altKey) this.currentModifiers |= this.PDC_KEY_MODIFIER_ALT;
  }

  updateUnderlineOffset() {
    const baselineMarker = document.createElement("span");
    baselineMarker.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";

    const underlineProbe = document.createElement("div");
    underlineProbe.style.cssText = "position: fixed; color: transparent";
    underlineProbe.textContent = "0";
    underlineProbe.append(baselineMarker);
    this.screenElement.append(underlineProbe);

    const probeRect = underlineProbe.getBoundingClientRect();
    const markerRect = baselineMarker.getBoundingClientRect();
    const baselineFromBottom = probeRect.bottom - markerRect.bottom;
    underlineProbe.remove();

    const fontSize = parseFloat(getComputedStyle(this.screenElement).fontSize || 16);
    const offsetFromBaseline = Math.max(1, Math.round(fontSize * 0.1));
    const offset = Math.max(0, baselineFromBottom - offsetFromBaseline);

    this.screenElement.style.setProperty("--pdc-calculated-underline-offset", `${offset}px`);
  }

  wheelHandler(event) {
    const { col, row } = this.pixelToCell(event.clientX, event.clientY);
    let changes = 0;

    if (event.deltaY < 0) changes |= this.PDC_MOUSE_WHEEL_UP;
    else if (event.deltaY > 0) changes |= this.PDC_MOUSE_WHEEL_DOWN;
    if (event.deltaX < 0) changes |= this.PDC_MOUSE_WHEEL_LEFT;
    else if (event.deltaX > 0) changes |= this.PDC_MOUSE_WHEEL_RIGHT;

    if (changes) {
      this.enqueueMouseEvent({
        x: col,
        y: row,
        button0: this.BUTTON_RELEASED,
        button1: this.BUTTON_RELEASED,
        button2: this.BUTTON_RELEASED,
        changes
      });
    }
  }
}
