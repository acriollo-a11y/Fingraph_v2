export default class MercadoPago {
  static procesarPago(datosPago) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulación de procesamiento de pago
        const exito = Math.random() > 0.2; // 80% de éxito
        if (exito) {
          resolve({
            id: 'MP' + Date.now(),
            estado: 'aprobado',
            fecha: new Date().toISOString(),
            monto: datosPago.monto,
            metodo: 'qr'
          });
        } else {
          reject(new Error('El pago fue rechazado. Intente nuevamente.'));
        }
      }, 2000);
    });
  }

  static generarQR(monto, descripcion) {
    // Simulación de generación de QR
    const qrData = {
      monto: monto,
      descripcion: descripcion,
      merchant: 'Fingraph Academy',
      fecha: new Date().toISOString(),
      id: 'QR' + Date.now()
    };
    
    return {
      data: JSON.stringify(qrData),
      image: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(JSON.stringify(qrData))}`,
      id: qrData.id
    };
  }
}