const WHATSAPP = "393759856936";
const EMAIL = "ecurierestaurantmilano@gmail.com";

// Il sito non salva nulla: prepara il messaggio e lo apre in WhatsApp o nell'app email.
const modulo = document.getElementById("modulo");
const esito = document.getElementById("esito");

modulo.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const dati = Object.fromEntries(new FormData(modulo));
  const righe = [
    "Richiesta di prenotazione: Capodanno Gran Galà, 31 dicembre 2026",
    "",
    `Nome: ${dati.nome.trim()}`,
    `Persone: ${dati.persone}`,
    `Telefono: ${dati.telefono.trim()}`,
    `Email: ${dati.email.trim()}`,
  ];
  if (dati.note.trim()) righe.push(`Note: ${dati.note.trim()}`);
  righe.push("", "So che per confermare la prenotazione serve un bonifico di 50 €. Attendo disponibilità e IBAN.");

  if (evento.submitter?.value === "email") {
    const oggetto = encodeURIComponent(`Prenotazione Capodanno: ${dati.nome.trim()}, ${dati.persone} persone`);
    location.href = `mailto:${EMAIL}?subject=${oggetto}&body=${encodeURIComponent(righe.join("\r\n"))}`;
    esito.textContent = `Manca un passaggio: premi Invia nella tua app email. Se non si è aperta, scrivi a ${EMAIL}.`;
  } else {
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(righe.join("\n"))}`, "_blank", "noopener");
    esito.textContent = "Manca un passaggio: premi Invia nella chat WhatsApp. Se non si è aperta, chiama il 375 985 6936.";
  }
});

for (const tasto of modulo.querySelectorAll("[data-passo]")) {
  tasto.addEventListener("click", () => {
    const { persone } = modulo.elements;
    const valore = (Number(persone.value) || 0) + Number(tasto.dataset.passo);
    persone.value = Math.min(Math.max(valore, Number(persone.min)), Number(persone.max));
  });
}
