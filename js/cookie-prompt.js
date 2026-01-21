const consentBox = document.querySelector('.cookie-prompt')
const acceptBtn = document.querySelector('.cookie-buttons .primary')
const denyBtn = document.querySelector('.cookie-buttons .secondary')

acceptBtn.addEventListener("click", (e) => {
    localStorage.setItem("consent",1)
    consentBox.style.animationName = "cookie-prompt-down";
})

denyBtn.addEventListener("click", (e) => {
    localStorage.setItem("consent",0)
    consentBox.style.animationName = "cookie-prompt-down";
})

const consentVal = localStorage.getItem("consent")

if (consentVal === null || consentVal === "") {
    console.log("the");
    consentBox.style.display = "flex";
    consentBox.style.animationName = "cookie-prompt-up";
}