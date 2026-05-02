const video = document.getElementById('video');
const canvas = document.getElementById('mainCanvas');
const ctx = canvas.getContext('2d');
const timerEl = document.getElementById('timer');
const startBtn = document.getElementById('startBtn');
const editorSection = document.getElementById('editor-section');
const drawBtn = document.getElementById('drawModeBtn');

let baseImage = null;
let isDrawing = false;
let drawMode = false;

// Memulai Kamera
navigator.mediaDevices.getUserMedia({ video: true })
    .then(s => video.srcObject = s)
    .catch(err => alert("Kamera mati atau izin ditolak! Cek settingan browser."));

function updatePreview() { video.style.filter = document.getElementById('filterSelect').value; }

function toggleDrawMode() {
    drawMode = !drawMode;
    drawBtn.classList.toggle('active');
    drawBtn.innerText = drawMode ? "🖌️ Tanda Tangan: AKTIF" : "🖌️ Tanda Tangan: OFF";
}

// Logika Tanda Tangan Hitam
canvas.addEventListener('mousedown', (e) => {
    if (!drawMode) return;
    isDrawing = true;
    ctx.beginPath();
    const rect = canvas.getBoundingClientRect();
    ctx.moveTo((e.clientX - rect.left) * (canvas.width / rect.width), (e.clientY - rect.top) * (canvas.height / rect.height));
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing || !drawMode) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#000000';
    ctx.lineTo((e.clientX - rect.left) * (canvas.width / rect.width), (e.clientY - rect.top) * (canvas.height / rect.height));
    ctx.stroke();
});

canvas.addEventListener('mouseup', () => isDrawing = false);

async function runStudio() {
    startBtn.disabled = true;
    editorSection.style.display = 'none';
    const mode = parseInt(document.getElementById('modeSelect').value);
    const filter = document.getElementById('filterSelect').value;
    
    canvas.width = 800;
    canvas.height = (mode === 4) ? 1100 : 900;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let positions = (mode === 1) ? [{x:40, y:40, w:720, h:820}] : [
        {x:40, y:40, w:340, h:450}, {x:420, y:40, w:340, h:450},
        {x:40, y:530, w:340, h:450}, {x:420, y:530, w:340, h:450}
    ];

    for (let i = 0; i < mode; i++) {
        timerEl.style.display = 'block';
        for (let s = 3; s > 0; s--) {
            timerEl.innerText = s;
            await new Promise(r => setTimeout(r, 1000));
        }
        timerEl.style.display = 'none';
        document.getElementById('shutter').play();
        document.getElementById('flash').classList.add('flash-active');
        setTimeout(() => document.getElementById('flash').classList.remove('flash-active'), 300);

        ctx.save();
        ctx.filter = filter;
        ctx.translate(positions[i].x + positions[i].w, positions[i].y);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, positions[i].w, positions[i].h);
        ctx.restore();
        if (i < mode - 1) await new Promise(r => setTimeout(r, 1500));
    }

    baseImage = new Image();
    baseImage.src = canvas.toDataURL();
    editorSection.style.display = 'block';
    startBtn.disabled = false;
}

// Logika Stiker di Pojok Kanan Atas
function addStickerToPhotos(src) {
    const sticker = new Image();
    sticker.crossOrigin = "anonymous";
    sticker.src = src;
    sticker.onload = () => {
        const mode = parseInt(document.getElementById('modeSelect').value);
        const size = 70;
        let positions = (mode === 1) ? [{x:40, y:40, w:720, h:820}] : [
            {x:40, y:40, w:340, h:450}, {x:420, y:40, w:340, h:450},
            {x:40, y:530, w:340, h:450}, {x:420, y:530, w:340, h:450}
        ];
        positions.forEach(pos => {
            const edgeX = pos.x + pos.w - size - 20;
            const edgeY = pos.y + 20;
            ctx.drawImage(sticker, edgeX, edgeY, size, size);
        });
    };
}

function resetCanvas() { if (baseImage) ctx.drawImage(baseImage, 0, 0); }
function saveToGallery() {
    const a = document.createElement('a');
    a.href = canvas.toDataURL();
    a.download = `projek-marshal-${Date.now()}.png`;
    a.click();
}