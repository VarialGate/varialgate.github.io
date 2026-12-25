// Al cambiar de idioma se sigue en la misma sección: las anclas son las mismas.
document.querySelector('.lang').addEventListener('click', e => { e.currentTarget.hash = location.hash; });
