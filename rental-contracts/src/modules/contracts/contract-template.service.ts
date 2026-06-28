import { Injectable } from '@nestjs/common';
import { ContractClause } from './entities/contract.entity';
import { Contract } from './entities/contract.entity';
import { Tenant } from '../tenants/entities/tenant.entity';
import { Lot } from '../lots/entities/lot.entity';
import * as dayjs from 'dayjs';
import 'dayjs/locale/es';
dayjs.locale('es');

/**
 * Genera las cláusulas por defecto basadas en el modelo de contrato real.
 * Cada cláusula soporta variables {{...}} que se resuelven al generar el PDF.
 */
@Injectable()
export class ContractTemplateService {
  getDefaultClauses(): ContractClause[] {
    return [
      {
        order: 1,
        title: 'ANTECEDENTES',
        isDefault: true,
        isEditable: true,
        content:
          '"{{arrendador}}" es propietaria de la Parcela signada en el Registro de Propiedad Inmueble' +
          '{{#registryFile}} en Ficha N° {{registryFile}}{{/registryFile}}' +
          '{{#registryPartition}} y continúa en la Partida N° {{registryPartition}}{{/registryPartition}}' +
          ' del Registro de Propiedad Inmueble de Lima y Callao.',
      },
      {
        order: 2,
        title: 'OBJETO DEL CONTRATO',
        isDefault: true,
        isEditable: true,
        content:
          '"{{arrendador}}" declara ser propietaria del lote {{lote_codigo}} - {{lote_nombre}} con un área de {{area}} m² aproximadamente.' +
          '{{#approvalResolution}} Inmueble aprobado por {{approvalResolution}}.{{/approvalResolution}}\n\n' +
          'Los linderos y medidas perimétricas son:\n' +
          '- Por el frente: {{lindero_norte}}\n' +
          '- Por el lado derecho entrando: {{lindero_este}}\n' +
          '- Por el lado izquierdo entrando: {{lindero_oeste}}\n' +
          '- Por el fondo: {{lindero_sur}}',
      },
      {
        order: 3,
        title: 'DE LA DECLARACIÓN DE BUENA FE DE LAS PARTES',
        isDefault: true,
        isEditable: true,
        content:
          'Las partes garantizan y declaran que realizarán sus mejores esfuerzos para ejecutar este ' +
          'contrato de acuerdo con las reglas de la buena fe y común intención de las partes, ' +
          'consagradas por el artículo N°1362 del Código Civil. Asimismo, cada una de las partes ' +
          'declara que, por su propio derecho, asumirán todos los derechos y obligaciones en los contenidos.\n\n' +
          'Asimismo, las partes declaran que a la fecha de la suscripción del presente Contrato no ' +
          'tienen conocimiento de que se siga contra ellas, juicios, procesos o investigaciones ' +
          'judiciales o policiales, que pudieran afectar directa o indirectamente su patrimonio, ' +
          'prestigio, nombre y/o capacidad para suscribir el presente documento.',
      },
      {
        order: 4,
        title: 'DESTINO DE LOS INMUEBLES',
        isDefault: true,
        isEditable: true,
        content:
          'Mediante el presente contrato {{arrendador}} se obliga a ceder el uso del bien descrito ' +
          'en la cláusula segunda en favor de {{arrendatario}}, a título de arrendamiento. ' +
          'Por su parte, {{arrendatario}} se obliga a hacer uso del bien para el giro de {{uso_inmueble}}; ' +
          'asimismo a pagar a {{arrendador}} el monto de la renta pactada en la cláusula siguiente, ' +
          'en la forma y oportunidad convenidas.',
      },
      {
        order: 5,
        title: 'CONSERVACIÓN DEL INMUEBLE',
        isDefault: true,
        isEditable: true,
        content:
          'El inmueble objeto de este contrato es entregado a {{arrendatario}} en buen estado de ' +
          'conservación, con sus instalaciones en pleno funcionamiento, así como sus puertas, ' +
          'cerrajería, desagüe, sanitarios, llaves, servicios y demás instalaciones propias del inmueble. ' +
          'Asimismo, {{arrendatario}} se compromete a devolver en las mismas condiciones, salvo el ' +
          'deterioro por el uso normal del inmueble y el transcurso del tiempo. ' +
          '{{arrendatario}} se hará cargo del mantenimiento general de sus instalaciones incluyendo ' +
          'las reparaciones necesarias a causa de negligencia o descuido de su parte.',
      },
      {
        order: 6,
        title: 'RENTA PACTADA',
        isDefault: true,
        isEditable: true,
        content:
          'La renta pactada en común acuerdo entre las partes es de {{moneda}} {{monto_renta}} ' +
          '({{monto_renta_letras}}), que serán pagados por adelantado dentro los primeros {{dia_vencimiento}} ' +
          'días del mes. En caso de incumplir con el pago {{arrendatario}} deberá pagar {{moneda_mora}} {{mora_dia}} ' +
          'por día, por concepto de mora.\n\n' +
          'El alquiler será abonado a más tardar el {{dia_vencimiento}} de cada mes' +
          '{{#banco}}, a la cuenta de ahorros del {{banco}}: CUENTA N° {{cuenta_banco}} a nombre de {{titular_cuenta}}{{/banco}}.',
      },
      {
        order: 7,
        title: 'PLAZO',
        isDefault: true,
        isEditable: true,
        content:
          'Las partes, de conformidad con lo dispuesto en el artículo 1687° del Código Civil, ' +
          'convienen en fijar que el plazo del presente contrato de arrendamiento será por tiempo ' +
          'determinado, el cual de (01) un año calendario que, comenzará a regir a partir del ' +
          '{{fecha_inicio}} hasta el {{fecha_fin}}, una vez culminado este plazo {{arrendatario}} ' +
          'está obligado a desocupar y devolver el bien arrendado en las condiciones que le fuera entregado.',
      },
      {
        order: 8,
        title: 'RENOVACIÓN DEL CONTRATO',
        isDefault: true,
        isEditable: true,
        content:
          'Las partes acuerdan expresamente que cualquier renovación del presente contrato deberá ser ' +
          'tratada y acordada con una anticipación mínima de {{meses_anticipacion}} meses antes de la ' +
          'fecha de vencimiento del mismo.\n\n' +
          'En caso de que, llegada dicha fecha, no se hubiera alcanzado acuerdo expreso y por escrito ' +
          'sobre la renovación, {{arrendatario}} se obliga a:\n' +
          '1. No generar expectativa alguna de continuidad del contrato.\n' +
          '2. Preparar la entrega del local, quedando obligado a desocuparlo indefectiblemente al ' +
          '{{fecha_fin}}, sin necesidad de requerimiento previo, carta notarial ni aviso adicional.\n' +
          '3. Reconocer que la sola permanencia en el local no constituye renovación tácita, ' +
          'prórroga automática ni derecho adquirido alguno.',
      },
      {
        order: 9,
        title: 'ENTREGA DEL BIEN',
        isDefault: true,
        isEditable: false,
        content:
          '{{arrendador}} se obliga a entregar el bien objeto de la prestación a su cargo en la ' +
          'fecha de la suscripción de este documento, sin más constancia que las firmas de las ' +
          'partes puestas en él. Esta obligación se cumple con la entrega de las llaves del inmueble.',
      },
      {
        order: 10,
        title: 'OBLIGACIONES DEL ARRENDATARIO',
        isDefault: true,
        isEditable: true,
        content:
          '{{arrendatario}} se obliga frente a {{arrendador}}:\n\n' +
          '1. A pagar puntualmente durante el tiempo que ocupe el terreno, el importe de todos los ' +
          'servicios públicos, tales como agua y desagüe, energía eléctrica y otros suministrados ' +
          'en beneficio del bien.\n' +
          '2. A respetar las normas municipales; y, en caso de incumplimiento responsabilizarse por ' +
          'las multas o sanciones que genere.\n' +
          '3. A no ceder a terceros el bien materia del presente contrato bajo ningún título, ' +
          'ni subarrendarlo, total o parcialmente.\n' +
          '4. A reparar cualquier deterioro que suceda durante su permanencia, sin derecho a reintegro.\n' +
          '5. A permitir la inspección del terreno cuando lo requiera {{arrendador}}, bastando una ' +
          'comunicación por escrito, vía correo electrónico y/o WhatsApp con veinticuatro (24) horas de anticipación.\n' +
          '6. {{arrendatario}} queda prohibido de introducir mejoras estructurales sin el consentimiento ' +
          'expreso y por escrito de {{arrendador}}. Todas las mejoras e inversiones serán beneficio de ' +
          '{{arrendador}}, sin pago alguno.\n' +
          '7. A respetar las áreas comunes y las normas internas de seguridad y limpieza.\n' +
          '8. A entregar el predio arrendado al concluir o resolverse el contrato cuando le sea requerido.',
      },
      {
        order: 11,
        title: 'CAUSALES DE RESOLUCIÓN',
        isDefault: true,
        isEditable: true,
        content:
          '{{arrendador}} podrá resolver el presente contrato por cualquiera de las causales ' +
          'expresadas en el artículo 1697° del Código Civil. En caso de no abonarse la renta en ' +
          'la fecha pactada, de conformidad con el artículo 1698° del Código Civil, se dará un ' +
          'período de gracia de {{dias_gracia}} días que, una vez vencidos sin haberse cumplido ' +
          'con la obligación, el contrato quedará automáticamente resuelto, estando {{arrendatario}} ' +
          'obligado a devolver el inmueble.',
      },
      {
        order: 12,
        title: 'PENALIDAD POR INCUMPLIMIENTO DE ENTREGA',
        isDefault: true,
        isEditable: true,
        content:
          'En caso de incumplimiento de lo estipulado en la cláusula Séptima y Octava del presente ' +
          'contrato, {{arrendatario}} deberá pagar en calidad de penalidad compensatoria un importe ' +
          'ascendente a {{moneda_penalidad}} {{penalidad_dia}} por cada día de demora en la entrega ' +
          'del bien o que ocupe indebidamente.',
      },
      {
        order: 13,
        title: 'GASTOS Y TRIBUTOS',
        isDefault: true,
        isEditable: false,
        content:
          'Las partes acuerdan que todos los gastos y tributos que originen la celebración y ' +
          'ejecución de este contrato, serán asumidos por {{arrendatario}}.',
      },
      {
        order: 14,
        title: 'ALLANAMIENTO FUTURO',
        isDefault: true,
        isEditable: false,
        content:
          'Las partes declaran que {{arrendatario}} se somete a la cláusula de allanamiento a futuro ' +
          'del arrendatario, prevista en el Artículo 594° del Código Procesal Civil.\n\n' +
          'En consecuencia, en caso de incurrir en más de dos meses y medio de incumplimiento en el ' +
          'pago de la renta convenida o de haberse concluido el plazo del contrato, {{arrendatario}} ' +
          'deberá desocupar y restituir inmediatamente el bien a {{arrendador}}, conforme a los ' +
          'términos del Artículo 594° mencionado.',
      },
      {
        order: 15,
        title: 'SOLUCIÓN DE CONTROVERSIAS - ARBITRAJE',
        isDefault: true,
        isEditable: true,
        content:
          'Ambas partes acuerdan de manera voluntaria que toda desavenencia, litigio o controversia ' +
          'que pudiera derivarse de este contrato, incluidas las de su nulidad o invalidez, serán ' +
          'resueltas a través del arbitraje{{#centro_arbitraje}} mediante el {{centro_arbitraje}}{{/centro_arbitraje}}, ' +
          'mediante fallo definitivo de árbitro único. El laudo arbitral será escrito, determinante ' +
          'y vinculante para las partes, pudiendo incluir costas y honorarios de abogados.',
      },
      {
        order: 16,
        title: 'DOMICILIO Y NOTIFICACIONES',
        isDefault: true,
        isEditable: false,
        content:
          'Para la validez de todas las comunicaciones y notificaciones a las partes, con motivo ' +
          'de la ejecución del presente contrato, ambas señalan como sus respectivos domicilios ' +
          'los sindicados en la introducción de este documento. El cambio de domicilio surtirá ' +
          'efecto desde la fecha de comunicación de dicho cambio a la otra parte, por cualquier medio escrito.',
      },
      {
        order: 17,
        title: 'NORMATIVA SUPLETORIA',
        isDefault: true,
        isEditable: false,
        content:
          'En lo no previsto por las partes en el presente contrato, ambos se someten a lo ' +
          'establecido por las normas del Código Civil y demás del sistema jurídico que resulten aplicables.',
      },
      {
        order: 18,
        title: 'RESPONSABILIDAD CIVIL Y PENAL',
        isDefault: true,
        isEditable: false,
        content:
          '{{arrendatario}} asume toda responsabilidad civil, penal, administrativa y económica ' +
          'por: accidentes, incendios, explosiones, robos, daños a terceros, daños al local y ' +
          'actividades realizadas dentro del predio. Liberando expresa y totalmente a ' +
          '{{arrendador}} de cualquier tipo de responsabilidad presente o futura.',
      },
      {
        order: 19,
        title: 'FACULTADES DE DISPOSICIÓN - ADMINISTRADOR',
        isDefault: true,
        isEditable: true,
        content:
          '{{arrendador}} comunica por medio del presente acto a {{arrendatario}} que el ' +
          'administrador del bien inmueble, objeto del presente contrato, es el señor:\n\n' +
          '{{admin_nombre}}, identificado con DNI N° {{admin_dni}}, celular {{admin_telefono}}\n\n' +
          'A quien se le ha otorgado facultades de disposición tales como VENDER, ADMINISTRAR, ' +
          'PERMUTAR, ARRENDAR, HIPOTECAR, entre otros. Por lo que deberá recurrir al suscrito ' +
          'en caso de tener algún tipo de consulta y/o coordinación.',
      },
    ];
  }

  /**
   * Resuelve todas las variables {{...}} en el contenido de las cláusulas
   * usando los datos reales del contrato, inquilino y lote.
   */
  resolveVariables(content: string, contract: Contract, tenant: Tenant, lot: Lot): string {
    const formatDate = (d: Date) => dayjs(d).format('DD [de] MMMM [de] YYYY');
    const numberToWords = (n: number): string => {
      // Simplificado - para producción usar librería como `written`
      const map: Record<number, string> = {
        500: 'Quinientos', 600: 'Seiscientos', 700: 'Setecientos',
        800: 'Ochocientos', 900: 'Novecientos', 1000: 'Mil',
        1500: 'Mil Quinientos', 2000: 'Dos Mil', 3000: 'Tres Mil',
      };
      return map[n] ? `${map[n]} con 00/100` : `${n} con 00/100`;
    };

    const vars: Record<string, string> = {
      arrendador: contract.lessorName || '',
      arrendatario: `${tenant.firstName} ${tenant.lastName}`,
      dni_arrendatario: tenant.dni,
      domicilio_arrendatario: `${tenant.address}, ${tenant.district}, ${tenant.province}`,
      lote_codigo: lot.code,
      lote_nombre: lot.name,
      area: String(lot.area),
      lindero_norte: lot.northBoundary || '-',
      lindero_sur: lot.southBoundary || '-',
      lindero_este: lot.eastBoundary || '-',
      lindero_oeste: lot.westBoundary || '-',
      uso_inmueble: contract.intendedUse || 'uso permitido por ley',
      moneda: contract.currency === 'USD' ? 'US$' : 'S/',
      monto_renta: Number(contract.monthlyRent).toFixed(2),
      monto_renta_letras: numberToWords(Number(contract.monthlyRent)),
      dia_vencimiento: String(contract.paymentDueDay),
      dias_gracia: String(contract.graceDays),
      mora_dia: Number(contract.lateFeePerDay).toFixed(2),
      moneda_mora: contract.currency === 'USD' ? 'US$' : 'S/',
      penalidad_dia: Number(contract.penaltyPerDay).toFixed(2),
      moneda_penalidad: contract.penaltyCurrency === 'USD' ? 'US$' : 'S/',
      banco: contract.bankName || '',
      cuenta_banco: contract.bankAccountNumber || '',
      titular_cuenta: contract.bankAccountHolder || '',
      fecha_inicio: formatDate(contract.startDate),
      fecha_fin: formatDate(contract.endDate),
      fecha_contrato: formatDate(new Date()),
      ciudad: contract.signingCity || 'Lima',
      meses_anticipacion: String(contract.renewalNoticeDays || 3),
      centro_arbitraje: contract.arbitrationCenter || '',
      admin_nombre: contract.adminName || '',
      admin_dni: contract.adminDni || '',
      admin_telefono: contract.adminPhone || '',
      registryFile: contract.registryFile || '',
      registryPartition: contract.registryPartition || '',
      approvalResolution: contract.approvalResolution || '',
    };

    let result = content;

    // Resolver bloques condicionales {{#var}}...{{/var}}
    result = result.replace(/\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, key, inner) => {
      return vars[key] ? inner.replace(`{{${key}}}`, vars[key]) : '';
    });

    // Resolver variables simples {{var}}
    Object.entries(vars).forEach(([key, value]) => {
      result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
    });

    return result;
  }
}
