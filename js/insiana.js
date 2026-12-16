// Lógica que antes estaba en cargar.php, ahora en el navegador para poder
// publicar el sitio como estático (GitHub Pages no ejecuta PHP).

// Devuelve la ruta de la imagen para un porcentaje, o null si no es válido.
function imagenPara(porcentaje) {
  if (isNaN(porcentaje) || porcentaje < 0 || porcentaje > 100) return null;
  if (porcentaje === 0) return 'images/fondo.jpg';
  if (porcentaje === 100) return 'images/100.jpg';
  if (porcentaje > 90) return 'images/95.jpg';
  // 0 < p <= 5 -> 5.jpg, 5 < p <= 10 -> 10.jpg, ...
  return 'images/' + Math.ceil(porcentaje / 5) * 5 + '.jpg';
}

// Lee ?porcentaje= de la URL (acepta punto o coma decimal).
function porcentajeDeLaUrl() {
  var valor = new URLSearchParams(window.location.search).get('porcentaje');
  if (valor === null || valor.trim() === '') return null;
  return parseFloat(valor.replace(',', '.'));
}

// Mensajes de validación del campo, igual que en la versión PHP.
function activarValidacion(campo) {
  function comprobar() {
    var mensaje = '';
    if (this.value === '') {
      mensaje = 'El porcentaje no puede estar vacío >:v';
    } else if (this.value < 0) {
      mensaje = '¿No ha empezado con la universidad, crack? :v';
    } else if (this.value > 100) {
      mensaje = 'No pues, qué le decimos al que tiene un porcentaje mayor a 100 >:v';
    }
    this.setCustomValidity(mensaje);
  }
  campo.addEventListener('invalid', comprobar);
  campo.addEventListener('input', comprobar);
}
