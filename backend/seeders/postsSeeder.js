import { Post, User, Community } from '../models/index.js';
import slugify from 'slugify';

export async function seedPosts() {
  const rootUser = await User.findOne({ where: { email: 'root@gmail.com' } });
  const lautaroUser = await User.findOne({
    where: { email: 'lautaroszutner@gmail.com' },
  });

  const cInversiones = await Community.findOne({
    where: { slug: 'inversiones-bolsa' },
  });
  const cAhorro = await Community.findOne({
    where: { slug: 'ahorro-inteligente' },
  });

  if (!rootUser || !lautaroUser || !cInversiones || !cAhorro) {
    throw new Error('Faltan datos necesarios para crear las publicaciones.');
  }

    const posts = [
      {
        title: 'Guía Definitiva: Mis 3 Pilares para Invertir con Disciplina',
        body: `Muchos creen que para invertir se necesita una fortuna, pero la clave está en el tiempo y la disciplina. Aquí les comparto mis 3 principios básicos:

1. **Fondo de Emergencia:** No inviertas dinero que vas a necesitar para pagar la renta el próximo mes. Primero asegura 3 meses de gastos básicos en una cuenta de alta liquidez.
2. **Interés Compuesto:** $100 hoy valen más que $100 mañana. La magia ocurre cuando reinviertes tus ganancias. Empieza pequeño, pero empieza ya.
3. **Diversificación Inteligente:** No pongas todos los huevos en la misma canasta. Mi cartera actual se divide en:
   * CEDEARs (Empresas estables)
   * Criptomonedas (Crecimiento/Riesgo)
   * Renta Fija (Bonos)

¿Ustedes qué estrategia están siguiendo actualmente para balancear el riesgo?`,
        fk_user_id: lautaroUser.id,
        fk_community_id: cInversiones.id,
      },
      {
        title: '¿Cómo leer un balance general antes de comprar una acción?',
        body: `Analizar una empresa va más allá de ver si el gráfico sube o baja. Antes de poner mi capital, siempre reviso estos tres puntos en su estado financiero:

- **Ratio de Liquidez:** ¿Tiene la empresa suficiente efectivo para pagar sus deudas a corto plazo?
- **Margen de Utilidad:** De cada dólar que venden, ¿cuánto queda realmente como beneficio?
- **Crecimiento de Ingresos:** Comparo el trimestre actual con el del año anterior (YoY).

Invertir sin analizar es apostar. ¿Qué otros indicadores consideran fundamentales antes de entrar en una posición?`,
        fk_user_id: rootUser.id,
        fk_community_id: cInversiones.id,
      },
      {
        title:
          'El Método 50/30/20: Cómo organizar tu sueldo sin morir en el intento',
        body: `Si llegas a fin de mes en cero, necesitas una estructura. Yo utilizo la regla 50/30/20 y me cambió la vida:

*   **50% para Necesidades:** Alquiler, servicios, comida y transporte.
*   **30% para Deseos:** Salidas, suscripciones como Netflix o ese café que tanto te gusta.
*   **20% para Ahorro e Inversión:** Este dinero se mueve apenas cobro, no espero a que sobre.

**Tip Pro:** Automatiza tus transferencias el primer día del mes. Si no ves el dinero en tu cuenta principal, no lo gastas.`,
        fk_user_id: rootUser.id,
        fk_community_id: cAhorro.id,
      },
      {
        title: 'Psicología del Ahorro: Por qué nos cuesta tanto guardar dinero',
        body: `El ahorro no es un problema de matemáticas, es un problema de hábitos. 

A menudo caemos en el "sesgo de gratificación instantánea": preferimos el placer de comprar algo hoy que la seguridad de tener tranquilidad mañana. Para combatir esto, yo aplico la **regla de las 72 horas**: 

Si veo algo que "quiero", espero 3 días. El 80% de las veces, el deseo desaparece y me doy cuenta de que no lo necesitaba. 

¿Cuál es su truco mental para evitar las compras impulsivas?`,
        fk_user_id: lautaroUser.id,
        fk_community_id: cAhorro.id,
      },
      {
        title: 'Renta fija argentina: diferencias entre bonos y plazo fijo',
        body: 'Comparto una comparativa simple entre riesgo, liquidez, tasa real y vencimientos. ¿Qué instrumento prefieren para reservas de corto plazo?',
        fk_user_id: rootUser.id,
        fk_community_id: cInversiones.id,
        vote_score: 18,
      },
      {
        title: 'Tres errores frecuentes al empezar a invertir',
        body: 'Comprar sin diversificar, perseguir acciones del momento y no considerar comisiones son errores comunes. ¿Cuál evitarías primero?',
        fk_user_id: lautaroUser.id,
        fk_community_id: cInversiones.id,
        vote_score: 12,
      },
      {
        title: 'ETF versus acciones individuales',
        body: 'Para una cartera pasiva, los fondos indexados ofrecen diversificación automática. Las acciones individuales exigen más análisis y tolerancia a la volatilidad.',
        fk_user_id: rootUser.id,
        fk_community_id: cInversiones.id,
        vote_score: 9,
      },
      {
        title: 'Cómo calcular el costo real de una inversión',
        body: 'Conviene sumar comisiones, impuestos, spread, inflación y el costo de oportunidad. El rendimiento nominal no siempre representa la ganancia real.',
        fk_user_id: lautaroUser.id,
        fk_community_id: cInversiones.id,
        vote_score: 21,
      },
      {
        title: 'Dollar cost averaging: ventajas y límites',
        body: 'Aportar una suma fija por período reduce el timing del mercado, aunque puede diluir rendimientos en mercados claramente alcistas.',
        fk_user_id: rootUser.id,
        fk_community_id: cInversiones.id,
        vote_score: 15,
      },
      {
        title: 'Qué revisar antes de comprar CEDEARs',
        body: 'Además del activo subyacente, conviene revisar ratio de conversión, liquidez, spread y retención por dividendos.',
        fk_user_id: lautaroUser.id,
        fk_community_id: cInversiones.id,
        vote_score: 7,
      },
      {
        title: 'Divisas y diversificación: una guía conservadora',
        body: 'La exposición a monedas externas puede proteger parte del ahorro, pero el tipo de cambio y la inflación varían según el contexto.',
        fk_user_id: rootUser.id,
        fk_community_id: cInversiones.id,
        vote_score: 5,
      },
      {
        title: 'Rebalanceo trimestral de cartera',
        body: 'Revisar porcentajes periódicamente ayuda a volver a los objetivos originales sin introducir operaciones emocionales.',
        fk_user_id: lautaroUser.id,
        fk_community_id: cInversiones.id,
        vote_score: 11,
      },
      {
        title: 'Cómo definir el horizonte de inversión',
        body: 'El horizonte condiciona el riesgo tolerable. De corto plazo conviene priorizar liquidez y preservar capital; el largo plazo permite tolerar volatilidad.',
        fk_user_id: rootUser.id,
        fk_community_id: cInversiones.id,
        vote_score: 14,
      },
      {
        title: 'Dividendos: distribución, reinversión y tributación',
        body: 'Los dividendos no son gratuitos ni garantizados. Analicen flujo de caja, sostenibilidad y tratamiento fiscal antes de invertir.',
        fk_user_id: lautaroUser.id,
        fk_community_id: cInversiones.id,
        vote_score: 8,
      },
      {
        title: 'Fondo de emergencia: dónde mantenerlo',
        body: 'El fondo debe estar disponible y tener riesgo mínimo. Prioricen liquidez y estabilidad sobre maximizar rendimiento.',
        fk_user_id: rootUser.id,
        fk_community_id: cAhorro.id,
        vote_score: 24,
      },
      {
        title: 'Plantilla simple para presupuestar el mes',
        body: 'Ingresos, gastos fijos, gastos variables, deuda y ahorro. Registrar cada categoría durante cuatro semanas permite detectar fugas reales.',
        fk_user_id: lautaroUser.id,
        fk_community_id: cAhorro.id,
        vote_score: 19,
      },
      {
        title: 'Suscripciones que ya no usás: checklist mensual',
        body: 'Revisar suscripciones puede liberar más efectivo que buscar inversiones complejas. Cancelar servicios duplicados es ahorro inmediato.',
        fk_user_id: rootUser.id,
        fk_community_id: cAhorro.id,
        vote_score: 16,
      },
      {
        title: 'Ahorro para metas: dividir el objetivo',
        body: 'Convertir una meta grande en una cuota mensual hace visible el progreso. Separar cada objetivo evita mezclar gastos y prioridades.',
        fk_user_id: lautaroUser.id,
        fk_community_id: cAhorro.id,
        vote_score: 13,
      },
      {
        title: 'Compras impulsivas: regla de espera de 48 horas',
        body: 'Para compras no esenciales, esperar dos días crea una barrera contra decisiones emocionales. Si sigue siendo necesaria, pasa por el presupuesto.',
        fk_user_id: rootUser.id,
        fk_community_id: cAhorro.id,
        vote_score: 22,
      },
      {
        title: 'Automatizar ahorros antes de gastar',
        body: 'Una transferencia programada el día de cobro convierte el ahorro en un compromiso previo, no en lo que queda al final.',
        fk_user_id: lautaroUser.id,
        fk_community_id: cAhorro.id,
        vote_score: 20,
      },
      {
        title: 'Cómo negociar una tarjeta de crédito',
        body: 'Antes de solicitar una rebaja de intereses o de mantenimiento, comparen límites, beneficios y ofertas de otras entidades.',
        fk_user_id: rootUser.id,
        fk_community_id: cAhorro.id,
        vote_score: 6,
      },
      {
        title: 'Presupuesto familiar: revisar gastos individuales',
        body: 'Cada integrante puede tener una categoría de ocio sin afectar objetivos comunes. Transparencia y límites previenen conflictos.',
        fk_user_id: lautaroUser.id,
        fk_community_id: cAhorro.id,
        vote_score: 10,
      },
      {
        title: 'Ahorro de bolsillo para gastos hormiga',
        body: 'Reducir gastos pequeños no requiere eliminarlos. Establecer un límite semanal permite disfrutarlos sin desarmar el presupuesto.',
        fk_user_id: rootUser.id,
        fk_community_id: cAhorro.id,
        vote_score: 17,
      },
      {
        title: 'Inflación: ajustar metas sin abandonar el plan',
        body: 'Las metas deben revisarse periódicamente. Separar impacto real de inflación nominal evita aumentar gastos por costumbre.',
        fk_user_id: lautaroUser.id,
        fk_community_id: cAhorro.id,
        vote_score: 23,
      },
    ];

  for (const post of posts) {
    await Post.findOrCreate({
      where: {
        title: post.title,
        fk_user_id: post.fk_user_id,
        fk_community_id: post.fk_community_id,
      },
      defaults: {
        ...post,
        slug: slugify(post.title, { lower: true, strict: true }),
        post_type: 'text',
      },
    });
  }

  console.log('✔ Publicaciones insertadas o ya existentes.');
}
