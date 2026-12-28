/* RESPUESTAS FIJAS POR TEMA
   La IA solo reconoce de qué tema es la pregunta (sin importar cómo la digan) y el asistente contesta SIEMPRE este mismo texto:
   así el audio de ElevenLabs se crea una sola vez y después no gasta créditos.
   - cuando: qué preguntas entran en el tema.   - texto: lo que se dice y se muestra (Bs no: "bolivianos"). {llaves} = precio en vivo del Panel.
   Al cambiar un texto o un precio, el audio nuevo se crea solo la primera vez. Se pueden escuchar y descargar en audios.html. */
window.RESPUESTAS = (function () {
  var WA = 'Escríbenos al WhatsApp 690-21969';
  var T = {
    saludo: ['Saluda sin preguntar nada', 'Hola, soy el contador virtual de CONTAX. Puedo ayudarte con declaraciones, trámites, balances y facturación. ¿Qué quieres saber?'],
    gracias: ['Agradece o se despide', 'Con gusto. Si tienes otra consulta, toca la tablet y pregúntame.'],
    no_entendido: ['No se entiende el audio, está vacío o es solo ruido', 'No logré entenderte. Toca la tablet y dime tu consulta un poco más cerca.'],
    ajeno: ['Algo que no tiene que ver con CONTAX, contabilidad ni impuestos', 'Solo puedo ayudarte con temas de CONTAX, contabilidad e impuestos. ¿Tienes alguna consulta sobre eso?'],
    personal: ['Pide datos de su propia cuenta: su deuda, su declaración, su pago, su contraseña, el estado de su trámite', 'Desde aquí no puedo ver datos personales. ' + WA + ' o entra a tu Portal del Cliente, donde están tus declaraciones y documentos.'],
    contacto: ['Teléfono, WhatsApp, correo, cómo comunicarse o hablar con una persona', 'Te atendemos por WhatsApp al 690-21969, con mensajes o audios. No atendemos llamadas. También puedes escribir al correo info@contaxbolivia.com.'],
    ubicacion: ['Dónde están, dirección, oficina', 'Nuestra atención es virtual, por WhatsApp al 690-21969. Para dejar facturas físicas tenemos un buzón en la Avenida Alemana, séptimo anillo, disponible las 24 horas.'],
    servicios: ['Qué hace CONTAX, qué servicios ofrece en general', 'Hacemos tus declaraciones mensuales, balances, emisión de facturas y trámites como NIT, Matrícula de Comercio y ROE. Trabajamos con repartidores, tiendas y otros negocios. ¿Sobre cuál quieres saber más?'],
    planes: ['Precio de la declaración mensual o de los planes en general, sin decir a qué se dedica', 'Para tu declaración mensual tenemos tres planes. El Básico, para meses sin movimiento, cuesta {sinMov} bolivianos. El Estándar, para repartidores, cuesta {enFecha} bolivianos hasta fin de mes y {fueraFecha} después. El Premium, para tiendas y otros negocios, cuesta {premium} bolivianos.'],
    plan_repartidor: ['Es repartidor (Yango, PedidosYa u otra) y pregunta cuánto paga por su declaración', 'Si eres repartidor, te corresponde el Plan Estándar: hasta 100 facturas al mes por {enFecha} bolivianos si pagas hasta fin de mes, o {fueraFecha} después. Si tienes entre 101 y 200 facturas, es el Premium, de {premium} bolivianos.'],
    plan_negocio: ['Tiene una tienda, comercio, servicio u otro negocio que no es reparto y pregunta cuánto paga por su declaración', 'Para tiendas, comercios y servicios es el Plan Premium: {premium} bolivianos al mes, hasta 200 facturas. Si tienes más de 200, hacemos un plan personalizado desde 250 bolivianos.'],
    sin_movimiento: ['No tuvo ventas ni compras, o si debe declarar aunque no se mueva', 'Aunque no hayas comprado ni vendido, igual debes declarar todos los meses. Para eso está el Plan Básico, de {sinMov} bolivianos.'],
    que_incluye: ['Qué incluye la declaración mensual, qué es el RCV, el Formulario 200 o el 400', 'La declaración mensual incluye el RCV, que es tu registro de compras y ventas, el Formulario 200 del IVA y el Formulario 400 del IT. También te damos el QR para pagar tus impuestos, que los pagas tú directamente.'],
    vencimiento: ['Cuándo vence la declaración, hasta qué día se declara', 'Tu declaración vence entre el día 13 y el 22 de cada mes, según el último dígito de tu NIT: súmale 13. Por ejemplo, si termina en 4, vence el día 17. Te conviene pagar hasta fin de mes para tener el mejor precio.'],
    entrega: ['En cuánto tiempo entregan o presentan la declaración', 'No tenemos una hora ni una fecha fija de entrega. Presentamos tu declaración antes de su vencimiento, que depende del último dígito de tu NIT.'],
    membresia: ['Si hay membresía, contrato, permanencia mínima o pago de inscripción', 'No cobramos membresía ni pedimos un contrato mínimo. Pagas la declaración de cada mes.'],
    multas: ['Qué pasa si no declara o se atrasa, multas mensuales', 'Si no declaras a tiempo, Impuestos Nacionales cobra multas cada mes: 100 UFV por el RCV y 50 UFV por cada formulario, el 200 y el 400. Si estás atrasado, escríbenos al WhatsApp 690-21969 y te ayudamos a ponerte al día.'],
    nit: ['Cómo sacar, abrir o tramitar el NIT, requisitos o costo del NIT', 'Para abrir tu NIT necesitas tu carnet vigente, un aviso de luz actualizado y el RUAT del vehículo a tu nombre. Si el vehículo no es tuyo, sirve un contrato de alquiler o de compraventa. ' + WA + ' y te confirmamos el costo.'],
    matricula: ['Matrícula de Comercio o SEPREC: sacarla, requisitos o costo', 'La Matrícula de Comercio para una unipersonal cuesta 230 bolivianos en total: 100 de nuestro servicio y 130 del arancel de SEPREC. Necesitas tener Ciudadanía Digital, que es gratuita.'],
    renovar_matricula: ['Actualizar o renovar la Matrícula de Comercio', 'Actualizar la Matrícula de una unipersonal cuesta 250 bolivianos de nuestro servicio más 260 del arancel de SEPREC. Tarda aproximadamente de 48 a 72 horas hábiles.'],
    baja_matricula: ['Cancelar o dar de baja la Matrícula o cerrar el negocio en SEPREC', 'La baja de la Matrícula cuesta aproximadamente 372 bolivianos. Antes hay que regularizar las gestiones pendientes y hacer un balance de liquidación. ' + WA + ' para revisar tu caso.'],
    roe: ['ROE, Ministerio de Trabajo, registro de empleador', 'El ROE es el registro de empleadores del Ministerio de Trabajo. El trámite cuesta 100 bolivianos y tarda aproximadamente de 48 a 72 horas hábiles.'],
    otro_contador: ['Viene de otro contador o quiere saber si su NIT tiene pendientes', 'Si vienes de otro contador, hacemos un diagnóstico de tu NIT por 50 bolivianos. Revisamos si tienes declaraciones pendientes, multas u observaciones.'],
    ser_cliente: ['Cómo empezar, inscribirse o ser cliente', 'Para ser cliente, entra a nuestra Pasarela de pagos, toca "Quiero ser cliente" y deja tus datos. También puedes escribirnos al WhatsApp 690-21969 y te guiamos.'],
    facturas_fisicas: ['Cómo o dónde dejar, entregar o enviar sus facturas, buzón', 'Deja tus facturas físicas en nuestro buzón de la Avenida Alemana, séptimo anillo, a cualquier hora, en un sobre manila cerrado. También puedes enviarnos una foto por WhatsApp al 690-21969. Las electrónicas no hace falta enviarlas.'],
    facturas_validas: ['Qué facturas de compra sirven o le conviene pedir a un repartidor', 'Si eres repartidor, te sirven las facturas de combustible, mantenimiento del vehículo, equipo de protección, celular, internet, salud y refrigerio. No sirven las de servicios de tu casa, como luz, agua o gas.'],
    facturacion: ['Que CONTAX emita sus facturas, suscripción de facturación', 'Con la suscripción de facturación emitimos tus facturas del mes por {fact} bolivianos. Trabajamos con Yango, PedidosYa y otras plataformas. No incluye la declaración mensual.'],
    formas_pago: ['Con qué se puede pagar, si aceptan tarjeta, efectivo o transferencia', 'Por el momento no aceptamos tarjetas. Los pagos se hacen con el código QR de nuestra Pasarela de pagos, y ahí mismo subes tu comprobante.'],
    pagar: ['Cómo o dónde pagar a CONTAX', 'Paga en nuestra Pasarela: escribe tu NIT, elige el servicio, el plan y el mes, paga con el QR y sube tu comprobante. El sistema lo verifica solo. Si necesitas el enlace, pídelo al WhatsApp 690-21969.'],
    balance_precio: ['Cuánto cuesta el balance o los estados financieros', '{balance}'],
    balance: ['Qué es el balance, quién debe presentarlo, multa por no presentarlo', 'Todo NIT abierto debe presentar sus estados financieros una vez al año, aunque se haya abierto el último día. Incluye los formularios 500 y 605. Si no se presentan, la multa es de 150 UFV.'],
    portal: ['Portal del Cliente: qué es o cómo entrar', 'El Portal del Cliente es para clientes activos. Entras con tu correo registrado en CONTAX. Ahí ves tus declaraciones, tus formularios, el QR de tus impuestos y tu billetera. Si no tienes correo registrado, escríbenos al WhatsApp 690-21969.'],
    referidos: ['Recomendar a alguien, código de referido, descuento por referido', 'Comparte tu código de referido, que está en tu Portal del Cliente. La persona nueva paga la mitad de su primera declaración, y cuando paga su segundo mes, tú recibes en tu billetera el precio completo de su plan.'],
    cashback: ['Cashback o devolución por pagar', 'Por cada declaración que pagas en la Pasarela te devolvemos el 5% en el Plan Estándar y el 10% en el Premium. Ese saldo sirve para pagar tu balance.'],
    cumpleanos: ['Beneficio de cumpleaños', 'En los planes Estándar y Premium, el mes de tu cumpleaños no pagas la declaración. El beneficio se activa después de 12 meses pagados.'],
    yango_factura: ['Repartidor de Yango: cuándo o cómo enviar su factura semanal', 'Los repartidores de Yango envían su factura cada semana, hasta el jueves a las 6 de la tarde, por el Portal de Repartidores. Si la factura tiene errores, el pago pasa al viernes siguiente.'],
    yango_retenido: ['Repartidor de Yango: por qué no le pagaron o le retuvieron el pago', 'Tu pago puede retenerse por tres motivos: no cumpliste las horas mínimas de la aplicación, tu póliza de seguro no está vigente o tu factura llegó tarde. Para revisar tu caso, escríbenos al WhatsApp 690-21969.'],
    nuevo_repartidor: ['Quiere empezar a trabajar como repartidor y qué necesita', 'Para empezar como repartidor necesitas NIT, Matrícula de Comercio, ROE y una póliza de seguro. Nosotros hacemos los trámites y te entregamos los documentos en digital. ' + WA + ' para empezar.']
  };
  function balance(v) {
    if (!v.balPrecio) return 'El precio del balance cambia por cupos. Escríbenos al WhatsApp 690-21969 y te confirmamos el precio vigente.';
    return 'El balance de la gestión ' + v.balGestion + ' cuesta hoy ' + v.balPrecio + ' bolivianos. Es por cupos: cuando se llenan, el precio sube.' + (v.balNuevo ? ' Si abriste tu NIT desde octubre, cuesta ' + v.balNuevo + '.' : '') + (v.eeffOtros ? ' Para negocios que no son de reparto, empieza en ' + v.eeffOtros + ' bolivianos.' : '');
  }
  function texto(id) {
    if (!T.hasOwnProperty(id)) return ''; var v = window.TARIFAS.valores();
    return T[id][1].replace('{balance}', function () { return balance(v); }).replace(/\{(\w+)\}/g, function (_, k) { return v[k]; });
  }
  /* Preguntas que no están arriba: se guarda para siempre (en esta tablet) lo que contestó la IA, para repetir lo mismo.
     Si la respuesta habla de bolivianos, solo vale mientras los precios no cambien. CONFIG.quitarRespuestas: códigos de respuestas malas. */
  var CL = 'cx-aprendidas';
  function precios() { return JSON.stringify(window.TARIFAS.valores()); }
  function todas() { try { return JSON.parse(localStorage.getItem(CL) || '{}').lista || []; } catch (e) { return []; } }
  function leer() { var p = precios(), q = CONFIG.quitarRespuestas || []; return todas().filter(function (x) { return q.indexOf(x.id) < 0 && (!/boliviano/i.test(x.r) || x.p === p); }); }
  function codigo(r) { var h = 5381; for (var i = 0; i < r.length; i++) h = (h * 33 ^ r.charCodeAt(i)) >>> 0; return 'g' + h.toString(36); }
  return {
    ids: function () { return Object.keys(T); }, cuando: function (id) { return T[id][0]; }, texto: texto,
    aprendidas: leer,
    aprender: function (asunto, respuesta) {
      asunto = String(asunto || '').slice(0, 90); if (!asunto || !respuesta) return; var l = leer(), id = codigo(respuesta);
      l = l.filter(function (x) { return x.id !== id; }); l.push({ id: id, a: asunto, r: respuesta, p: precios(), f: Date.now() });
      try { localStorage.setItem(CL, JSON.stringify({ lista: l.slice(-150) })); } catch (e) {}
      if (window.VOZ && VOZ.anotar) VOZ.anotar({ id: id, asunto: asunto, respuesta: respuesta });
    },
    /* Para la IA: lista de temas y lo que ya se contestó */
    lista: function () { return Object.keys(T).map(function (k) { return '- ' + k + ': ' + T[k][0] + '. Dice: "' + texto(k) + '"'; }).concat(leer().map(function (x) { return '- ' + x.id + ': ' + x.a + '. Dice: "' + x.r + '"'; })).join('\n'); },
    buscar: function (id) { var t = texto(id); if (t) return t; var g = leer().filter(function (x) { return x.id === id; })[0]; return g ? g.r : ''; }
  };
})();
