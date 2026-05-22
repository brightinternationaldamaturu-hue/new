import { renderBottomNav } from "../components/bottomNav.js";

import { auth, db } from "../firebase/config.js";

import { doc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import { listenToTransactions } from "../services/transaction.service.js";

import { showLoader, hideLoader } from "../ui/loader.js";

import { showTransactionDetails } from "../ui/transactionModal.js";


// =========================
// OPTIONAL PAGE EXPORT
// =========================
export function loadHome(app) {
  app.innerHTML = `
    <div class="home-header">

      <div class="home-user">

        <div class="home-avatar" id="homeAvatar">
          B
        </div>

        <div class="home-user-text">

          <h2 id="welcomeText">
            Welcome
          </h2>

          <p id="greetingText">
            Good Evening 👋
          </p>

        </div>

      </div>

    </div>
  `;
}


// =========================
// BOTTOM NAV
// =========================
document.getElementById("bottomNav").innerHTML =
  renderBottomNav("home");


// =========================
// SHOW LOADER
// =========================
showLoader("Loading...");


// =========================
// AUTH CHECK
// =========================
auth.onAuthStateChanged(async (user) => {

  if (!user) {
    hideLoader();
    window.location.href = "login.html";
    return;
  }

  try {

    // =========================
    // REALTIME USER DATA
    // =========================
    onSnapshot(doc(db, "users", user.uid), (snap) => {

      if (!snap.exists()) return;

      const data = snap.data();

      const firstName =
        (data.fullName || "User").split(" ")[0];

      // =========================
      // HEADER UI
      // =========================

      const welcomeEl = document.getElementById("welcomeText");
      if (welcomeEl) {
        welcomeEl.innerText = `Welcome ${firstName}`;
      }

      const avatarEl = document.getElementById("homeAvatar");
      if (avatarEl) {
        avatarEl.innerText = firstName.charAt(0).toUpperCase();
      }

      const hour = new Date().getHours();

      let greeting = "Good Evening 👋";
      if (hour < 12) greeting = "Good Morning ☀️";
      else if (hour < 18) greeting = "Good Afternoon 🌤️";

      const greetEl = document.getElementById("greetingText");
      if (greetEl) {
        greetEl.innerText = greeting;
      }

      // =========================
      // BALANCE ANIMATION
      // =========================
      animateBalance(
        "walletBalance",
        Number(data.wallet || 0)
      );

    });


    // =========================
    // TRANSACTIONS
    // =========================
    loadLatestTransaction(user.uid);

  } catch (error) {
    console.log(error);
  } finally {
    hideLoader();
  }

});


// =========================
// LATEST TRANSACTION
// =========================
function loadLatestTransaction(uid) {

  const list = document.getElementById("transactionList");
  if (!list) return;

  listenToTransactions(uid, (transactions) => {

    list.innerHTML = "";

    if (!transactions.length) {
      list.innerHTML = `
        <p style="text-align:center;opacity:.6;margin-top:20px;">
          No transactions yet
        </p>
      `;
      return;
    }

    const latest = transactions.slice(0, 1);

    latest.forEach((tx) => {

      const iconMap = {
        data: "🌐",
        airtime: "📱",
        electricity: "⚡",
        voucher: "🎟️",
        cashback: "💸",
        cashback_withdrawal: "💰"
      };

      const txKey = (tx.type || tx.category || "").toLowerCase();

      const icon = iconMap[txKey] || "💳";

      const card = document.createElement("div");
      card.className = "transaction-card";

      card.innerHTML = `
        <div class="tx-left">

          <div class="tx-icon">
            ${icon}
          </div>

          <div class="tx-info">

            <h3>
              ${tx.plan || tx.title || "Transaction"}
            </h3>

            <p class="tx-date">
              ${
                tx.createdAt?.toDate
                  ? tx.createdAt.toDate().toLocaleString()
                  : "Now"
              }
            </p>

          </div>

        </div>

        <div class="tx-right">

          <div class="tx-amount ${
            ["cashback", "credit", "cashback_withdrawal"].includes(tx.type)
              ? "credit"
              : "debit"
          }">

            ${
              ["cashback", "credit", "cashback_withdrawal"].includes(tx.type)
                ? "+"
                : "-"
            }

            ₦${Number(tx.amount || 0).toLocaleString("en-NG")}

          </div>

          <div class="tx-status status-${tx.status}">
            ${tx.status || "pending"}
          </div>

        </div>
      `;

      card.addEventListener("click", () => {
        showTransactionDetails(tx);
      });

      list.appendChild(card);
    });

  });
}


// =========================
// BALANCE ANIMATION
// =========================
function animateBalance(id, amount) {

  const el = document.getElementById(id);
  if (!el) return;

  let start = 0;
  const duration = 400;
  const increment = amount / (duration / 16);

  const counter = setInterval(() => {

    start += increment;

    if (start >= amount) {
      start = amount;
      clearInterval(counter);
    }

    el.innerText =
      "₦" +
      Math.floor(start).toLocaleString("en-NG");

  }, 16);

}






document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("fundWalletBtn");

  if (btn) {
    btn.addEventListener("click", () => {
      window.location.href = "wallet.html";
    });
  }
});