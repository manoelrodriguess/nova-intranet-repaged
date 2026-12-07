import { useState, useEffect } from 'react';
import { 
  Search, 
  FileText, 
  BookOpen, 
  User, 
  Settings, 
  Calendar, 
  Lock, 
  LogOut, 
  ChevronRight, 
  LayoutGrid,
  Phone,
  Briefcase,
  Scale,
  ShieldCheck,
  Globe,
  GraduationCap,  Lightbulb,  Users,
  FileCheck,
  Building2,
  Languages,
  MoreHorizontal,
  ClipboardCheck,
  MessageSquare
} from 'lucide-react';
import { getUser } from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';

export function PostLoginLayout() {
  const categories = [
    { label: 'SENAC MAIS.', icon: Globe },
    { label: 'ASSESSORIA JURÍDICA', icon: Scale },
    { label: 'CIPA', icon: ShieldCheck },
    { label: 'DOCUMENTOS', icon: FileText },
    { label: 'GERCOM', icon: MessageSquare },
    { label: 'GPC', icon: Users },
    { label: 'GDI', icon: LayoutGrid },
    { label: 'DEP', icon: Building2 },
    { label: 'SISTEMA DE DIÁRIAS', icon: Calendar },
    { label: 'GTI', icon: Settings },
    { label: 'FACULDADE', icon: GraduationCap },
    { label: 'GSI', icon: ShieldCheck },
    { label: 'GCF', icon: FileCheck },
    { label: 'GLC', icon: Briefcase },
    { label: 'DAF', icon: Building2 },
    { label: 'IDIOMAS', icon: Languages },
    { label: 'OUTROS', icon: MoreHorizontal },
    { label: 'PSG', icon: Lightbulb },
    { label: 'DESEMPENHO', icon: ClipboardCheck },
  ];

  const categoryItems: Record<string, string[]> = {
    'SENAC MAIS.': ['FAQ'],
    'ASSESSORIA JURÍDICA': ['Nº 02/2024 - Contratações de Ações do SEBRAE'],
    'CIPA': ['VOTE AQUI'],
    'DOCUMENTOS': ['Consulta biblioteca'],
    'GERCOM': ['cadastro de eventos','relatórios da gráfica','telemarketing - atendimento','telemarketing - estatísticas'],
    'GPC': ['liberação de acesso (computadores)','horas extras','ocorrência de ponto - consultar','tabela de pagamentos'],
    'GDI': ['Plano Ação 2021','CODEPE 2024','Estrutura orçamentária 2024','Estrutura orçamentária 2025','PAAR 2022','Dashboard Produção','Dashboard PAAR2022','Dashboard PAAR 2023 Orçamento inicial e Retificado','Dashboard Resultado2021'],
    'DEP': ['exemplo 1'],
    'GTI': ['Help desk - Solicitar suporte','Help desk - Acompanhar solicitações','Organograma','Acesso GTI - Pessoas autorizadas','Diagrama Conexões dos Prédios e Fibras Ópticas','Controle de Equipamento'],
    'FACULDADE': ['Agendamento Eventos Faculdade','Sistema de Gestão de Arquivos'],
    'GSI': ['Buscar Ramais','Ramais Abreviados','Consumo de combustível da unidade','Relatório de rateio das unidades'],
    'GCF': ['exemplo 1'],
    'GLC': ['COORDENAÇÃO DE COMPRAS','COORDENAÇÃO DE LICITAÇÕES','COORDENAÇÃO DE CONTRATOS'],
    'DAF': ['exemplo 1'],
    'IDIOMAS': ['Agendamento de Eventos UIS','Agendar reforco e reposicao gramatical'],
    'OUTROS': ['Consultar CEP','Produção','Controle de catracas','Relatório Arquivos de Retorno','SISTEC','Cadastros de Interesse','Mapa de Salas'],
    'PSG': ['exemplo 1'],
    'DESEMPENHO': ['Autoavaliação','Alterar Autoavaliação','Folha de Comentários - Funcionário']
  }; 

  const manualProcedures = [
    'Diretoria de Adm e Finanças',
    'Diretoria de Educação Profissional',
    'Gerência de Tecnologia da Informação',
    'Documentação PDTI/CODETI',
    'Gerência de Licitação e Compras',
    'Gerência de Contabilidade e Finanças',
    'Gerência de Pessoas e Cultura',
    'Gerência de Serviços e Infraestrutura',
    'Conselho Regional',
    'Gerência de Planejamento e Gestão',
    'Unidades Operacionais',
    'Central de Atendimento Senac',
    'Central de Oportunidades do Egresso',
    'Escritório de Inovação'
  ];

  const diarySystems = [
    'Solicitação',
    'Diretor/Gerentes',
    'Prestação',
    'Funcionário',
    'Financeiro',
    'Relatório',
    'Relatório dos Atrasados',
    'Relatório dos Inadimplentes',
    'Sistema'
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-500">
      {/* Coluna Esquerda - Conteúdo Principal */}
      <div className="lg:col-span-8 space-y-6">
        {/* Boas-vindas e Pesquisa */}
        <Card className="border-none shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-bold text-blue-900 flex items-center gap-2">
              <LayoutGrid className="w-6 h-6 text-blue-600" />
              SEJA BEM VINDO À INTRANET
            </CardTitle>
            <p className="text-sm text-slate-600">
              Esta é a página de entrada do nosso ambiente virtual. Utilize os serviços disponíveis abaixo ou na barra de navegação.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Pesquisar ramais</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input placeholder="Digite o nome ou setor..." className="pl-10" />
                </div>
                <Button className="bg-blue-700 hover:bg-blue-800">
                  PESQUISA DE RAMAIS
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Documentos e Manuais */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-600" />
                Documentos cadastrados
              </CardTitle>
            </CardHeader>
              <CardContent>
              <select data-preserve-white className="w-full p-2 rounded-md border bg-card text-sm outline-none focus:ring-2 focus:ring-teal-500">
                <option>Selecione um documento...</option>
              </select>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-orange-600" />
                Manual de Procedimentos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px] pr-4">
                <Accordion type="single" collapsible className="w-full">
                  {manualProcedures.map((item, index) => (
                    <AccordionItem value={`item-${index}`} key={index} className="border-slate-100">
                      <AccordionTrigger className="text-xs py-2 hover:text-blue-600 text-left">
                        {item}
                      </AccordionTrigger>
                      <AccordionContent className="text-xs text-slate-500">
                        Conteúdo do manual para {item}...
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Sistemas SIG e SGA */}
        <div className="grid grid-cols-2 gap-4">
          <Button variant="outline" className="h-24 flex flex-col gap-1 bg-card hover:bg-blue-50 border-blue-100 group transition-all">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">Acompanhamento</span>
            <span className="text-2xl font-black text-blue-900 group-hover:scale-110 transition-transform">SIG</span>
          </Button>
          <Button variant="outline" className="h-24 flex flex-col gap-1 bg-card hover:bg-teal-50 border-teal-100 group transition-all">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">Sistema de Gestão de Arquivos</span>
            <span className="text-2xl font-black text-teal-900 group-hover:scale-110 transition-transform">SGA</span>
          </Button>
        </div>
      </div>

      {/* Coluna Direita - Perfil e Categorias */}
      <div className="lg:col-span-4 space-y-6">
        {/* Perfil do Usuário */}
        <Card className="border-none shadow-md bg-gradient-to-br from-blue-800 to-blue-900 text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-card/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium opacity-80 flex items-center gap-2">
              <User className="w-4 h-4" />
              PERFIL DO USUÁRIO
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 relative">
            <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-card/20 flex items-center justify-center border-2 border-card/30">
                <User className="w-8 h-8 text-foreground" />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">{getUser()?.name || 'Usuário'}</h3>
                <p className="text-xs opacity-80">GTI-Sistemas</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 pt-2">
              <button className="text-left text-xs hover:underline flex items-center gap-2">
                Perfil
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Categorias e Setores */}
        <Card className="border-none shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold text-slate-800">NAVEGAÇÃO POR SETORES</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[500px]">
              <div className="divide-y divide-slate-100">
                {categories.map((cat, i) => (
                  <Accordion type="single" collapsible key={i}>
                    <AccordionItem value={`cat-${i}`} className="border-none">
                      <AccordionTrigger className="px-4 py-3 hover:bg-slate-50 hover:no-underline group flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <cat.icon className="w-4 h-4 text-blue-600" />
                          <span className="text-xs font-bold text-blue-800 group-hover:text-blue-600">{cat.label}</span>
                        </div>
                      </AccordionTrigger>

                      {/* Preserva conteúdo específico para SISTEMA DE DIÁRIAS */}
                      {cat.label === 'SISTEMA DE DIÁRIAS' ? (
                        <AccordionContent className="bg-slate-50/50 px-4 pb-2">
                          <div className="grid grid-cols-1 gap-1 pl-7">
                            {diarySystems.map((sys, j) => (
                              <button key={j} className="text-left text-[11px] py-1 text-muted-foreground hover:text-blue-600 hover:underline">
                                • {sys}
                              </button>
                            ))}
                          </div>
                        </AccordionContent>
                      ) : (
                        <AccordionContent className="bg-slate-50/50 px-4 pb-2">
                          <div className="flex flex-col pl-7">
                            {(categoryItems[cat.label] ?? ['exemplo 1']).map((it, j) => (
                              it.startsWith('Nº ') ? (
                                <a key={j} href="#" className="text-left text-[11px] py-1 text-muted-foreground hover:text-blue-600 hover:underline">• {it}</a>
                              ) : (
                                <button key={j} className="text-left text-[11px] py-1 text-muted-foreground hover:text-blue-600 hover:underline">• {it}</button>
                              )
                            ))}
                          </div>
                        </AccordionContent>
                      )}  
                    </AccordionItem>
                  </Accordion>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


