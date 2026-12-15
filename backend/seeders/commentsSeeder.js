import { Op } from 'sequelize';
import { Post, PostComment, User } from '../models/index.js';

const commentThreads = [
  {
    postTitle: 'Guía Definitiva: Mis 3 Pilares para Invertir con Disciplina',
    comments: [
      {
        key: 'root',
        email: 'root@gmail.com',
        body: 'Me sirve separar el fondo de emergencia antes de pensar en rendimiento. ¿Cómo deciden cuándo ya está completo?',
      },
      {
        key: 'reply-root',
        parent: 'root',
        email: 'admin@gmail.com',
        body: 'Yo lo calculo sobre gastos esenciales, no sobre el sueldo. Así el objetivo refleja lo que realmente necesito cubrir.',
      },
      {
        key: 'reply-admin',
        parent: 'reply-root',
        email: 'lautaroszutner@gmail.com',
        body: 'Coincido. También lo revisaría cuando cambian los gastos fijos o la situación familiar.',
      },
    ],
  },
  {
    postTitle: '¿Cómo leer un balance general antes de comprar una acción?',
    comments: [
      {
        key: 'root',
        email: 'lautaroszutner@gmail.com',
        body: 'Además de esos indicadores, comparo varios períodos para distinguir una tendencia de un trimestre atípico.',
      },
      {
        key: 'reply-lautaro',
        parent: 'root',
        email: 'admin@gmail.com',
        body: 'Buena observación. El contexto del sector también cambia mucho la lectura de los márgenes.',
      },
      {
        key: 'reply-admin',
        parent: 'reply-lautaro',
        email: 'root@gmail.com',
        body: 'Sí, comparar empresas de industrias distintas puede llevar a conclusiones engañosas.',
      },
    ],
  },
  {
    postTitle: 'El Método 50/30/20: Cómo organizar tu sueldo sin morir en el intento',
    comments: [
      {
        key: 'root',
        email: 'admin@gmail.com',
        body: 'Lo uso como punto de partida, aunque en meses con gastos extraordinarios los porcentajes cambian.',
      },
      {
        key: 'reply-admin',
        parent: 'root',
        email: 'root@gmail.com',
        body: 'Totalmente. Para mí funciona mejor como guía flexible que como regla fija.',
      },
      {
        key: 'reply-root',
        parent: 'reply-admin',
        email: 'lautaroszutner@gmail.com',
        body: 'Y registrar los gastos unas semanas ayuda a ajustar los porcentajes a la realidad.',
      },
    ],
  },
  {
    postTitle: 'Psicología del Ahorro: Por qué nos cuesta tanto guardar dinero',
    comments: [
      {
        key: 'root',
        email: 'root@gmail.com',
        body: 'La espera también me ayuda con compras grandes: vuelvo a revisar si sigue siendo una prioridad.',
      },
      {
        key: 'reply-root',
        parent: 'root',
        email: 'lautaroszutner@gmail.com',
        body: 'A mí me sirve quitar los datos de pago guardados para sumar un paso antes de comprar.',
      },
      {
        key: 'reply-lautaro',
        parent: 'reply-root',
        email: 'admin@gmail.com',
        body: 'Ese tipo de fricción pequeña puede ayudar bastante con las compras impulsivas.',
      },
    ],
  },
  {
    postTitle: 'Renta fija argentina: diferencias entre bonos y plazo fijo',
    comments: [
      {
        key: 'root',
        email: 'lautaroszutner@gmail.com',
        body: 'Para comparar, también miraría el plazo y si puedo necesitar el dinero antes del vencimiento.',
      },
      {
        key: 'reply-lautaro',
        parent: 'root',
        email: 'root@gmail.com',
        body: 'Sí, la liquidez puede ser más importante que una tasa nominal más alta.',
      },
      {
        key: 'reply-root',
        parent: 'reply-lautaro',
        email: 'admin@gmail.com',
        body: 'Y conviene tener presente que cada instrumento tiene riesgos distintos; no hay una opción universal.',
      },
    ],
  },
  {
    postTitle: 'Tres errores frecuentes al empezar a invertir',
    comments: [
      {
        key: 'root',
        email: 'admin@gmail.com',
        body: 'Agregaría invertir sin entender cuánto se paga en comisiones y diferencias de cotización.',
      },
      {
        key: 'reply-admin',
        parent: 'root',
        email: 'lautaroszutner@gmail.com',
        body: 'Sí, esos costos parecen chicos por operación, pero vale la pena sumarlos en el tiempo.',
      },
      {
        key: 'reply-lautaro',
        parent: 'reply-admin',
        email: 'root@gmail.com',
        body: 'Y antes de operar, ayuda definir un objetivo y un horizonte para no decidir solo por movimientos diarios.',
      },
    ],
  },
  {
    postTitle: 'ETF versus acciones individuales',
    comments: [
      {
        key: 'root',
        email: 'root@gmail.com',
        body: 'Para alguien que recién empieza, entender la diversificación del fondo puede ser un buen primer paso.',
      },
      {
        key: 'reply-root',
        parent: 'root',
        email: 'admin@gmail.com',
        body: 'También revisaría el índice que sigue, sus costos y qué exposición geográfica ofrece.',
      },
      {
        key: 'reply-admin',
        parent: 'reply-root',
        email: 'lautaroszutner@gmail.com',
        body: 'De acuerdo. Dos fondos con nombres parecidos pueden tener composiciones bastante distintas.',
      },
    ],
  },
  {
    postTitle: 'Cómo calcular el costo real de una inversión',
    comments: [
      {
        key: 'root',
        email: 'admin@gmail.com',
        body: 'El spread suele pasar desapercibido. Comparar precio de compra y venta antes de operar me parece clave.',
      },
      {
        key: 'reply-admin',
        parent: 'root',
        email: 'root@gmail.com',
        body: 'Y dejar anotados los costos reales permite evaluar después si la estrategia está funcionando.',
      },
      {
        key: 'reply-root',
        parent: 'reply-admin',
        email: 'lautaroszutner@gmail.com',
        body: 'Un registro sencillo con fecha, monto, comisiones y motivo de la operación ya aporta mucha claridad.',
      },
    ],
  },
  {
    postTitle: 'Fondo de emergencia: dónde mantenerlo',
    comments: [
      {
        key: 'root',
        email: 'lautaroszutner@gmail.com',
        body: 'Yo priorizo poder acceder rápido al dinero y no depender de vender algo en un mal momento.',
      },
      {
        key: 'reply-lautaro',
        parent: 'root',
        email: 'root@gmail.com',
        body: 'Tiene sentido: este ahorro cumple una función distinta a la cartera de inversión.',
      },
      {
        key: 'reply-root',
        parent: 'reply-lautaro',
        email: 'admin@gmail.com',
        body: 'Separarlo en otra cuenta también ayuda a no confundirlo con el dinero disponible para gastos.',
      },
    ],
  },
];

export async function seedComments() {
  const emails = [
    'root@gmail.com',
    'lautaroszutner@gmail.com',
    'admin@gmail.com',
  ];
  const [users, posts] = await Promise.all([
    User.findAll({ where: { email: emails } }),
    Post.findAll({
      where: {
        title: {
          [Op.in]: commentThreads.map((thread) => thread.postTitle),
        },
      },
    }),
  ]);
  const userByEmail = new Map(users.map((user) => [user.email, user]));
  const postByTitle = new Map(posts.map((post) => [post.title, post]));

  if (emails.some((email) => !userByEmail.has(email))) {
    throw new Error('Falta alguno de los tres usuarios para sembrar comentarios.');
  }

  const postsWithSeedComments = [];
  for (const thread of commentThreads) {
    const post = postByTitle.get(thread.postTitle);
    if (!post) {
      throw new Error(`No se encontró la publicación "${thread.postTitle}".`);
    }

    const commentIds = new Map();
    for (const seed of thread.comments) {
      const user = userByEmail.get(seed.email);
      const parentCommentId = seed.parent
        ? commentIds.get(seed.parent)
        : null;
      if (!user || (seed.parent && !parentCommentId)) {
        throw new Error(`No se pudo resolver el comentario "${seed.key}".`);
      }

      const [comment] = await PostComment.findOrCreate({
        where: {
          fk_post_id: post.id,
          fk_user_id: user.id,
          body: seed.body,
          parent_comment_id: parentCommentId,
        },
        defaults: {
          fk_post_id: post.id,
          fk_user_id: user.id,
          body: seed.body,
          parent_comment_id: parentCommentId,
        },
      });
      commentIds.set(seed.key, comment.id);
    }
    postsWithSeedComments.push(post);
  }

  for (const post of postsWithSeedComments) {
    const commentCount = await PostComment.count({
      where: { fk_post_id: post.id },
    });
    await post.update({ comment_count: commentCount });
  }

  console.log('✔ Comentarios de los tres usuarios insertados o ya existentes.');
}
