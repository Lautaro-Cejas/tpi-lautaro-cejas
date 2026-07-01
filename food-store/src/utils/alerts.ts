let redirectOnClose = false;

export function initGlobalAlerts() {
  window.showAlert = (
    title: string,
    message: string,
    isError: boolean,
    redirect: boolean = false
  ) => {
    redirectOnClose = redirect;
    
    let modal = document.getElementById("customAlertModal");
    
    if (!modal) {
      const modalHtml = `
        <div id="customAlertModal" class="hidden fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center backdrop-blur-sm">
          <div class="bg-white rounded-lg shadow-xl w-full max-w-sm p-6 text-center transform transition-all scale-100">
            <div id="alertIconBg" class="mx-auto flex items-center justify-center h-12 w-12 rounded-full mb-4">
              <span id="alertIconText" class="font-bold text-2xl"></span>
            </div>
            <h3 id="alertTitle" class="text-xl font-bold text-gray-900 mb-2"></h3>
            <p id="alertMessage" class="text-sm text-gray-600 mb-6"></p>
            <button id="alertButton" onclick="window.closeAlert()" class="w-full cursor-pointer py-2 rounded-md font-bold text-white transition">
              Entendido
            </button>
          </div>
        </div>
      `;

      document.body.insertAdjacentHTML('beforeend', modalHtml);
      modal = document.getElementById("customAlertModal");
    }

    const iconBg = document.getElementById("alertIconBg");
    const iconText = document.getElementById("alertIconText");
    const titleEl = document.getElementById("alertTitle");
    const msgEl = document.getElementById("alertMessage");
    const btn = document.getElementById("alertButton");

    if (!modal || !iconBg || !iconText || !titleEl || !msgEl || !btn) return;

    titleEl.textContent = title;
    msgEl.textContent = message;

    if (isError) {
      iconBg.className = "mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4";
      iconText.className = "text-red-600 text-2xl font-bold";
      iconText.textContent = "X";
      btn.className = "w-full inline-flex justify-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-red-700 cursor-pointer";
    } else {
      iconBg.className = "mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4";
      iconText.className = "text-green-600 text-2xl font-bold";
      iconText.textContent = "✓";
      btn.className = "w-full inline-flex justify-center rounded-md border border-transparent bg-green-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-green-700 cursor-pointer";
    }

    modal.classList.remove("hidden");
  };

  window.closeAlert = () => {
    const modal = document.getElementById("customAlertModal");
    if (modal) {
        modal.classList.add("hidden");
    }

    if (redirectOnClose) {
      window.history.pushState({}, "", "/client/orders");
      window.dispatchEvent(new Event("popstate"));
    }
  };

  window.showConfirm = (title: string, message: string): Promise<boolean> => {
    return new Promise((resolve) => {

      const modalContainer = document.createElement("div");
      modalContainer.className = "fixed inset-0 bg-black/50 z-[100] flex items-center justify-center animate-fade-in";
      
      modalContainer.innerHTML = `
        <div class="bg-white rounded-lg shadow-xl w-full max-w-sm p-6 transform transition-all scale-100">
          <div class="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
            <span class="icon-[heroicons--exclamation-triangle] w-6 h-6 text-red-600">⚠</span>
          </div>
          <h3 class="text-lg font-bold text-center text-gray-900 mb-2">${title}</h3>
          <p class="text-sm text-center text-gray-500 mb-6">${message}</p>
          
          <div class="flex justify-center gap-3">
            <button id="cancel-button" class="px-4 py-2 w-full text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition cursor-pointer">
              Cancelar
            </button>
            <button id="confirm-button" class="px-4 py-2 w-full text-white bg-red-600 hover:bg-red-700 rounded-md font-medium transition cursor-pointer">
              Confirmar
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(modalContainer);

      const cancelButton = modalContainer.querySelector("#cancel-button")!;
      const confirmButton = modalContainer.querySelector("#confirm-button")!;

      const limpiarYCerrar = () => {
        document.body.removeChild(modalContainer);
      };

      cancelButton.addEventListener("click", () => {
        limpiarYCerrar();
        resolve(false);
      });

      confirmButton.addEventListener("click", () => {
        limpiarYCerrar();
        resolve(true);
      });
    });
  };
}