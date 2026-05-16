import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

type LeadStatus = 'Nuevo' | 'Contactado' | 'Seguimiento' | 'Cerrado';
type MessageAuthor = 'lead' | 'automation' | 'ai' | 'sales';

interface Lead {
  id: number;
  name: string;
  company: string;
  phone: string;
  segment: string;
  value: number;
  status: LeadStatus;
  responseRate: number;
  lastSeen: string;
}

interface ChatMessage {
  id: number;
  author: MessageAuthor;
  text: string;
  time: string;
}

interface Activity {
  id: number;
  title: string;
  detail: string;
  tone: 'green' | 'blue' | 'amber';
}

const STATUS_FLOW: LeadStatus[] = ['Nuevo', 'Contactado', 'Seguimiento', 'Cerrado'];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  protected readonly statuses = STATUS_FLOW;
  protected customNote = 'Hola, vi que te interesa automatizar WhatsApp. Puedo ayudarte a cotizar hoy mismo.';

  protected readonly leads = signal<Lead[]>([
    {
      id: 1,
      name: 'Sofia Herrera',
      company: 'Nexa Fitness',
      phone: '+52 55 1830 9201',
      segment: 'Servicios premium',
      value: 24800,
      status: 'Seguimiento',
      responseRate: 92,
      lastSeen: 'Hace 4 min'
    },
    {
      id: 2,
      name: 'Marco Ruiz',
      company: 'Urban Dental',
      phone: '+52 33 4812 7340',
      segment: 'Clinicas',
      value: 18600,
      status: 'Contactado',
      responseRate: 78,
      lastSeen: 'Hace 18 min'
    },
    {
      id: 3,
      name: 'Andrea Leon',
      company: 'Casa Boreal',
      phone: '+52 81 2189 4450',
      segment: 'Retail',
      value: 32400,
      status: 'Nuevo',
      responseRate: 64,
      lastSeen: 'Hace 1 h'
    },
    {
      id: 4,
      name: 'Daniel Costa',
      company: 'Zenit Motors',
      phone: '+52 55 8291 6220',
      segment: 'Automotriz',
      value: 47000,
      status: 'Cerrado',
      responseRate: 96,
      lastSeen: 'Ayer'
    }
  ]);

  protected readonly selectedLeadId = signal(1);
  protected readonly messages = signal<Record<number, ChatMessage[]>>({
    1: [
      { id: 1, author: 'lead', text: 'Hola, quiero saber si pueden automatizar respuestas para nuevos prospectos.', time: '10:08' },
      { id: 2, author: 'automation', text: 'Hola Sofia, gracias por contactarnos. Soy el asistente de ventas de FlowZap AI.', time: '10:08' },
      { id: 3, author: 'ai', text: 'Podemos ayudarte a responder dudas, calificar leads y enviar seguimientos por WhatsApp sin usar APIs reales en esta demo.', time: '10:09' },
      { id: 4, author: 'lead', text: 'Me interesa para reducir tiempos de respuesta del equipo comercial.', time: '10:11' }
    ],
    2: [
      { id: 1, author: 'lead', text: 'Necesito una solucion para confirmar citas y recuperar pacientes que no responden.', time: '09:42' },
      { id: 2, author: 'automation', text: 'Hola Marco, ya detecte tu interes en automatizacion para clinicas. Te comparto opciones.', time: '09:43' }
    ],
    3: [
      { id: 1, author: 'lead', text: 'Vi su anuncio, me gustaria recibir informacion.', time: '08:55' }
    ],
    4: [
      { id: 1, author: 'lead', text: 'Aceptamos el plan anual. Envienme los siguientes pasos.', time: 'Ayer' },
      { id: 2, author: 'sales', text: 'Excelente, Daniel. Te comparto onboarding y calendario de activacion.', time: 'Ayer' }
    ]
  });

  protected readonly activities = signal<Activity[]>([
    { id: 1, title: 'IA califico lead caliente', detail: 'Sofia mostro intencion alta y presupuesto disponible.', tone: 'green' },
    { id: 2, title: 'Seguimiento programado', detail: 'Marco recibira recordatorio en 24 horas.', tone: 'blue' },
    { id: 3, title: 'Venta cerrada', detail: 'Zenit Motors paso a plan anual.', tone: 'amber' }
  ]);

  protected readonly selectedLead = computed(() => {
    const selectedId = this.selectedLeadId();
    return this.leads().find((lead) => lead.id === selectedId) ?? this.leads()[0];
  });

  protected readonly selectedMessages = computed(() => this.messages()[this.selectedLead().id] ?? []);

  protected readonly metrics = computed(() => {
    const leads = this.leads();
    const closed = leads.filter((lead) => lead.status === 'Cerrado').length;
    return [
      { label: 'Leads activos', value: leads.filter((lead) => lead.status !== 'Cerrado').length.toString(), delta: '+18%' },
      { label: 'Conversaciones iniciadas', value: Object.values(this.messages()).reduce((sum, chat) => sum + (chat.length > 0 ? 1 : 0), 0).toString(), delta: '+12' },
      { label: 'Tasa de respuesta', value: `${Math.round(leads.reduce((sum, lead) => sum + lead.responseRate, 0) / leads.length)}%`, delta: '+9%' },
      { label: 'Ventas cerradas', value: closed.toString(), delta: '$47k' }
    ];
  });

  protected readonly pipeline = computed(() => {
    const leads = this.leads();
    return this.statuses.map((status) => ({
      status,
      count: leads.filter((lead) => lead.status === status).length
    }));
  });

  protected selectLead(id: number): void {
    this.selectedLeadId.set(id);
  }

  protected sendAutomaticMessage(): void {
    this.addMessage('automation', 'Hola, gracias por contactarnos. Enseguida te compartimos la informacion mas relevante para tu empresa.');
    this.updateSelectedStatus('Contactado');
    this.pushActivity('Mensaje automatico enviado', `Se activo una bienvenida para ${this.selectedLead().name}.`, 'green');
  }

  protected generateAiReply(): void {
    const lead = this.selectedLead();
    const replies = [
      `Hola ${lead.name.split(' ')[0]}, por lo que comentas, podemos automatizar la captura, calificacion y seguimiento de tus leads por WhatsApp.`,
      'Te comparto mas informacion sobre nuestros servicios y puedo sugerirte un flujo ideal para tu equipo comercial.',
      'Te gustaria agendar una llamada de 15 minutos para revisar volumen de leads, tiempos de respuesta y oportunidades de cierre?'
    ];
    this.addMessage('ai', replies[this.selectedMessages().length % replies.length]);
    this.updateSelectedStatus('Seguimiento');
    this.pushActivity('Respuesta IA generada', 'La IA propuso el siguiente paso comercial con contexto del lead.', 'blue');
  }

  protected scheduleFollowUp(): void {
    this.addMessage('automation', 'Perfecto, dejare programado un seguimiento para manana con un resumen y una propuesta personalizada.');
    this.updateSelectedStatus('Seguimiento');
    this.pushActivity('Seguimiento programado', `${this.selectedLead().name} recibira un recordatorio automatizado.`, 'amber');
  }

  protected advanceStatus(): void {
    const current = this.selectedLead().status;
    const next = STATUS_FLOW[(STATUS_FLOW.indexOf(current) + 1) % STATUS_FLOW.length];
    this.updateSelectedStatus(next);
    this.pushActivity('Estado actualizado', `${this.selectedLead().name} ahora esta en ${next}.`, next === 'Cerrado' ? 'green' : 'blue');
  }

  protected sendCustomNote(): void {
    const note = this.customNote.trim();
    if (!note) {
      return;
    }
    this.addMessage('sales', note);
    this.customNote = '';
  }

  protected getStatusClass(status: LeadStatus): string {
    return status.toLowerCase();
  }

  protected getAuthorLabel(author: MessageAuthor): string {
    const labels: Record<MessageAuthor, string> = {
      lead: 'Cliente',
      automation: 'Auto',
      ai: 'IA',
      sales: 'Ventas'
    };
    return labels[author];
  }

  private addMessage(author: MessageAuthor, text: string): void {
    const leadId = this.selectedLead().id;
    const chat = this.messages()[leadId] ?? [];
    const nextMessage: ChatMessage = {
      id: chat.length + 1,
      author,
      text,
      time: new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit' }).format(new Date())
    };
    this.messages.update((messages) => ({
      ...messages,
      [leadId]: [...chat, nextMessage]
    }));
  }

  private updateSelectedStatus(status: LeadStatus): void {
    const leadId = this.selectedLead().id;
    this.leads.update((leads) => leads.map((lead) => lead.id === leadId ? { ...lead, status, lastSeen: 'Ahora' } : lead));
  }

  private pushActivity(title: string, detail: string, tone: Activity['tone']): void {
    this.activities.update((activities) => [{ id: Date.now(), title, detail, tone }, ...activities].slice(0, 5));
  }
}
