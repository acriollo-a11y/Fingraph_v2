export default class Academia {
  constructor() {
    this.cursos = [
      { id: 1, titulo: 'Finanzas Personales Básicas', descripcion: 'Aprende los fundamentos de la gestión financiera personal', duracion: '4 semanas', nivel: 'Principiante' },
      { id: 2, titulo: 'Inversiones para Principiantes', descripcion: 'Descubre cómo empezar a invertir de manera segura', duracion: '6 semanas', nivel: 'Intermedio' },
      { id: 3, titulo: 'Planificación de Jubilación', descripcion: 'Prepara tu futuro financiero para la jubilación', duracion: '5 semanas', nivel: 'Avanzado' },
      { id: 4, titulo: 'Gestión de Deudas', descripcion: 'Estrategias efectivas para reducir y eliminar deudas', duracion: '3 semanas', nivel: 'Principiante' }
    ];
    
    this.planes = [
      { id: 'basico', nombre: 'Básico', precio: 0, caracteristicas: ['Acceso a cursos básicos', 'Consejos financieros', 'Calculadora de deudas'] },
      { id: 'premium', nombre: 'Premium', precio: 9.99, caracteristicas: ['Todos los cursos', 'Herramientas avanzadas', 'Webinars en vivo', 'Soporte prioritario'] },
      { id: 'vip', nombre: 'VIP', precio: 19.99, caracteristicas: ['Mentoría personalizada', 'Análisis personalizado', 'Acceso anticipado', 'Todos los beneficios Premium'] }
    ];
  }

  obtenerCursos() {
    return this.cursos;
  }

  obtenerPlanes() {
    return this.planes;
  }

  obtenerCursosPremium() {
    return this.cursos.filter(curso => curso.id > 2);
  }

  obtenerCursosGratis() {
    return this.cursos.filter(curso => curso.id <= 2);
  }
}