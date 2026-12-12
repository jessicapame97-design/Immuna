/* =====================================================================
   CRÉATION DE DOCUMENTS PDF (sans internet, sans bibliothèque)
   ---------------------------------------------------------------------
   Un PDF est un fichier texte avec une structure précise. Ce petit
   module écrit des PDF simples : titres, paragraphes, listes, sur
   plusieurs pages A4, avec la police Helvetica (incluse dans tous les
   lecteurs PDF). Les accents français sont gérés. Les émojis ne le
   sont pas : ils sont retirés.

   Utilisation :
     const doc = new DocumentPdf({ piedDePage: "Immuna" });
     doc.titre("Mon résumé");
     doc.paragraphe("Bonjour");
     doc.liste(["un", "deux"]);
     const fichier = doc.versBlob();
   ===================================================================== */

/* Largeur des lettres de Helvetica (en millièmes de la taille), de l'espace (32) au tilde (126) */
const LARGEURS = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];

/* Caractères spéciaux de l'encodage « WinAnsi » utilisé par Helvetica */
const SPECIAUX = { "€": 128, "‚": 130, "„": 132, "…": 133, "Œ": 140, "‘": 145, "’": 146, "“": 147, "”": 148, "•": 149, "–": 150, "—": 151, "œ": 156, "Ÿ": 159 };

/** Transforme un texte en codes WinAnsi (les caractères impossibles sont retirés) */
function encoder(texte) {
  const codes = [];
  for (const c of String(texte).normalize("NFC")) {
    const n = c.codePointAt(0);
    if (c === " " || c === " " || c === "\t") codes.push(32);
    else if (n >= 32 && n <= 126) codes.push(n);
    else if (n >= 160 && n <= 255) codes.push(n);
    else if (SPECIAUX[c]) codes.push(SPECIAUX[c]);
    else if (c === "‑") codes.push(45);
    // émojis et autres symboles : ignorés
  }
  return codes;
}

/** Largeur approximative d'un code (lettres accentuées ≈ lettre de base) */
function largeurCode(code) {
  if (code >= 32 && code <= 126) return LARGEURS[code - 32];
  if (code === 156 || code === 140) return 944;
  if (code >= 192 && code <= 255) return 556;
  return 556;
}

const A4 = { largeur: 595, hauteur: 842 };
const MARGE = 56;

export class DocumentPdf {
  constructor({ piedDePage = "" } = {}) {
    this.pages = [];
    this.piedDePage = piedDePage;
    this.nouvellePage();
  }

  nouvellePage() {
    this.contenu = [];
    this.pages.push(this.contenu);
    this.y = A4.hauteur - MARGE;
  }

  /** Mesure une ligne (en points) */
  largeur(codes, taille, gras) {
    return codes.reduce((s, c) => s + largeurCode(c), 0) * taille / 1000 * (gras ? 1.06 : 1);
  }

  /** Coupe un texte en lignes qui tiennent dans la largeur disponible */
  couper(texte, taille, gras, retrait) {
    const max = A4.largeur - 2 * MARGE - retrait;
    const lignes = [];
    String(texte).split("\n").forEach((paragraphe) => {
      let ligne = [];
      paragraphe.split(/\s+/).filter(Boolean).forEach((mot) => {
        const essai = ligne.length ? [...ligne, 32, ...encoder(mot)] : encoder(mot);
        if (this.largeur(essai, taille, gras) > max && ligne.length) { lignes.push(ligne); ligne = encoder(mot); }
        else ligne = essai;
      });
      lignes.push(ligne);
    });
    return lignes;
  }

  /** Écrit des lignes, en changeant de page si besoin */
  ecrire(texte, { taille = 11, gras = false, retrait = 0, couleur = "0 0 0", puce = "" } = {}) {
    const hauteurLigne = taille * 1.4;
    this.couper(texte, taille, gras, retrait).forEach((codes, i) => {
      if (this.y - hauteurLigne < MARGE + 20) this.nouvellePage();
      this.y -= hauteurLigne;
      const x = MARGE + retrait;
      const chaine = codes.map((c) => (c === 40 || c === 41 || c === 92 ? `\\${String.fromCharCode(c)}` : String.fromCharCode(c))).join("");
      if (puce && i === 0) this.contenu.push(`BT /F1 ${taille} Tf ${couleur} rg ${x - 12} ${this.y.toFixed(1)} Td (\x95) Tj ET`);
      this.contenu.push(`BT /${gras ? "F2" : "F1"} ${taille} Tf ${couleur} rg ${x} ${this.y.toFixed(1)} Td (${chaine}) Tj ET`);
    });
  }

  espace(points = 8) { this.y -= points; }

  titre(texte) { this.ecrire(texte, { taille: 20, gras: true, couleur: "0.31 0.18 0.48" }); this.espace(6); }

  sousTitre(texte) {
    if (this.y < MARGE + 90) this.nouvellePage(); // un titre ne reste pas seul en bas de page
    this.espace(10);
    this.ecrire(texte, { taille: 14, gras: true, couleur: "0.31 0.18 0.48" });
    this.contenu.push(`0.86 0.82 0.91 RG 1 w ${MARGE} ${(this.y - 4).toFixed(1)} m ${A4.largeur - MARGE} ${(this.y - 4).toFixed(1)} l S`);
    this.espace(8);
  }

  paragraphe(texte, options = {}) { this.ecrire(texte, options); this.espace(4); }

  liste(elements) { elements.forEach((e) => this.ecrire(e, { retrait: 16, puce: "•" })); this.espace(4); }

  /** Paires « libellé : valeur » */
  lignes(paires, separateur = " : ") { paires.forEach(([libelle, valeur]) => this.ecrire(`${libelle}${separateur}${valeur}`)); this.espace(4); }

  /** Assemble le fichier PDF */
  versBlob() {
    const objets = [];
    const ajouter = (texte) => { objets.push(texte); return objets.length; };
    const catalogue = ajouter(""); // rempli plus bas
    const arbre = ajouter("");
    const police = ajouter("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    const policeGras = ajouter("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    const idsPages = this.pages.map((contenu, i) => {
      const pied = encoder(`${this.piedDePage} — ${i + 1} / ${this.pages.length}`)
        .map((c) => (c === 40 || c === 41 || c === 92 ? `\\${String.fromCharCode(c)}` : String.fromCharCode(c))).join("");
      const flux = [...contenu, `BT /F1 8 Tf 0.4 0.4 0.4 rg ${MARGE} 30 Td (${pied}) Tj ET`].join("\n");
      const idFlux = ajouter(`<< /Length ${flux.length} >>\nstream\n${flux}\nendstream`);
      return ajouter(`<< /Type /Page /Parent ${arbre} 0 R /MediaBox [0 0 ${A4.largeur} ${A4.hauteur}] /Resources << /Font << /F1 ${police} 0 R /F2 ${policeGras} 0 R >> >> /Contents ${idFlux} 0 R >>`);
    });
    objets[catalogue - 1] = `<< /Type /Catalog /Pages ${arbre} 0 R >>`;
    objets[arbre - 1] = `<< /Type /Pages /Kids [${idsPages.map((id) => `${id} 0 R`).join(" ")}] /Count ${idsPages.length} >>`;

    // Chaque caractère vaut un octet (encodage WinAnsi) : la longueur du texte = la position en octets
    let sortie = "%PDF-1.4\n%\xe2\xe3\xcf\xd3\n";
    const positions = objets.map((objet, i) => {
      const position = sortie.length;
      sortie += `${i + 1} 0 obj\n${objet}\nendobj\n`;
      return position;
    });
    const debutTable = sortie.length;
    sortie += `xref\n0 ${objets.length + 1}\n0000000000 65535 f \n${positions.map((p) => `${String(p).padStart(10, "0")} 00000 n \n`).join("")}`;
    sortie += `trailer\n<< /Size ${objets.length + 1} /Root ${catalogue} 0 R >>\nstartxref\n${debutTable}\n%%EOF`;

    const octets = new Uint8Array(sortie.length);
    for (let i = 0; i < sortie.length; i += 1) octets[i] = sortie.charCodeAt(i) & 0xff;
    return new Blob([octets], { type: "application/pdf" });
  }
}
