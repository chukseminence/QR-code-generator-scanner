const scannerDiv = document.querySelector(".scanner");
const camera = scannerDiv.querySelector(".camera-button");
const stopCam = scannerDiv.querySelector(".stop-button");

const form = scannerDiv.querySelector(".scanner-form");
const fileInput = form.querySelector("input");
const p = form.querySelector("p");
const img = form.querySelector("img");
const video = form.querySelector("video");
const content = form.querySelector(".content");

const textarea = scannerDiv.querySelector(".scanner-details textarea");
const copyBtn = scannerDiv.querySelector(".scanner-details .copy");
const closeBtn = scannerDiv.querySelector(".scanner-details .close");
const openBtn = scannerDiv.querySelector(".scanner-details .open");

let mediaStream = null;
let animationFrame = null;
let cameraCanvas = document.createElement("canvas");
let cameraContext = cameraCanvas.getContext("2d", { willReadFrequently: true });

function isValidUrl(text) {
    try {
        const url = new URL(text);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch (error) {
        return false;
    }
}

function setResult(text) {
    if (!text) {
        p.innerText = "Couldn't scan QR code";
        return;
    }

    textarea.value = text;
    scannerDiv.classList.add("active");
    form.classList.remove("active-video");
    form.classList.add("active-img");
    p.innerText = "QR code scanned successfully";
    openBtn.hidden = !isValidUrl(text);
    stopCamera(false);
}

function resetScannerView() {
    scannerDiv.classList.remove("active");
    form.classList.remove("active-img", "active-video");
    img.src = "/My_QR_Code_2-1024.jpeg";
    textarea.value = "";
    openBtn.hidden = true;
    p.innerText = "Upload QR Code to Scan";
}

function scanImageFile(file) {
    if (!file || !file.type.startsWith("image/")) return;

    p.innerText = "Scanning QR Code...";

    const reader = new FileReader();

    reader.onload = event => {
        const image = new Image();

        image.onload = () => {
            const maxSize = 1600;
            const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
            const width = Math.max(1, Math.round(image.width * scale));
            const height = Math.max(1, Math.round(image.height * scale));

            cameraCanvas.width = width;
            cameraCanvas.height = height;
            cameraContext.drawImage(image, 0, 0, width, height);

            const imageData = cameraContext.getImageData(0, 0, width, height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);

            if (code && code.data) {
                img.src = URL.createObjectURL(file);
                setResult(code.data);
            } else {
                p.innerText = "Couldn't scan QR code. Try a clearer image.";
            }
        };

        image.onerror = () => {
            p.innerText = "Couldn't read that image.";
        };

        image.src = event.target.result;
    };

    reader.readAsDataURL(file);
}

form.addEventListener("click", event => {
    // Don't open the file picker when the camera is running.
    if (!mediaStream && !event.target.closest("video")) {
        fileInput.click();
    }
});

fileInput.addEventListener("change", event => {
    const file = event.target.files[0];
    scanImageFile(file);
    event.target.value = "";
});

async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        p.innerText = "Camera access is not supported by this browser.";
        return;
    }

    stopCamera(false);
    p.innerText = "Requesting camera permission...";

    try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: "environment" },
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        });

        video.srcObject = mediaStream;
        await video.play();

        form.classList.remove("active-img");
        form.classList.add("active-video");
        camera.hidden = true;
        stopCam.hidden = false;
        p.innerText = "Point the camera at a QR code";

        scanCameraFrame();
    } catch (error) {
        console.error("Camera error:", error);

        if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
            p.innerText = "Camera permission was denied. Allow camera access and try again.";
        } else if (error.name === "NotFoundError") {
            p.innerText = "No camera was found on this device.";
        } else {
            p.innerText = "Unable to start the camera. Use HTTPS or localhost.";
        }

        stopCamera(false);
    }
}

function scanCameraFrame() {
    if (!mediaStream || video.readyState < HTMLMediaElement.HAVE_ENOUGH_DATA) {
        if (mediaStream) animationFrame = requestAnimationFrame(scanCameraFrame);
        return;
    }

    const width = video.videoWidth;
    const height = video.videoHeight;

    if (!width || !height) {
        animationFrame = requestAnimationFrame(scanCameraFrame);
        return;
    }

    cameraCanvas.width = width;
    cameraCanvas.height = height;
    cameraContext.drawImage(video, 0, 0, width, height);

    const imageData = cameraContext.getImageData(0, 0, width, height);
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "attemptBoth"
    });

    if (code && code.data) {
        setResult(code.data);
        return;
    }

    animationFrame = requestAnimationFrame(scanCameraFrame);
}

function stopCamera(resetUI = true) {
    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
    }

    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
    }

    video.pause();
    video.srcObject = null;
    camera.hidden = false;
    stopCam.hidden = true;
    form.classList.remove("active-video");

    if (resetUI) {
        p.innerText = "Upload QR Code to Scan";
    }
}

camera.addEventListener("click", startCamera);
stopCam.addEventListener("click", () => stopCamera(true));

copyBtn.addEventListener("click", async () => {
    const text = textarea.value.trim();
    if (!text) return;

    try {
        await navigator.clipboard.writeText(text);
        copyBtn.innerText = "Copied!";
        setTimeout(() => {
            copyBtn.innerText = "Copy";
        }, 1200);
    } catch (error) {
        textarea.select();
        document.execCommand("copy");
    }
});

openBtn.addEventListener("click", () => {
    const url = textarea.value.trim();
    if (!url || !isValidUrl(url)) return;

    const confirmed = window.confirm(`Open this link in a new tab?\n\n${url}`);
    if (confirmed) {
        window.open(url, "_blank", "noopener");
    }
});

closeBtn.addEventListener("click", () => {
    stopCamera(true);
    resetScannerView();
});

window.addEventListener("beforeunload", () => stopCamera(false));
