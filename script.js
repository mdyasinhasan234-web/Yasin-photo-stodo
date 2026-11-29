const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const upload = document.getElementById("upload");
const emptyMessage = document.getElementById("emptyMessage");
const imageInfo = document.getElementById("imageInfo");

const brightness = document.getElementById("brightness");
const contrast = document.getElementById("contrast");
const saturation = document.getElementById("saturation");
const blur = document.getElementById("blur");

const brightnessValue = document.getElementById("brightnessValue");
const contrastValue = document.getElementById("contrastValue");
const saturationValue = document.getElementById("saturationValue");
const blurValue = document.getElementById("blurValue");

const textInput = document.getElementById("textInput");
const textColor = document.getElementById("textColor");

const rotateLeft = document.getElementById("rotateLeft");
const rotateRight = document.getElementById("rotateRight");
const flipHorizontal = document.getElementById("flipHorizontal");
const flipVertical = document.getElementById("flipVertical");

const addText = document.getElementById("addText");
const resetBtn = document.getElementById("resetBtn");
const downloadBtn = document.getElementById("downloadBtn");

let originalImage = null;
let rotation = 0;
let flipX = 1;
let flipY = 1;
let addedText = [];

// ছবি আপলোড
upload.addEventListener("change", function(event) {
  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("দয়া করে একটি ছবি নির্বাচন করুন।");
    return;
  }

  const reader = new FileReader();

  reader.onload = function(e) {
    const img = new Image();

    img.onload = function() {
      originalImage = img;

      rotation = 0;
      flipX = 1;
      flipY = 1;
      addedText = [];

      resetValues();

      emptyMessage.style.display = "none";
      canvas.style.display = "block";

      imageInfo.textContent =
        `ছবির আকার: ${img.width} × ${img.height}`;

      drawImage();
    };

    img.src = e.target.result;
  };

  reader.readAsDataURL(file);
});

// সব সেটিংস আগের অবস্থায় নেওয়া
function resetValues() {
  brightness.value = 100;
  contrast.value = 100;
  saturation.value = 100;
  blur.value = 0;

  updateLabels();
}

// স্লাইডারের মান দেখানো
function updateLabels() {
  brightnessValue.textContent = brightness.value + "%";
  contrastValue.textContent = contrast.value + "%";
  saturationValue.textContent = saturation.value + "%";
  blurValue.textContent = blur.value + "px";
}

// ছবি আঁকা ও সম্পাদনা
function drawImage() {
  if (!originalImage) return;

  const sideways = Math.abs(rotation % 180) === 90;

  if (sideways) {
    canvas.width = originalImage.height;
    canvas.height = originalImage.width;
  } else {
    canvas.width = originalImage.width;
    canvas.height = originalImage.height;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rotation * Math.PI / 180);
  ctx.scale(flipX, flipY);

  ctx.filter = `
    brightness(${brightness.value}%)
    contrast(${contrast.value}%)
    saturate(${saturation.value}%)
    blur(${blur.value}px)
  `;

  ctx.drawImage(
    originalImage,
    -originalImage.width / 2,
    -originalImage.height / 2
  );

  ctx.restore();

  // ছবির ওপর লেখা
  ctx.save();
  ctx.filter = "none";

  addedText.forEach(function(item) {
    const fontSize = Math.max(24, canvas.width * 0.045);

    ctx.font = `bold ${fontSize}px Arial`;
    ctx.fillStyle = item.color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.shadowColor = "black";
    ctx.shadowBlur = 4;

    ctx.fillText(
      item.text,
      canvas.width / 2,
      canvas.height / 2
    );
  });

  ctx.restore();
}

// স্লাইডার পরিবর্তন
[brightness, contrast, saturation, blur].forEach(function(slider) {
  slider.addEventListener("input", function() {
    updateLabels();
    drawImage();
  });
});

// ডানে ঘোরানো
rotateRight.addEventListener("click", function() {
  if (!originalImage) return;

  rotation = (rotation + 90) % 360;
  drawImage();
});

// বামে ঘোরানো
rotateLeft.addEventListener("click", function() {
  if (!originalImage) return;

  rotation = (rotation - 90 + 360) % 360;
  drawImage();
});

// আড়াআড়ি উল্টানো
flipHorizontal.addEventListener("click", function() {
  if (!originalImage) return;

  flipX *= -1;
  drawImage();
});

// লম্বালম্বি উল্টানো
flipVertical.addEventListener("click", function() {
  if (!originalImage) return;

  flipY *= -1;
  drawImage();
});

// ছবিতে লেখা যোগ করা
addText.addEventListener("click", function() {
  if (!originalImage) {
    alert("প্রথমে একটি ছবি আপলোড করুন।");
    return;
  }

  const text = textInput.value.trim();

  if (!text) {
    alert("আগে কিছু লেখা লিখুন।");
    return;
  }

  addedText.push({
    text: text,
    color: textColor.value
  });

  textInput.value = "";
  drawImage();
});

// সব পরিবর্তন বাতিল
resetBtn.addEventListener("click", function() {
  if (!originalImage) return;

  rotation = 0;
  flipX = 1;
  flipY = 1;
  addedText = [];

  resetValues();
  drawImage();
});

// সম্পাদিত ছবি ডাউনলোড
downloadBtn.addEventListener("click", function() {
  if (!originalImage) {
    alert("প্রথমে একটি ছবি আপলোড করুন।");
    return;
  }

  const link = document.createElement("a");

  link.download = "Yasin-Photo-Studio.png";
  link.href = canvas.toDataURL("image/png");

  link.click();
});