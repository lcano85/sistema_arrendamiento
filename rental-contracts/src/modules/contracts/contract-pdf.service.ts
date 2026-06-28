import { Injectable } from '@nestjs/common';
import { ContractsService } from './contracts.service';
import { ContractTemplateService } from './contract-template.service';
import * as dayjs from 'dayjs';
import 'dayjs/locale/es';
dayjs.locale('es');

@Injectable()
export class ContractPdfService {
  constructor(
    private readonly contractsService: ContractsService,
    private readonly templateService: ContractTemplateService,
  ) {}

  async generate(contractId: string): Promise<{ html: string; contractNumber: string }> {
    const contract = await this.contractsService.findOne(contractId);
    const { tenant, lot } = contract;

    const tenantFullName = `${tenant.firstName} ${tenant.lastName}`;
    const today = dayjs().format('DD [de] MMMM [de] YYYY');
    const signingCity = contract.signingCity || 'Lima';

    // Generar HTML de cláusulas con variables resueltas
    const clausesHtml = (contract.clauses || [])
      .sort((a, b) => a.order - b.order)
      .map((clause) => {
        const resolvedContent = this.templateService.resolveVariables(
          clause.content,
          contract,
          tenant,
          lot,
        );
        const contentFormatted = resolvedContent
          .split('\n')
          .map((line) => `<p>${line}</p>`)
          .join('');
        return `
          <div class="clause">
            <h3>CLÁUSULA ${this.toRoman(clause.order)}: ${clause.title.toUpperCase()}</h3>
            <div class="clause-content">${contentFormatted}</div>
          </div>`;
      })
      .join('');

    const html = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: "Times New Roman", Times, serif;
      font-size: 11pt;
      margin: 0;
      padding: 40px 50px;
      color: #000;
      line-height: 1.5;
    }
    .header { text-align: center; margin-bottom: 24px; }
    .header h1 { font-size: 15pt; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 4px; }
    .header h2 { font-size: 12pt; font-weight: normal; margin: 0; }
    .intro {
      text-align: justify;
      margin-bottom: 20px;
      padding: 12px;
      border: 1px solid #ccc;
      background: #fafafa;
    }
    .clause { margin-bottom: 16px; }
    .clause h3 {
      font-size: 11pt;
      margin: 0 0 4px 0;
      text-transform: uppercase;
    }
    .clause-content p {
      text-align: justify;
      margin: 4px 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0;
      font-size: 10pt;
    }
    td, th {
      border: 1px solid #999;
      padding: 5px 8px;
    }
    th { background: #eee; font-weight: bold; }
    .signature-section {
      margin-top: 60px;
      page-break-inside: avoid;
    }
    .signatures {
      display: flex;
      justify-content: space-between;
      margin-top: 20px;
    }
    .sig-box {
      text-align: center;
      width: 200px;
    }
    .sig-line {
      border-top: 1px solid #000;
      margin-top: 55px;
      padding-top: 6px;
      font-size: 10pt;
    }
    .place-date { text-align: right; margin-bottom: 20px; }
    hr { border: none; border-top: 1px solid #ccc; margin: 16px 0; }
    @media print {
      body { padding: 20px 30px; }
      .clause { page-break-inside: avoid; }
    }
  </style>
</head>
<body>

  <div class="header">
    <h1>Contrato de Arrendamiento</h1>
    <h2>N° ${contract.contractNumber}</h2>
  </div>

  <div class="place-date">${signingCity}, ${today}</div>

  <div class="intro">
    <p>
      Conste por el presente documento el <strong>Contrato de Arrendamiento</strong>, que celebran
      de una parte <strong>${contract.lessorName}</strong>,
      ${contract.lessorDni ? `identificada con D.N.I N° <strong>${contract.lessorDni}</strong>` : ''},
      ${contract.lessorAddress ? `con domicilio en ${contract.lessorAddress}` : ''},
      a quien en lo sucesivo se le denominará <strong>LA ARRENDADORA</strong>;
      y, de la otra parte <strong>${tenantFullName}</strong>,
      con DNI N° <strong>${tenant.dni}</strong>,
      domiciliado en ${tenant.address}, ${tenant.district}, ${tenant.province},
      a quien en adelante se le denominará <strong>EL ARRENDATARIO</strong>;
      en los términos contenidos en las cláusulas siguientes:
    </p>
  </div>

  <hr>

  ${clausesHtml}

  <div class="signature-section">
    <p>En señal de conformidad con lo estipulado, las partes suscriben el presente
    documento en dos (02) ejemplares de igual valor, en ${signingCity}, a los ${today}.</p>

    <div class="signatures">
      <div class="sig-box">
        <div class="sig-line">
          <strong>${contract.adminName || contract.lessorName}</strong><br>
          ${contract.adminName ? 'ADMINISTRADOR' : 'ARRENDADORA'}<br>
          DNI ${contract.adminDni || contract.lessorDni || ''}
        </div>
      </div>

      <div class="sig-box">
        <div class="sig-line">
          <strong>${tenantFullName}</strong><br>
          ARRENDATARIO<br>
          DNI ${tenant.dni}
        </div>
      </div>

      ${contract.adminName ? `
      <div class="sig-box">
        <div class="sig-line">
          <strong>${contract.lessorName}</strong><br>
          ARRENDADORA<br>
          DNI ${contract.lessorDni || ''}
        </div>
      </div>` : ''}
    </div>
  </div>

</body>
</html>`;

    return { html, contractNumber: contract.contractNumber };
  }

  private toRoman(num: number): string {
    const map: [number, string][] = [
      [10, 'X'], [9, 'IX'], [8, 'VIII'], [7, 'VII'],
      [6, 'VI'], [5, 'V'], [4, 'IV'], [3, 'III'],
      [2, 'II'], [1, 'I'],
    ];
    let result = '';
    for (const [value, symbol] of map) {
      while (num >= value) {
        result += symbol;
        num -= value;
      }
    }
    return result;
  }
}
