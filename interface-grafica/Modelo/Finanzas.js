import Gasto from "./Gasto.js";
import Ingreso from "./Ingreso.js";

export default class Finanzas {
    constructor() {
        this.listaIngresos = [];
        this.listaGastos = [];
        this.metaAhorro = 0;
        this.metaMonto = 1000; // Meta por defecto
    }

    agregarIngreso(descripcion, monto, fuente = "General") {
        const ingreso = new Ingreso(descripcion, parseFloat(monto), fuente);
        this.listaIngresos.push(ingreso);
        this.guardar();
        return ingreso;
    }

    agregarGasto(descripcion, monto, categoria = "General") {
        const gasto = new Gasto(descripcion, parseFloat(monto), categoria);
        this.listaGastos.push(gasto);
        this.guardar();
        return gasto;
    }

    eliminarIngreso(id) {
        this.listaIngresos = this.listaIngresos.filter(i => i.id !== id);
        this.guardar();
    }

    eliminarGasto(id) {
        this.listaGastos = this.listaGastos.filter(g => g.id !== id);
        this.guardar();
    }

    totalIngresos() {
        return this.listaIngresos.reduce((s, i) => s + i.monto, 0);
    }

    totalGastos() {
        return this.listaGastos.reduce((s, g) => s + g.monto, 0);
    }

    balance() {
        return this.totalIngresos() - this.totalGastos();
    }

    progresoMeta() {
        if (this.metaMonto === 0) return 0;
        const ahorroActual = Math.max(this.balance(), 0);
        return Math.min(Math.round((ahorroActual / this.metaMonto) * 100), 100);
    }

    definirMeta(monto) {
        this.metaMonto = parseFloat(monto);
        this.guardar();
    }

    guardar() {
        localStorage.setItem("finanzas", JSON.stringify(this));
    }

    static cargar() {
        try {
            const data = JSON.parse(localStorage.getItem("finanzas"));
            if (!data) return new Finanzas();
            
            const finanzas = new Finanzas();
            finanzas.listaIngresos = data.listaIngresos || [];
            finanzas.listaGastos = data.listaGastos || [];
            finanzas.metaAhorro = data.metaAhorro || 0;
            finanzas.metaMonto = data.metaMonto || 1000;
            return finanzas;
        } catch (error) {
            console.error('Error cargando finanzas:', error);
            return new Finanzas();
        }
    }
}