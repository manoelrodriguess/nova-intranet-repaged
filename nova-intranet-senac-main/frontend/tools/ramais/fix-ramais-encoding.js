const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'Intranet_Layout_', 'src', 'data', 'ramais.json');
const outPath = filePath;

const replacements = {
  '┬¿6': '6',
  'Coordena├º├úo': 'Coordenação',
  'Coordenacao': 'Coordenação',
  'Coordenadoria': 'Coordenadoria',
  'Pedag├│gico': 'Pedagógico',
  'T├®cnico': 'Técnico',
  'Ger├¬ncia': 'Gerência',
  'Ger├│ncia': 'Gerência',
  'Acad├¬mica': 'Acadêmica',
  'Galv├úo': 'Galvão',
  'Did├íticos': 'Didáticos',
  'Multim├¡dia': 'Multimídia',
  'C├®lia': 'Célia',
  'Gar├¢nhuns': 'Garanhuns',
  'M├â┼íCIO': 'MÁCIO',
  'Coordenadora de Eventos Educacionais': 'Coordenadora de Eventos Educacionais',
  'Coordenacao': 'Coordenação',
  'Corrdenacao': 'Coordenação',
  'Coordena├º├úo': 'Coordenação',
  'Coordenadoria de Manutencao': 'Coordenadoria de Manutenção',
  'Coordenadoria de Manuten├ºo': 'Coordenadoria de Manutenção',
  'Coordena├º├úo Pedag├│gica': 'Coordenação Pedagógica',
  'Coordena├º├úo Empresas Pedag├│gicas de Gastronomia': 'Coordenação Empresas Pedagógicas de Gastronomia',
  'Coordenadora de Eventos Educacionais': 'Coordenadora de Eventos Educacionais',
  '\u001c\u0002': 'ó',
  '\u001c\ufffd\u001c\ufffd': 'ção',
  '\ufffd\ufffd': 'ção',
  'Coordena\ufffd\ufffdo': 'Coordenação',
  'Coodena\ufffd\ufffdo': 'Coordenação',
  'Corrdena\ufffd\ufffdo': 'Coordenação',
  'Ger\ufffdncia': 'Gerência',
  'Gra\u001c\ufffda': 'Graça',
  'S\u001c\ufffdlvia': 'Sílvia',
  '\u001c\ufffd': 'ê',
  '\u001c\$': 'ô',
  'Coordena\u00e7\u00e3o\u00f3': 'Coordenação',
  'Coordena\u00e7\u00e3oo': 'Coordenação',
  'Educaçãoo': 'Educação',
  'Acad\uFFFDmica': 'Acadêmica',
  'Gest\u00eateo': 'Gestão',
  '\u001c\u0002': 'ó',
  '\u001c\u00f5': 'ão',
  // Specific remaining mojibake strings
  'CAS - Atendimento Matr\u001c\ufffdcula - Marcos Nery': 'CAS - Atendimento Matrícula - Marcos Nery',
  'CAS - Atendimento Matr\u001c\ufffdcula - Patricia Ney - Jefferson Oliveira': 'CAS - Atendimento Matrícula - Patricia Ney - Jefferson Oliveira',
  'CAS - Atendimento Matr\u001c\ufffdcula - Patricia Ney': 'CAS - Atendimento Matrícula - Patricia Ney',
  'Coordenadoria Senac M\u001c\u0002vel - Joselma Chaves': 'Coordenadoria Senac Móvel - Joselma Chaves',
  'Assessoria de Inova\u001c\ufffd\u001c\u00f5o - Ana Helmann': 'Assessoria de Inovação - Ana Helmann',
  'Controladoria - Bernadete Leit\u001c\u00e3o': 'Controladoria - Bernadete Leitão',
  'Coordena\u00e7\u00e3o P\u001c\u0002s-Gradua\u001c\ufffd\u001c\u00e3o - Michele Pinheiro': 'Coordenação Pós-Graduação - Michele Pinheiro',
  'Gerente Acad\u001c\ufffdmico de Educa\u001c\ufffd\u001c\u00e3o Superior - Ger\u00eancia Acad\u00eamica da Faculdade Marco Antonio': 'Gerente Acadêmico de Educação Superior - Gerência Acadêmica da Faculdade Marco Antonio',
  'Gest\u001c\u00e3o Ensino Superior - Ger\u00eancia Acad\u00eamica da Faculdade Marco Antonio': 'Gestão Ensino Superior - Gerência Acadêmica da Faculdade Marco Antonio',
  'Secretaria Educacional - Eliz\u001c\ufffdngela - Suany': 'Secretaria Educacional - Elizângela - Suany',
  'Contas a receber - Jisele Ara\u001cQjo': 'Contas a receber - Jisele Araújo',
  'Auditorio - Pelopidas Soares - Audit\u001c\u0002rio Roberto Regnier': 'Auditório - Pelopidas Soares - Auditório Roberto Regnier',
  'Licita\u001c\ufffd\u001c\u00e3o - Antonio': 'Licitação - Antonio',
  'Licita\u001c\ufffd\u001c\u00e3es - Enauri': 'Licitações - Enauri',
  'Medicina do Trabalho - Marco Gon\u001c\ufffdalves': 'Medicina do Trabalho - Marco Gonçalves',
  'Rela\u001c\ufffd\u001c\u00f5es Humanas - Marlise': 'Relações Humanas - Marlise',
  'Seguran\u001c\ufffda do trabalho - Sergio Belarmino': 'Segurança do trabalho - Sergio Belarmino',
  'Coordena\u00e7\u00e3o de Transporte e Patrim\u001c$nio - Carine': 'Coordenação de Transporte e Patrimônio - Carine',
  'Coordena\u00e7\u00e3o de Transporte e Patrim\u001c$nio - Petrucia': 'Coordenação de Transporte e Patrimônio - Petrucia',
  'Manuten\u001c\ufffd\u001c\u00e3o - Gabriel Vilela': 'Manutenção - Gabriel Vilela',
  'Manuten\u001c\ufffd\u001c\u00e3o - Karen Miranda': 'Manutenção - Karen Miranda',
  'Patrim\u001c$nio - Jairo - Sandro': 'Patrimônio - Jairo - Sandro',
  'Coordena\u00e7\u00e3o - Alexsandra Jord\u001c\u00e3o': 'Coordenação - Alexsandra Jordão',
  'Ger\u00eancia - Gra\u001c\u00e7a Bezerra': 'Gerência - Graça Bezerra',
  'Coordena\u00e7\u00e3o Pedag\u001c☻gica - Romerita': 'Coordenação Pedagógica - Romerita',
  'Presid\u001c\ufffdncia': 'Presidência',
  'Presid\u001c\ufffdncia - Assessoria Juridica -Fecomercio': 'Presidência - Assessoria Jurídica - Fecomércio',
  'Secretaria - Jos\u001c\u00e9 Inaldo': 'Secretaria - José Inaldo',
  'Ger\u00eancia - CECON - S\u001c\u00edlvia Suzarte': 'Gerência - CECON - Sílvia Suzarte',
  'Coodena\u001c\ufffd\u001c\u00e3o Pedagogica - Coodena\u001c\ufffd\u001c\u00e3o Pedagogica - Leandro': 'Coordenação Pedagógica - Leandro',
  'Secretaria 04 - Administra\u001c\ufffd\u001c\u00e3o - Cinthia': 'Secretaria 04 - Administração - Cinthia',
  'Gerencia - Sebasti\u001c\ufffdo Gomes - Gerencia (PETROLINA)': 'Gerência - Sebastião Gomes - Gerência (PETROLINA)',
  'Coordena\u00e7\u00e3o Empresas Pedag\u001c☻gicas de Gastronomia - Elizabete Saboia': 'Coordenação Empresas Pedagógicas de Gastronomia - Elizabete Saboia',
  'Coordena\u00e7\u00e3o - Cordena\u001c\ufffd\u001c\u00e3o UHT': 'Coordenação - Coordenação UHT',
  'Coordena\u00e7\u00e3o Pedag\u001c☻gica - Viviane Costa': 'Coordenação Pedagógica - Viviane Costa',
  'Corrdena\u001c\ufffd\u001c\u00e3o - Maxelandia (UIP)': 'Coordenação - Maxelandia (UIP)',
  'Salao Empresa - \u001c\ufffdlida Walqu\u001c\ufffdria': 'Salão Empresa - Lélida Walquíria',
};

let raw = fs.readFileSync(filePath, { encoding: 'utf8' });
raw = raw.replace(/^\uFEFF/, '');
const data = JSON.parse(raw);

const shouldDecode = value => /[├┬┴┼]/.test(value);
const decodeLatin1 = value => Buffer.from(value, 'latin1').toString('utf8');

const manualFixes = {
  'Assessoria de Inova\u001c\ufffd\u001c\ufffdo - Ana Helmann': 'Assessoria de Inovação - Ana Helmann',
  'Controladoria - Bernadete Leit\u001c\ufffdo': 'Controladoria - Bernadete Leitão',
  'Coordena\u00e7\u00e3o P\u001c\u0002s-Gradua\u001c\ufffd\u001c\ufffdo - Michele Pinheiro':
    'Coordenação Pós-Graduação - Michele Pinheiro',
  'Gerente Acad\u001c\ufffdmico de Educa\u001c\ufffd\u001c\ufffdo Superior - Ger\u00eancia Acad\u00eamica da Faculdade Marco Antonio':
    'Gerente Acadêmico de Educação Superior - Gerência Acadêmica da Faculdade Marco Antonio',
  'Gest\u001c\u00e3o Ensino Superior - Ger\u00eancia Acad\u00eamica da Faculdade Marco Antonio':
    'Gestão Ensino Superior - Gerência Acadêmica da Faculdade Marco Antonio',
  'Licita\u001c\ufffd\u001c\ufffdo - Antonio': 'Licitação - Antonio',
  'Licita\u001c\ufffd\u001c\ufffdes - Enauri': 'Licitações - Enauri',
  'Rela\u001c\ufffd\u001c\ufffdes Humanas - Marlise': 'Relações Humanas - Marlise',
  'Coordena\u00e7\u00e3o de Transporte e Patrim\u001c$nio - Carine':
    'Coordenação de Transporte e Patrimônio - Carine',
  'Coordena\u00e7\u00e3o de Transporte e Patrim\u001c$nio - Petrucia':
    'Coordenação de Transporte e Patrimônio - Petrucia',
  'Manuten\u001c\ufffd\u001c\ufffdo - Gabriel Vilela': 'Manutenção - Gabriel Vilela',
  'Manuten\u001c\ufffd\u001c\ufffdo - Karen Miranda': 'Manutenção - Karen Miranda',
  'Coordena\u00e7\u00e3o - Alexsandra Jord\u001c\ufffdo': 'Coordenação - Alexsandra Jordão',
  'Ger\u00eancia - Gra\u001c\ufffda Bezerra': 'Gerência - Graça Bezerra',
  'Coordena\u00e7\u00e3o Pedag\u001c\u0002gica - Romerita': 'Coordenação Pedagógica - Romerita',
  'Secretaria - Jos\u001c\ufffd Inaldo': 'Secretaria - José Inaldo',
  'Ger\u00eancia - CECON - S\u001c\ufffdlvia Suzarte': 'Gerência - CECON - Sílvia Suzarte',
  'Coodena\u001c\ufffd\u001c\ufffdo Pedagogica - Coodena\u001c\ufffd\u001c\ufffdo Pedagogica - Leandro':
    'Coordenação Pedagógica - Leandro',
  'Secretaria 04 - Administra\u001c\ufffd\u001c\ufffdo - Cinthia':
    'Secretaria 04 - Administração - Cinthia',
  'Coordena\u00e7\u00e3o Empresas Pedag\u001c\u0002gicas de Gastronomia - Elizabete Saboia':
    'Coordenação Empresas Pedagógicas de Gastronomia - Elizabete Saboia',
};

for (const item of data) {
  for (const key of ['setor', 'nome', 'ramal']) {
    if (typeof item[key] === 'string') {
      let v = item[key];

      // Apply explicit replacements first (targeted fixes)
      for (const [bad, good] of Object.entries(replacements)) {
        v = v.split(bad).join(good);
      }

      // Apply manual full-string fixes for remaining corrupted strings
      if (manualFixes[v]) {
        v = manualFixes[v];
      }

      // If still contains mojibake characters, attempt latin1->utf8 decoding
      if (shouldDecode(v)) {
        const decoded = decodeLatin1(v);
        if (!shouldDecode(decoded)) {
          v = decoded;
        }
      }

      item[key] = v;
    }
  }
}

fs.writeFileSync(outPath, JSON.stringify(data, null, 2), { encoding: 'utf8' });
console.log('Wrote', outPath, 'with', data.length, 'entries');
