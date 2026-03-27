// ===== HA! — Client-Side Logic =====

const nameInput = document.getElementById("nameInput");
const resultSection = document.getElementById("resultSection");
const jokeCard = document.getElementById("jokeCard");
const nameDisplay = document.getElementById("nameDisplay");
const categoryBadge = document.getElementById("categoryBadge");
const jokeBody = document.getElementById("jokeBody");
const loadingOverlay = document.getElementById("loadingOverlay");
const errorToast = document.getElementById("errorToast");

// Allow Enter key to trigger joke fetch
nameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") fetchJoke();
});

async function fetchJoke() {
  const name = nameInput.value.trim();

  if (!name) {
    showError("Please enter your name first!");
    nameInput.focus();
    return;
  }

  showLoading(true);
  hideResult();

  try {
    const res = await fetch(`/api/joke?name=${encodeURIComponent(name)}`);
    const data = await res.json();

    if (!res.ok || data.error) {
      throw new Error(data.error || "Something went wrong.");
    }

    renderJoke(data);
  } catch (err) {
    showError(err.message || "Couldn't fetch a joke. Try again!");
  } finally {
    showLoading(false);
  }
}

function renderJoke(data) {
  // Set name and category
  nameDisplay.textContent = data.name;
  categoryBadge.textContent = data.category;

  // Build joke HTML
  jokeBody.innerHTML = "";

  if (data.type === "single") {
    const p = document.createElement("p");
    p.className = "single-joke";
    p.textContent = data.joke;
    jokeBody.appendChild(p);
  } else {
    // Setup
    const setup = document.createElement("p");
    setup.className = "setup";
    setup.textContent = data.joke.setup;
    jokeBody.appendChild(setup);

    // Delivery
    const deliveryWrapper = document.createElement("div");
    deliveryWrapper.className = "delivery-wrapper";

    const deliveryLabel = document.createElement("p");
    deliveryLabel.className = "delivery-label";
    deliveryLabel.textContent = "Punchline";

    const delivery = document.createElement("p");
    delivery.className = "delivery";
    delivery.textContent = data.joke.delivery;

    deliveryWrapper.appendChild(deliveryLabel);
    deliveryWrapper.appendChild(delivery);
    jokeBody.appendChild(deliveryWrapper);
  }

  // Show result
  resultSection.classList.add("visible");

  // Smooth scroll to result
  setTimeout(() => {
    resultSection.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 100);
}

function hideResult() {
  resultSection.classList.remove("visible");
}

function showLoading(state) {
  if (state) {
    loadingOverlay.classList.add("active");
  } else {
    loadingOverlay.classList.remove("active");
  }
}

let errorTimer;
function showError(msg) {
  errorToast.textContent = msg;
  errorToast.classList.add("show");
  clearTimeout(errorTimer);
  errorTimer = setTimeout(() => {
    errorToast.classList.remove("show");
  }, 3500);
}
