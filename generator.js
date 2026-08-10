const generatorDiv = document.querySelector(".generator");
const generateBtn = generatorDiv.querySelector(".generator-form button");
const qrInput = generatorDiv.querySelector(".generator-form input");
const qrImg = generatorDiv.querySelector(".generator-img img");
const downloadBtn = generatorDiv.querySelector(".generator-btn .btn-link");

let imgURL = "";

function showGeneratorError(message) {
    generateBtn.innerText = message;
    setTimeout(() => {
        generateBtn.innerText = "Generate QR Code";
    }, 2000);
}

generateBtn.addEventListener("click", () => {
    const qrValue = qrInput.value.trim();

    if (!qrValue) {
        qrInput.focus();
        return;
    }

    generateBtn.disabled = true;
    generateBtn.innerText = "Generating...";

    // Encode the user's text so URLs and special characters work correctly.
    imgURL =
        `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrValue)}`;

    qrImg.onload = () => {
        generatorDiv.classList.add("active");
        generateBtn.disabled = false;
        generateBtn.innerText = "Generate QR Code";
    };

    qrImg.onerror = () => {
        imgURL = "";
        generateBtn.disabled = false;
        showGeneratorError("Generation failed");
    };

    qrImg.src = imgURL;
});

downloadBtn.addEventListener("click", async () => {
    if (!imgURL) return;

    try {
        const response = await fetch(imgURL);
        if (!response.ok) throw new Error("Download failed");

        const blob = await response.blob();
        const tempURL = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = tempURL;
        a.download = "qr-code.png";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(tempURL);
    } catch (error) {
        // Some browsers block cross-origin downloads; opening the image is a safe fallback.
        window.open(imgURL, "_blank", "noopener");
    }
});

qrInput.addEventListener("input", () => {
    if (!qrInput.value.trim()) {
        generatorDiv.classList.remove("active");
        imgURL = "";
    }
});

qrInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        generateBtn.click();
    }
});
