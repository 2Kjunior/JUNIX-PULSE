// Les deux valeurs à remplir au moment de la mise en ligne (vides = maquette).
const LIEN_APK = ''; // adresse du fichier .apk sur GitHub Releases
const NUMERO_WHATSAPP = ''; // format international sans + ni espaces, ex. 225XXXXXXXXXX

const bulle = document.getElementById('bulle'); // le petit message du bas
let minuteur; // le compte à rebours qui cache le message

function annoncer(texte) { // affiche un message pendant quelques secondes
  bulle.textContent = texte; // écrit le texte
  bulle.hidden = false; // montre la bulle
  clearTimeout(minuteur); // annule l'ancien compte à rebours
  minuteur = setTimeout(() => { bulle.hidden = true; }, 4000); // cache après 4 secondes
}

for (const bouton of document.querySelectorAll('[data-telecharger]')) { // chaque bouton « Télécharger »
  if (LIEN_APK) { // si l'adresse est remplie
    bouton.href = LIEN_APK; // le bouton mène au fichier
  } else { // sinon on est dans la maquette
    bouton.addEventListener('click', () => annoncer('Maquette : le fichier sera branché à la mise en ligne.')); // prévient
  }
}

for (const bouton of document.querySelectorAll('[data-avis]')) { // le bouton « Donner mon avis »
  if (NUMERO_WHATSAPP) { // si le numéro est rempli
    const message = 'Salut ! J’ai testé Junix Pulse, voici mon avis : '; // message déjà écrit
    bouton.href = 'https://wa.me/' + NUMERO_WHATSAPP + '?text=' + encodeURIComponent(message); // ouvre WhatsApp
  } else { // sinon on est dans la maquette
    bouton.addEventListener('click', () => annoncer('Maquette : ton numéro WhatsApp sera ajouté à la mise en ligne.')); // prévient
  }
}

const appareil = navigator.userAgent; // ce que le navigateur dit de l'appareil
const message = document.getElementById('message-appareil'); // l'encadré d'avertissement
if (/iPhone|iPad|iPod/.test(appareil)) { // appareil Apple
  message.textContent = 'Tu es sur iPhone ou iPad : cette version s’installe seulement sur Android.'; // prévient
  message.hidden = false; // affiche
} else if (!/Android/.test(appareil)) { // ni Apple mobile ni Android : un ordinateur
  message.textContent = 'Tu es sur un ordinateur : ouvre ce lien sur ton téléphone Android pour installer.'; // conseille
  message.hidden = false; // affiche
}

const galerie = document.querySelector('.galerie'); // la bande d'images
for (const fleche of document.querySelectorAll('[data-glisser]')) { // les deux flèches
  fleche.addEventListener('click', () => galerie.scrollBy({ left: fleche.dataset.glisser * 560, behavior: 'smooth' })); // avance de deux images
}

const loupe = document.getElementById('loupe'); // la fenêtre d'agrandissement
const grande = loupe.querySelector('img'); // son image
for (const cadre of galerie.querySelectorAll('button')) { // chaque image de la galerie
  cadre.addEventListener('click', () => { // au toucher
    const petite = cadre.querySelector('img'); // l'image touchée
    grande.src = petite.src; // même fichier
    grande.alt = petite.alt; // même description
    loupe.showModal(); // ouvre en grand
  });
}
loupe.addEventListener('click', () => loupe.close()); // un toucher n'importe où ferme

const videos = document.querySelectorAll('video'); // les deux vidéos
for (const video of videos) { // pour chacune
  video.addEventListener('play', () => videos.forEach((autre) => { if (autre !== video) autre.pause(); })); // une seule à la fois
}
