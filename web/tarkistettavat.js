"use strict";
// Auta käännöksissä: Tarkista epäilyttävä (käyttäjä 2026-12-03). Sanat: [sana, sanaluokka, kieli, ehdotus]; nykyinen käännös luetaan
// sanakirjasta, ja sana katoaa listalta, kun ehdotus on jo siellä. Ehdotukset ovat tarkistamattomia. Kysymykset: muodot ja ilmaukset.
window.TARKISTETTAVAT = {
  words: [
    ["hui", "Adv", "eng", "very"], ["berret", "V", "eng", "should, ought to"], ["gaskkas", "Po", "eng", "between"], ["govvet", "V", "eng", "to photograph"],
    ["soaitit", "V", "eng", "may, perhaps"], ["artihkal", "N", "eng", "article"], ["maŋit", "A", "eng", "rear, later"], ["oanehaš", "A", "eng", "short"],
    ["ná", "Adv", "eng", "like this, so"], ["liikká", "Adv", "eng", "still, anyway"], ["gaskka", "Po", "eng", "between"], ["lávet", "V", "eng", "to usually do"],
    ["guovvamánnu", "N", "eng", "February"], ["ollet", "V", "eng", "to have time to, to reach"], ["gaska", "N", "eng", "gap, interval, distance"],
    ["amas", "A", "eng", "strange, unknown"], ["earri", "N", "eng", "quota, amount"], ["duovdda", "N", "eng", "area"], ["olgeš", "A", "eng", "right"],
    ["maŋŋonit", "V", "eng", "to be late"], ["laktásit", "V", "eng", "to join, to be connected"], ["rumbu", "N", "eng", "drum"], ["skuolfi", "N", "eng", "owl"],
    ["girji", "N", "eng", "book"], ["lássa", "N", "eng", "glass"], ["ruonas", "N", "eng", "vegetable"], ["kálla", "N", "eng", "cabbage"],
    ["lihkkat", "V", "fin", "nousta ylös, liikkua"], ["čearru", "N", "fin", "paljakka"], ["gákti", "N", "fin", "saamenpuku, gákti"],
  ],
  questions: [
    { w: "viiddis", opts: ["viiddes", "viiddis"], both: true, fi: ["Kumpi on oikea muoto substantiivin edellä?", "Taulukossa on viiddes. Teksteissä yleisempi on viiddis."], nb: ["Hvilken form er riktig foran et substantiv?", "Tabellen har viiddes. I tekster er viiddis vanligere."], en: ["Which form is right before a noun?", "The table has viiddes. In texts, viiddis is more common."] },
    { w: "girjái", opts: ["girjáid"], both: false, fi: ["Onko monikon akkusatiivi girjáid?", "Oikoluku hylkää muodon. Kirjoita oikea, jos se on muu."], nb: ["Er akkusativ flertall girjáid?", "Stavekontrollen avviser formen. Skriv den riktige hvis den er en annen."], en: ["Is the accusative plural girjáid?", "The spell checker rejects it. Type the right form if it is another one."] },
    { w: "gudni / gutni", opts: ["gudni", "gutni"], both: true, fi: ["Kumpi kirjoitusasu on oikea?", "Sana tarkoittaa kunniaa."], nb: ["Hvilken skrivemåte er riktig?", "Ordet betyr ære."], en: ["Which spelling is right?", "The word means honour."] },
    { w: "dearvvašvuohta", opts: ["dearvvašvuohta", "dearvvasvuohta"], both: true, fi: ["Kumpi kirjoitusasu on oikea?", "Sana tarkoittaa terveyttä."], nb: ["Hvilken skrivemåte er riktig?", "Ordet betyr helse."], en: ["Which spelling is right?", "The word means health."] },
    { w: "dassá go", opts: ["kunnes"], both: false, fi: ["Mitä tämä on suomeksi?", "Ehdotus kunnes jäi vahvistamatta."], nb: ["Hva er dette på finsk?", "Forslaget kunnes er ikke bekreftet."], en: ["What is this in Finnish?", "The suggestion kunnes is unconfirmed."] },
  ],
};
