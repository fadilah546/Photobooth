var video = document.getElementById("Video");
var captureBtn = document.getElementById("Capture-btn");
var downloadBtn = document.getElementById("Download-btn");
var timerInput = document.getElementById("Timer");
var photosContainer = document.getElementById("Photos");

navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
  video.srcObject = stream;
  video.style.transform = "scaleX(1)"; 
});

captureBtn.addEventListener("click", async () => {
  var timer = parseInt(timerInput.value) || 3;
  captureBtn.disabled = true;
  downloadBtn.style.display = "none"; 
  var strip = document.createElement("div");
  strip.classList.add("photo-strip");

  var caption = document.createElement("div");
  caption.classList.add("photo-strip-caption");
  caption.innerHTML = `
    <p class="photo-strip-text">
      <span class="first-letter">B</span><span class="rest">ubbleshoot</span>
    </p>
  `;
  caption.style.opacity = "0";

  photosContainer.appendChild(strip);

  await countdown(timer);
  flashScreen();
  for (let i = 0; i < 4; i++) {
    capturePhoto(strip);
    if (i < 3) 
      await delay(2);
      flashScreen();
  }

  strip.appendChild(caption);
  caption.style.opacity = "1";

  captureBtn.disabled = false;
  downloadBtn.style.display = "inline-block"; 

  
  downloadBtn.onclick = () => downloadStrip(strip);
});

function countdown(seconds) {
  return new Promise((resolve) => {
    let count = seconds;
    captureBtn.textContent = `Starting in ${count}`;
    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        captureBtn.textContent = `Starting in ${count}`;
      } else {
        clearInterval(interval);
        captureBtn.textContent = "Capturing...";
        resolve();
      }
    }, 1000);
  });
}
function delay(seconds) {
  return new Promise((resolve) => {
    let count = seconds;
    captureBtn.textContent = `Capturing.. ${count}`;
    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        captureBtn.textContent = `Capturing.. ${count}`;
      } else {
        clearInterval(interval);
        captureBtn.textContent = "Capture";
        resolve();
      }
    }, 1000);
  });
}
function flashScreen() {
  const flash = document.getElementById("Flash");
  flash.style.opacity = "1";      
  setTimeout(() => {
    flash.style.opacity = "0";    
  }, 200);
}

// function delay(ms) {
//   return new Promise((resolve) => setTimeout(resolve, ms));
// }

function capturePhoto(strip) {
  var canvas = document.createElement("canvas");
  var context = canvas.getContext("2d");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  // Biar gak mirror
  context.translate(canvas.width, 0);
  context.scale(-1, 1);
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  var dataURL = canvas.toDataURL("image/png");
  var img = document.createElement("img");
  img.src = dataURL;
  strip.appendChild(img);
}

function downloadStrip(strip) {
  const images = strip.querySelectorAll("img");
  const caption = strip.querySelector(".photo-strip-caption");

  if (images.length === 0) return alert("Belum ada foto untuk diunduh!");

  const photoWidth = 105;
  const photoHeight = 80;
  const gap = 10;
  const padding = 10;
  const stripWidth = 120;
  const captionHeight = 60;

  const totalHeight =
    padding * 2 + images.length * (photoHeight + gap) - gap + captionHeight;

  const canvas = document.createElement("canvas");
  canvas.width = stripWidth;
  canvas.height = totalHeight;
  const ctx = canvas.getContext("2d");


  ctx.fillStyle = "#134868";
  ctx.fillRect(0, 0, stripWidth, totalHeight);

  const drawRoundedImage = (img, x, y, width, height, radius = 5) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, x, y, width, height);
    ctx.restore();
  };
  const xOffset = (canvas.width - photoWidth) / 2;

  let y = padding;
  images.forEach((img) => {
    drawRoundedImage(img, xOffset, y, photoWidth, photoHeight, 5);
    y += photoHeight + gap;
  });

  ctx.textAlign = "center";
  ctx.font = "30px 'Luxurious Script', cursive";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("B", stripWidth / 2 - 22, totalHeight - 20);

  ctx.font = "10px 'Luxurious Roman', serif";
  ctx.fillText("ubbleshoot", stripWidth / 2 + 10, totalHeight - 20);

  ctx.shadowColor = "rgba(0,0,0,0.2)";
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 3;

  const link = document.createElement("a");
  link.download = "photo-strip.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

