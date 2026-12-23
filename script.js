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

// Fuochi d'artificio: si aprono una volta e restano fermi, come in una foto a lunga esposizione.
const tela = document.querySelector(".fuochi");
const ctx = tela.getContext("2d");
const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const casuale = (min, max) => min + Math.random() * (max - min);

const crea = (x, y, raggio, ritardo) => ({
  x, y, raggio, ritardo,
  scie: Array.from({ length: 80 }, () => ({
    angolo: casuale(0, Math.PI * 2),
    lunghezza: casuale(0.35, 1),
    luce: casuale(0.25, 0.9),
  })),
});
// x e y sono frazioni della tela, il raggio è una frazione del lato di riferimento
const largo = [crea(0.93, 0.13, 0.27, 0), crea(0.72, 0.05, 0.16, 350), crea(1, 0.82, 0.17, 650)];
const stretto = [crea(0.04, 0.05, 0.34, 0), crea(0.97, 0.1, 0.28, 350)];
const DURATA = 1500;

function disegna(tempo) {
  const { clientWidth: w, clientHeight: h } = tela;
  const dpr = Math.min(devicePixelRatio, 2);
  if (tela.width !== Math.round(w * dpr) || tela.height !== Math.round(h * dpr)) {
    tela.width = Math.round(w * dpr);
    tela.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  const mobile = w <= 1000;
  for (const f of mobile ? stretto : largo) {
    const p = Math.min(Math.max((tempo - f.ritardo) / DURATA, 0), 1);
    if (!p) continue;
    const apertura = 1 - (1 - p) ** 3;
    const lato = mobile ? w : h;
    const cx = f.x * w, cy = f.y * (mobile ? w * 1.6 : h);
    for (const s of f.scie) {
      const r = f.raggio * lato * s.lunghezza * apertura;
      const caduta = r * r * 0.0009;
      const punto = (k) => [cx + Math.cos(s.angolo) * r * k, cy + Math.sin(s.angolo) * r * k + caduta * k * k];
      const [x1, y1] = punto(0.18), [x2, y2] = punto(0.6), [x3, y3] = punto(1);
      const g = ctx.createLinearGradient(x1, y1, x3, y3);
      g.addColorStop(0, "rgba(190,110,30,0)");
      g.addColorStop(1, `rgba(250,195,95,${s.luce * 0.75})`);
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(x2, y2, x3, y3);
      ctx.stroke();
      ctx.fillStyle = `rgba(255,232,170,${s.luce})`;
      ctx.beginPath();
      ctx.arc(x3, y3, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

const FINE = DURATA + 650;
let inizio;
function anima(ora) {
  inizio ??= ora;
  disegna(ora - inizio);
  if (ora - inizio < FINE) requestAnimationFrame(anima);
}
if (fermo) disegna(FINE);
else requestAnimationFrame(anima);
addEventListener("resize", () => disegna(FINE));
