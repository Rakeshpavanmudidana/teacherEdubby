import { set } from "firebase/database";
import { checkUser, getCollegeNames } from "./script.js";

let collegenameInput = document.getElementById("Collegename");
let usernameInput = document.getElementById("username");
let passwordInput = document.getElementById("password");
let loginbutton = document.getElementById("confirmBranchButton");
const CollegeSelect = document.getElementById("CollegeSelect");
let allColleges = [];

if(document.cookie.includes("username=")) {
    window.location.href = "SubjectSelection.html";
}
else{
    fetchColleges();
    setupCustomSelect(CollegeSelect);
}


function setCookie(name, value, days) {
    let expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + days);
    
    document.cookie = `${name}=${value}; expires=${expirationDate.toUTCString()}; path=/`;
}

loginbutton.addEventListener("click", async () => {
    
    let collegename = collegenameInput.value;
    let username = usernameInput.value;
    let password = passwordInput.value;
    if (collegename === "" || username === "" || password === "") {
        alert("Please fill in all the fields.");
        return;
    }
    document.getElementById("loadingPopup").style.display = "block";
    try {
        let isValid = await checkUser(collegename, username, password); // Await the async function
        document.getElementById("loadingPopup").style.display = "none";

        if (isValid) {
            setCookie("collegename", collegename, 30);
            setCookie("username", username, 30);
            window.location.href = "SubjectSelection.html";
        } else {
            alert("Invalid username or password... Try using different college name");
        }
    } catch (error) {
        console.error("Error during login:", error);
        alert("Something went wrong. Please try again.");
    }
});



async function fetchColleges() {
    try {
        allColleges = await getCollegeNames();
        console.log(allColleges);
        
        updateCustomSelect(CollegeSelect, allColleges, "Select a College");
        document.getElementById("mainDiv").style.display = "block";
        document.getElementById("loadingPopup").style.display = "none";
    } catch (error) {
        console.error("Error fetching branches:", error);
    }
}


function updateCustomSelect(selectElement, items, placeholder) {
    const selectItems = selectElement.querySelector(".select-items");
    const selectInput = selectElement.querySelector(".select-input");

    selectItems.innerHTML = "";
    selectInput.placeholder = placeholder;
    selectInput.value = "";

    items.forEach(item => {
        const div = document.createElement("div");
        div.textContent = item;
        div.addEventListener("click", function () {
            selectInput.value = item;
            selectItems.classList.remove("show");
            selectInput.classList.remove("active");
        });
        selectItems.appendChild(div);
    });

    selectInput.addEventListener("input", function (e) {
        const filter = e.target.value.toLowerCase();
        const filteredItems = items.filter(item =>
            item.toLowerCase().includes(filter)
        );
        updateCustomSelectItems(selectItems, filteredItems, selectElement);
    });
}


function updateCustomSelectItems(selectItems, items, selectElement) {
    selectItems.innerHTML = "";
    items.forEach(item => {
        const div = document.createElement("div");
        div.textContent = item;
        div.addEventListener("click", function() {
            const selectInput = selectElement.querySelector(".select-input");
            selectInput.value = item;
            selectItems.classList.remove("show");
            selectInput.classList.remove("active");
        });
        selectItems.appendChild(div);
    });
}


function setupCustomSelect(selectElement) {
    const selectSelected = selectElement.querySelector(".select-selected");
    const selectItems = selectElement.querySelector(".select-items");
    const selectInput = selectElement.querySelector(".select-input");

    selectSelected.addEventListener("click", function(e) {
        e.stopPropagation();
        // Close all other dropdowns
        document.querySelectorAll(".select-items").forEach(item => {
            if (item !== selectItems) {
                item.classList.remove("show");
            }
        });
        document.querySelectorAll(".select-selected").forEach(item => {
            if (item !== selectSelected) {
                item.classList.remove("active");
            }
        });
        selectItems.classList.toggle("show");
        selectSelected.classList.toggle("active");
        selectInput.focus();
    });

    document.addEventListener("click", function(e) {
        if (!selectElement.contains(e.target)) {
            selectItems.classList.remove("show");
            selectSelected.classList.remove("active");
        }
    });
}
