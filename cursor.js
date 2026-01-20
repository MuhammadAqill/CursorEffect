// https://www.reddit.com/r/vscode/comments/11e66xh/i_made_neovide_alike_cursor_effect_on_vscode/

// Configuration

// Set the color of the cursor trail (WARNA EKOR ASAL - UNGU)
const Color = "#FFEA00" 

// Set the style of the cursor to either a line or block
const CursorStyle = "block" // Options are 'line' or 'block'

// Set the length of the cursor trail.
const TrailLength = 8 

// Set the polling rate (100ms untuk respon pantas masa scroll)
const CursorUpdatePollingRate = 100 

// --- KONFIGURASI GLOWING (CAHAYA BERSINAR) ---
// Ubah ini untuk mengawal kekuatan cahaya
const UseGlow = true;          // Set 'true' untuk ada glowing, 'false' untuk tiada
const GlowAmount = 30;         // Kekuatan blur/glow (Nombor lebih besar = lebih "fluffy")
const GlowColor = Color;       // Warna glow (biasanya sama dengan warna cursor)

// --- KONFIGURASI PERCIKAN (SPARKS) ---
const SparkColor = "#FFEA00";   // Warna percikan
const SparkAmount = 0;          // Jumlah percikan
const SparkVelocity = 0;        // Kelajuan percikan
const SparkGlow = true;         // Adakah percikan juga perlu glowing?

// imported from https://github.com/tholman/cursor-effects/blob/master/src/rainbowCursor.js
function createTrail(options) {
  const totalParticles = options?.length || 20
  let particlesColor = options?.color || "#A052FF"
  const style = options?.style || "block"
  const canvas = options?.canvas
  const context = canvas.getContext("2d")
  let cursor = { x: 0, y: 0 }
  let particles = []
  let width,height
  let sizeX = options?.size || 3
  let sizeY = options?.sizeY || sizeX*2.2
  let cursorsInitted = false

  // --- VARIABLES UNTUK SPARKS ---
  let sparks = [];
  let lastSparkX = 0;
  let lastSparkY = 0;

  // update canvas size
  function updateSize(x,y) {
    width = x
    height = y
    canvas.width = x
    canvas.height = y
  }

  // --- CLASS: SPARK (PERCIKAN ELEKTRIK) ---
  class Spark {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.angle = Math.random() * Math.PI * 2; 
      this.speed = Math.random() * SparkVelocity + 1;
      this.vx = Math.cos(this.angle) * this.speed;
      this.vy = Math.sin(this.angle) * this.speed;
      this.life = 1.0; 
      this.decay = Math.random() * 0.05 + 0.05; 
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.x += (Math.random() - 0.5) * 5; // Zigzag
      this.y += (Math.random() - 0.5) * 5;
      this.life -= this.decay;
    }

    draw(ctx) {
      ctx.beginPath();
      
      // Setup Transparency & Color
      ctx.globalAlpha = this.life; // Pudar ikut nyawa
      ctx.strokeStyle = SparkColor; 
      
      // --- GLOWING EFFECT FOR SPARKS ---
      if (SparkGlow) {
        ctx.shadowBlur = 15; // Glow untuk spark sedikit kecil dari trail
        ctx.shadowColor = SparkColor;
      } else {
        ctx.shadowBlur = 0;
      }
      
      ctx.lineWidth = 2;
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x - this.vx, this.y - this.vy);
      ctx.stroke();
      
      // Reset Alpha & Shadow to prevent bleeding
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0; 
    }
  }

  // update cursor position
  function move(x,y) {
    x = x + sizeX/2
    cursor.x = x
    cursor.y = y

    // --- LOGIC TAMBAH SPARK ---
    const dist = Math.hypot(x - lastSparkX, y - lastSparkY);
    if (dist > 5) {
        for(let i=0; i<SparkAmount; i++) {
            sparks.push(new Spark(x, y + sizeY/2));
        }
        lastSparkX = x;
        lastSparkY = y;
    }

    if (cursorsInitted === false) {
      cursorsInitted = true
      for (let i = 0; i < totalParticles; i++) {
        addParticle(x, y)
      }
    }
  }

  // particle class
  class Particle {
    constructor(x, y) {
      this.position = { x: x, y: y }
    }
  }

  function addParticle(x, y, image) {
    particles.push(new Particle(x, y, image))
  }

  function calculatePosition() {
    let x = cursor.x,y = cursor.y

    for (const particleIndex in particles) {
      const nextParticlePos = (particles[+particleIndex + 1] || particles[0]).position
      const particlePos = particles[+particleIndex].position

      particlePos.x = x;
      particlePos.y = y;
      
      x += (nextParticlePos.x - particlePos.x) * 0.42
      y += (nextParticlePos.y - particlePos.y) * 0.35
    }
  }

  // for block cursor
  function drawLines() {
    context.beginPath()
    context.lineJoin = "round"
    context.strokeStyle = particlesColor
    const lineWidth = Math.min(sizeX,sizeY)
    context.lineWidth = lineWidth

    // --- GLOWING EFFECT FOR TRAIL (BLOCK) ---
    if (UseGlow) {
      context.shadowColor = GlowColor;
      context.shadowBlur = GlowAmount;
    } else {
      context.shadowBlur = 0;
    }

    // draw 3 lines
    let ymut = (sizeY-lineWidth)/3
    for (let yoffset=0;yoffset<=3;yoffset++) {
      let offset = yoffset*ymut
      for (const particleIndex in particles) {
        const pos = particles[particleIndex].position
        if (particleIndex == 0) {
          context.moveTo(pos.x, pos.y + offset + lineWidth/2)
        } else {
          context.lineTo(pos.x, pos.y + offset + lineWidth/2)
        }
      }
    }
    context.stroke()
    
    // Reset shadow selepas lukis supaya tidak ganggu frame seterusnya jika perlu
    context.shadowBlur = 0; 
  }

  // for line cursor
  function drawPath() {
    context.beginPath()
    context.fillStyle = particlesColor
    
    // --- GLOWING EFFECT FOR TRAIL (LINE FILL) ---
    if (UseGlow) {
      context.shadowColor = GlowColor;
      context.shadowBlur = GlowAmount;
    } else {
      context.shadowBlur = 0;
    }

    // draw path
    for (let particleIndex=0;particleIndex<totalParticles;particleIndex++) {
      const pos = particles[+particleIndex].position
      if (particleIndex == 0) {
        context.moveTo(pos.x, pos.y)
      } else {
        context.lineTo(pos.x, pos.y)
      }
    }
    for (let particleIndex=totalParticles-1;particleIndex>=0;particleIndex--) {
      const pos = particles[+particleIndex].position
      context.lineTo(pos.x, pos.y+sizeY)
    }
    context.closePath()
    context.fill()

    context.beginPath()
    context.lineJoin = "round"
    context.strokeStyle = particlesColor
    context.lineWidth = Math.min(sizeX,sizeY)
    
    // --- GLOWING EFFECT FOR TRAIL (LINE STROKE) ---
    if (UseGlow) {
      context.shadowColor = GlowColor;
      context.shadowBlur = GlowAmount;
    }

    // for up&down
    let offset = -sizeX/2 + sizeY/2
    for (const particleIndex in particles) {
      const pos = particles[particleIndex].position
      if (particleIndex == 0) {
        context.moveTo(pos.x, pos.y + offset)
      } else {
        context.lineTo(pos.x, pos.y + offset)
      }
    }
    context.stroke()
    
    // Reset shadow
    context.shadowBlur = 0;
  }

  function updateParticles() {
    if (!cursorsInitted) return

    context.clearRect(0, 0, width, height)
    calculatePosition()

    // 1. Draw Original Trail
    if (style=="line") drawPath()
    else if (style=="block") drawLines()

    // 2. Draw Sparks
    context.save();
    context.globalCompositeOperation = 'lighter'; // Ini juga membantu efek glowing (additive blending)
    for (let i = 0; i < sparks.length; i++) {
        sparks[i].update();
        sparks[i].draw(context);
        if (sparks[i].life <= 0) {
            sparks.splice(i, 1);
            i--;
        }
    }
    context.restore();
  }

  function updateCursorSize(newSize,newSizeY) {
    sizeX = newSize
    if (newSizeY) sizeY = newSizeY
  }

  return {
    updateParticles: updateParticles,
    move: move,
    updateSize: updateSize,
    updateCursorSize: updateCursorSize
  }
}

// cursor create/remove/move event handler
// by qwreey
// (very dirty but may working)
async function createCursorHandler(handlerFunctions) {
  // Get Editor with dirty way (... due to vscode plugin api's limit)
  /** @type { Element } */
  let editor
  while (!editor) {
    await new Promise(resolve=>setTimeout(resolve, 100))
    editor = document.querySelector(".part.editor")
  }
  handlerFunctions?.onStarted(editor)

  // cursor cache
  let updateHandlers = []
  let cursorId = 0
  let lastObjects = {}
  let lastCursor = 0

  // --- FIX SCROLL ---
  let scrollableElement = editor.querySelector('.monaco-scrollable-element');
  if (scrollableElement) {
    scrollableElement.addEventListener('scroll', () => {
        let {left:editorX,top:editorY} = editor.getBoundingClientRect()
        for (handler of updateHandlers) handler(editorX,editorY)
    }, { passive: true });
  }

  // cursor update handler
  function createCursorUpdateHandler(target,cursorId,cursorHolder,minimap) {
    let lastX,lastY // save last position
    let update = (editorX,editorY)=>{
      // If cursor was destroyed, remove update handler
      if (!lastObjects[cursorId]) {
        updateHandlers.splice(updateHandlers.indexOf(update),1)
        return
      }

      // get cursor position
      let {left:newX,top:newY} = target.getBoundingClientRect()
      let revX = newX-editorX,revY = newY-editorY

      // if have no changes, ignore
      if (revX == lastX && revY == lastY && lastCursor == cursorId) return
      lastX = revX;lastY = revY // update last position

      // wrong position
      if (revX<=0 || revY<=0) return

      // if it is invisible, ignore
      if (target.style.visibility == "hidden") return

      // if moved over minimap, ignore
      if (minimap && minimap.offsetWidth != 0 && minimap.getBoundingClientRect().left <= newX) return

      // if cursor is not displayed on screen, ignore
      if (cursorHolder.getBoundingClientRect().left > newX) return

      // update corsor position
      lastCursor = cursorId
      handlerFunctions?.onCursorPositionUpdated(revX,revY)
      handlerFunctions?.onCursorSizeUpdated(target.clientWidth,target.clientHeight)
    }
    updateHandlers.push(update)
  }

  // handle cursor create/destroy event
  let lastVisibility = "hidden"
  setInterval(async ()=>{
    let now = [],count = 0
    // created
    for (const target of editor.getElementsByClassName("cursor")) {
      if (target.style.visibility != "hidden") count++
      if (target.hasAttribute("cursorId")) {
        now.push(+target.getAttribute("cursorId"))
        continue
      }
      let thisCursorId = cursorId++
      now.push(thisCursorId)
      lastObjects[thisCursorId] = target
      target.setAttribute("cursorId",thisCursorId)
      let cursorHolder = target.parentElement.parentElement.parentElement
      let minimap = cursorHolder.parentElement.querySelector(".minimap")
      createCursorUpdateHandler(target,thisCursorId,cursorHolder,minimap)
    }
    
    // update visible
    let visibility = count<=1 ? "visible" : "hidden"
    if (visibility != lastVisibility) {
      handlerFunctions?.onCursorVisibilityChanged(visibility)
      lastVisibility = visibility
    }

    // destroyed
    for (const id in lastObjects) {
      if (now.includes(+id)) continue
      delete lastObjects[+id]
    }
  },handlerFunctions?.cursorUpdatePollingRate || 500)

  // read cursor position polling
  function updateLoop() {
    let {left:editorX,top:editorY} = editor.getBoundingClientRect()
    for (handler of updateHandlers) handler(editorX,editorY)
    handlerFunctions?.onLoop()
    requestAnimationFrame(updateLoop)
  }

  // handle editor view size changed event
  function updateEditorSize() {
    handlerFunctions?.onEditorSizeUpdated(editor.clientWidth,editor.clientHeight)
  }
  new ResizeObserver(updateEditorSize).observe(editor)
  updateEditorSize()

  // startup
  updateLoop()
  handlerFunctions?.onReady()
}

// Main handler code
let cursorCanvas,rainbowCursorHandle
createCursorHandler({

  // cursor create/destroy event handler polling rate
  cursorUpdatePollingRate: CursorUpdatePollingRate,

  // When editor instance stared
  onStarted: (editor)=>{
    // create new canvas for make animation
    cursorCanvas = document.createElement("canvas")
    cursorCanvas.style.pointerEvents = "none"
    cursorCanvas.style.position = "absolute"
    cursorCanvas.style.top = "0px"
    cursorCanvas.style.left = "0px"
    cursorCanvas.style.zIndex = "1000"
    
    // --- PENTING UNTUK EFEK GLOWING ---
    // 'screen' atau 'lighter' menjadikan warna bertambah terang apabila bertindih
    cursorCanvas.style.mixBlendMode = "screen"; 
    
    editor.appendChild(cursorCanvas)

    let color = Color
    if (color == "default") {
      color = getComputedStyle(
        document.querySelector("body>.monaco-workbench"))
        .getPropertyValue("--vscode-editorCursor-background")
        .trim()
    }

    rainbowCursorHandle = createTrail({
      length: TrailLength,
      color: color,
      size: 7,
      style: CursorStyle,
      canvas: cursorCanvas
    })
  },

  onReady:()=>{},

  // when cursor moved
  onCursorPositionUpdated: (x,y)=>{
    rainbowCursorHandle.move(x,y)
  },

  // when editor view size changed
  onEditorSizeUpdated: (x,y)=>{
    rainbowCursorHandle.updateSize(x,y)
  },

  // when cursor size changed (emoji, ...)
  onCursorSizeUpdated: (x,y)=>{
    rainbowCursorHandle.updateCursorSize(x,y)
  },

  // when using multi cursor... just hide all
  onCursorVisibilityChanged: (visibility)=>{
    cursorCanvas.style.visibility = visibility
  },

  // update animation
  onLoop: ()=>{
    rainbowCursorHandle.updateParticles()
  },

})