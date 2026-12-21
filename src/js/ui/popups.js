const popups = document.querySelectorAll(".popup");
popups.forEach((popup) => {
  popup.addEventListener('click', (e) => {
    const rect = popup.getBoundingClientRect();
    const inside =       
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom;
    if (!inside) popup.close();
  });
});