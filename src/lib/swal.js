import Swal from 'sweetalert2'

// تكوين SweetAlert2 للعربية
const swalConfig = {
  confirmButtonText: 'موافق',
  cancelButtonText: 'إلغاء',
  confirmButtonColor: '#14b8a6', // teal-500
  cancelButtonColor: '#ef4444', // red-500
  buttonsStyling: true,
  reverseButtons: true, // للأزرار العربية (الموافق على اليمين)
  customClass: {
    popup: 'swal2-popup-arabic',
    confirmButton: 'swal2-confirm-arabic',
    cancelButton: 'swal2-cancel-arabic',
  },
}

// دالة للرسائل البسيطة (بديل alert)
export const showAlert = (message, type = 'info') => {
  const icons = {
    success: 'success',
    error: 'error',
    warning: 'warning',
    info: 'info',
    question: 'question',
  }

  return Swal.fire({
    ...swalConfig,
    icon: icons[type] || 'info',
    title: message,
    showConfirmButton: true,
    confirmButtonText: 'موافق',
  })
}

// دالة للرسائل الناجحة
export const showSuccess = (message, title = 'نجح') => {
  return Swal.fire({
    ...swalConfig,
    icon: 'success',
    title: title,
    text: message,
    showConfirmButton: true,
    confirmButtonText: 'موافق',
  })
}

// دالة للرسائل الخطأ
export const showError = (message, title = 'خطأ') => {
  return Swal.fire({
    ...swalConfig,
    icon: 'error',
    title: title,
    text: message,
    showConfirmButton: true,
    confirmButtonText: 'موافق',
  })
}

// دالة للرسائل التحذيرية
export const showWarning = (message, title = 'تحذير') => {
  return Swal.fire({
    ...swalConfig,
    icon: 'warning',
    title: title,
    text: message,
    showConfirmButton: true,
    confirmButtonText: 'موافق',
  })
}

// دالة للرسائل المعلوماتية
export const showInfo = (message, title = 'معلومة') => {
  return Swal.fire({
    ...swalConfig,
    icon: 'info',
    title: title,
    text: message,
    showConfirmButton: true,
    confirmButtonText: 'موافق',
  })
}

// دالة للتأكيد (بديل confirm)
export const showConfirm = (message, title = 'تأكيد') => {
  return Swal.fire({
    ...swalConfig,
    icon: 'question',
    title: title,
    text: message,
    showCancelButton: true,
    confirmButtonText: 'موافق',
    cancelButtonText: 'إلغاء',
    reverseButtons: true,
  })
}

// دالة للتأكيد مع تخصيص الأزرار
export const showConfirmCustom = (message, title = 'تأكيد', confirmText = 'موافق', cancelText = 'إلغاء') => {
  return Swal.fire({
    ...swalConfig,
    icon: 'question',
    title: title,
    text: message,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
  })
}

// دالة للتأكيد الخطير (لحذف شيء)
export const showDeleteConfirm = (message, title = 'تأكيد الحذف') => {
  return Swal.fire({
    ...swalConfig,
    icon: 'warning',
    title: title,
    text: message,
    showCancelButton: true,
    confirmButtonText: 'نعم، احذف',
    cancelButtonText: 'إلغاء',
    confirmButtonColor: '#ef4444', // red-500
    reverseButtons: true,
  })
}

export default Swal
