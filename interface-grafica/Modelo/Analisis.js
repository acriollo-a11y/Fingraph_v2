export default class Analisis {
  static tendencias(finanzas) {
    const mapa = {};
    finanzas.listaGastos.forEach(g => {
      mapa[g.categoria] = (mapa[g.categoria] || 0) + g.monto;
    });
    const total = Object.values(mapa).reduce((s, v) => s + v, 0) || 1;
    return Object.keys(mapa).map(k => ({
      categoria: k,
      monto: mapa[k],
      porcentaje: Math.round((mapa[k] / total) * 100)
    }));
  }

  static compararMeses(finanzas) {
    const ahora = new Date();
    const mesActual = ahora.getMonth();
    const anioActual = ahora.getFullYear();
    
    const gastosMesActual = finanzas.listaGastos.filter(g => {
      const fecha = new Date(g.fecha);
      return fecha.getMonth() === mesActual && fecha.getFullYear() === anioActual;
    }).reduce((sum, g) => sum + g.monto, 0);

    const mesAnterior = mesActual === 0 ? 11 : mesActual - 1;
    const anioAnterior = mesActual === 0 ? anioActual - 1 : anioActual;
    
    const gastosMesAnterior = finanzas.listaGastos.filter(g => {
      const fecha = new Date(g.fecha);
      return fecha.getMonth() === mesAnterior && fecha.getFullYear() === anioAnterior;
    }).reduce((sum, g) => sum + g.monto, 0);

    const diferencia = gastosMesAnterior ? ((gastosMesActual - gastosMesAnterior) / gastosMesAnterior) * 100 : 0;
    
    return {
      mesActual: gastosMesActual,
      mesAnterior: gastosMesAnterior,
      diferencia: Math.round(diferencia)
    };
  }

  static calcularTendencias(finanzas) {
    const ultimos6Meses = [];
    const ahora = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
      const mes = fecha.toLocaleString('es', { month: 'short' });
      
      const gastosMes = finanzas.listaGastos.filter(g => {
        const fechaGasto = new Date(g.fecha);
        return fechaGasto.getMonth() === fecha.getMonth() && 
               fechaGasto.getFullYear() === fecha.getFullYear();
      }).reduce((sum, g) => sum + g.monto, 0);

      ultimos6Meses.push({
        mes,
        gastos: gastosMes
      });
    }
    
    return ultimos6Meses;
  }
}