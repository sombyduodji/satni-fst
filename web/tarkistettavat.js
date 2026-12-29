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
    ["gákti", "N", "fin", "saamenpuku, gákti"],
  ],
  questions: [
    { w: "viiddis", opts: ["viiddes", "viiddis"], both: true, fi: ["Kumpi on oikea muoto substantiivin edellä?", "Taulukossa on viiddes. Teksteissä yleisempi on viiddis."], nb: ["Hvilken form er riktig foran et substantiv?", "Tabellen har viiddes. I tekster er viiddis vanligere."], en: ["Which form is right before a noun?", "The table has viiddes. In texts, viiddis is more common."] },
    { w: "girjái", opts: ["girjáid"], both: false, fi: ["Onko monikon akkusatiivi girjáid?", "Oikoluku hylkää muodon. Kirjoita oikea, jos se on muu."], nb: ["Er akkusativ flertall girjáid?", "Stavekontrollen avviser formen. Skriv den riktige hvis den er en annen."], en: ["Is the accusative plural girjáid?", "The spell checker rejects it. Type the right form if it is another one."] },
    // 16.12.: norjannos puuttuu Sanastojen Poroihmiset-listalta (piilossa norjaksi, kunnes löytyy)
    { w: "badjealmmái", opts: ["reindriftssame"], both: false, fi: ["Mikä on badjealmmái norjaksi?", "Suomeksi poromies. Sanakirjassa on reindriftssame, mutta se on myös badjeolmmoš. Kirjoita parempi, jos tiedät."], nb: ["Hva er badjealmmái på norsk?", "På finsk poromies. Ordboka har reindriftssame, men det er også badjeolmmoš. Skriv et bedre ord hvis du vet."], en: ["What is badjealmmái in Norwegian?", "In English reindeer man. The dictionary has reindriftssame, but that is also badjeolmmoš. Type a better word if you know one."] },
  ],
  // 27.12. (käyttäjä: epävarmat suomennokset tänne): sanat kuten yllä, mutta aina vanhojen rivien jälkeen. Tyhjä ehdotus: vain oma teksti
  lisaa: [
    ["smáiti", "A", "fin", "heikko"], ["vuordu", "N", "fin", "odotus, ennuste"], ["dagadit", "V", "fin", "aiheuttaa"],
    ["bolget", "V", "fin", ""], ["boalggahuhttit", "V", "fin", "saattaa huonoon huutoon"],
  ],
};
