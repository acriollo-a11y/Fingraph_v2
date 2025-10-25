export default class Resumen {
  static filtrarPorFecha(transacciones, dias = 30) {
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() - dias);
    
    return transacciones.filter(transaccion => {
      return new Date(transaccion.fecha) >= fechaLimite;
    });
  }

  static obtenerTransaccionesRecientes(finanzas, limite = 5) {
    const todasTransacciones = [
      ...finanzas.listaIngresos.map(i => ({ ...i, tipo: 'ingreso' })),
      ...finanzas.listaGastos.map(g => ({ ...g, tipo: 'gasto' }))
    ];
    
    return todasTransacciones
      .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
      .slice(0, limite);
  }

  static calcularPromedioMensual(finanzas, meses = 6) {
    const promedios = {
      ingresos: 0,
      gastos: 0
    };

    // Implementación simplificada
    if (finanzas.listaIngresos.length > 0) {
      promedios.ingresos = finanzas.totalIngresos() / Math.max(meses, 1);
    }
    
    if (finanzas.listaGastos.length > 0) {
      promedios.gastos = finanzas.totalGastos() / Math.max(meses, 1);
    }

    return promedios;
  }
}