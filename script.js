const generatorTab = document.querySelector(".nav-gene");
const scannerTab = document.querySelector(".nav-scan");
const generator = document.querySelector(".generator");
const scanner = document.querySelector(".scanner");

generatorTab.addEventListener("click", () => {
    generatorTab.classList.add("active");
    scannerTab.classList.remove("active");

    scanner.hidden = true;
    generator.hidden = false;
});

scannerTab.addEventListener("click", () => {
    scannerTab.classList.add("active");
    generatorTab.classList.remove("active");

    generator.hidden = true;
    scanner.hidden = false;
});
