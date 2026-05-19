import Swal from 'sweetalert2';

export function toast(icon, title) {
  return Swal.fire({
    icon,
    title,
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 2600,
    timerProgressBar: true,
  });
}

export function showError(title, error) {
  return Swal.fire({
    icon: 'error',
    title,
    text: error?.message || String(error || 'Ocorreu um erro inesperado.'),
    confirmButtonText: 'Entendi',
  });
}

export function confirmAction(title, text, confirmButtonText = 'Confirmar') {
  return Swal.fire({
    icon: 'question',
    title,
    text,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: 'Cancelar',
    reverseButtons: true,
  });
}

export { Swal };
