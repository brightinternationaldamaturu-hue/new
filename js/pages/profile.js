import {
  renderBottomNav
}
from "../components/bottomNav.js";


import {
  showLoader,
  hideLoader
}
from "../ui/loader.js";

import {
  logoutUser
}
from "../services/auth.service.js";

import { auth }
from "../firebase/config.js";

import {
  listenToUserData
}
from "../services/user.service.js";


export function loadProfile(app) {
  app.innerHTML = `
    <h1>Profile Page</h1>
  `;
}









// ===============================
// RENDER NAVIGATION
// ===============================

document.getElementById(
  "bottomNav"
).innerHTML =

renderBottomNav(
  "profile"
);




// ===============================
// SHOW LOADER IMMEDIATELY
// ===============================
showLoader(
  "Loading..."
);


// ===============================
// AUTH CHECK
// ===============================

auth.onAuthStateChanged(async (user) => {

  if (!user) {
    hideLoader();
    window.location.href = "login.html";
    return;
  }

  let unsub;

  try {

    unsub = listenToUserData(user.uid, (data) => {

      const firstName = (data.fullName || "User").split(" ")[0];

      document.getElementById("userName").innerText =
        `Welcome ${firstName}`;

      document.getElementById("userEmail").innerText =
        user.email;

      document.getElementById("avatarLetter").innerText =
        (data.fullName || "B").charAt(0).toUpperCase();




      hideLoader(); // ✅ ONLY HIDE AFTER FIRST SUCCESSFUL DATA LOAD
    });

  } catch (error) {

    console.log(error);
    hideLoader();

  }

});


// ===============================
// LOGOUT
// ===============================

document.getElementById(
  "logoutBtn"
)

.addEventListener(

  "click",

  async()=>{

    await logoutUser();

    window.location.href =
    "login.html";

  }

);