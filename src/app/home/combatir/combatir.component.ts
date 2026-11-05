import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonProgressBar, ModalController, ToastController } from '@ionic/angular';
import pokedex from '../../../assets/data/pokedex.json';
import entrenadores from '../../../assets/data/entrenadores.json';
import { registrarVictoria } from '../medallas';

// Tabla de tipos de 1ª generación (multiplicadores: 2 = super eficaz, 0.5 = poco eficaz, 0 = inmune)
const TYPE_CHART: Record<string, Record<string, number>> = {
  normal: { roca: 0.5, fantasma: 0, acero: 0.5 },
  fuego: { fuego: 0.5, agua: 0.5, planta: 2, hielo: 2, bicho: 2, roca: 0.5, dragon: 0.5, acero: 2 },
  agua: { fuego: 2, agua: 0.5, planta: 0.5, tierra: 2, roca: 2, dragon: 0.5 },
  planta: { fuego: 0.5, agua: 2, planta: 0.5, veneno: 0.5, tierra: 2, bicho: 0.5, volador: 0.5, dragon: 0.5, acero: 0.5 },
  electrico: { agua: 2, planta: 0.5, electrico: 0.5, tierra: 0, volador: 2, dragon: 0.5 },
  hielo: { fuego: 0.5, agua: 0.5, planta: 2, hielo: 0.5, tierra: 2, volador: 2, dragon: 2, acero: 0.5 },
  lucha: { normal: 2, hielo: 2, roca: 2, siniestro: 2, acero: 2, veneno: 0.5, volador: 0.5, psiquico: 0.5, bicho: 0.5, fantasma: 0, hada: 0.5 },
  veneno: { planta: 2, veneno: 0.5, tierra: 0.5, roca: 0.5, fantasma: 0.5, acero: 0 },
  tierra: { fuego: 2, planta: 0.5, electrico: 2, veneno: 2, bicho: 0.5, roca: 2, acero: 2, volador: 0 },
  volador: { planta: 2, electrico: 0.5, lucha: 2, bicho: 2, roca: 0.5, acero: 0.5 },
  psiquico: { lucha: 2, veneno: 2, psiquico: 0.5, siniestro: 0, acero: 0.5 },
  bicho: { planta: 2, fuego: 0.5, lucha: 0.5, veneno: 0.5, volador: 0.5, fantasma: 0.5, psiquico: 2, acero: 0.5, hada: 0.5 },
  roca: { fuego: 2, hielo: 2, lucha: 0.5, tierra: 0.5, bicho: 2, volador: 2, acero: 0.5 },
  fantasma: { normal: 0, psiquico: 2, fantasma: 2, siniestro: 0.5 },
  dragon: { dragon: 2, acero: 0.5, hada: 0 },
};

const TIER_ATTACK: Record<string, number> = {
  comun: 5,
  poco_comun: 8,
  raro: 12,
  epico: 16,
  legendario: 20,
};

//solo pilla el primer tipo en caso de q el pokemon tenga dos
function normTipo(t: string): string {
  return (t || '').split('/')[0].trim().toLowerCase();
}

//calcula la fuerza dependido del tipo del pokemon
function ataqueDe(p: any): number {
  const found = (pokedex as any[]).find(x => x.name === p.name);
  if (found) return TIER_ATTACK[found.tier] ?? 6;
  return Math.max(5, Math.floor((p.ps || p.ps_max || 10) / 8));
}

//busca si tiene multiplicador de dano en caso de q no return 1
function multTipo(atk: string, def: string): number {
  const a = normTipo(atk);
  const d = normTipo(def);
  return TYPE_CHART[a]?.[d] ?? 1;
}

@Component({
  selector: 'app-combatir',
  templateUrl: './combatir.component.html',
  styleUrls: ['./combatir.component.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonProgressBar],
})
export class CombatirComponent implements OnInit {
  pokemones: any[] = [];
  seleccionados: any[] = [];
  combateIniciado = false;
  combatiendo = false;
  //se guarda un chat de texto de lo q pasa en la pelea
  log: string[] = [];
  resultado = '';
  medalla: string | null = null;
  entrenador: any = null;
  mostrarGacha = false;
  userTeam: any[] = [];
  mostrarDerrota = false;
  //pokemons q esta usando el usuario
  currentU: any = null;
  //pokemon del rival
  currentO: any = null;
  //animacion del combate
  damageAnim: { id: number; side: 'u' | 'o'; amount: number }[] = [];
  private dmgId = 0;
  premio: { name: string; img_url: string } | null = null;
  // Equipo rival y posición de cada bando en la lista (para ver quién sigue)
  rivales: any[] = [];
  indiceU = 0;
  indiceO = 0;

  private modalCtrl = inject(ModalController);
  private toastCtrl = inject(ToastController);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    this.pokemones = JSON.parse(localStorage.getItem('pokemons') ?? '[]');
  }

  //sirve para saber q pokemon se esta selecionando dentro de combatir
  async toggle(p: any) {
    //comprueba si el pokemon tiene 0 null o undefind ps
    if ((p.ps_actual ?? p.ps_max ?? 0) <= 0) {
      const toast = await this.toastCtrl.create({
        message: 'Hay un Pokémon debilitado en tu equipo',
        duration: 1500,
        position: 'top',
      });
      await toast.present();
      return;
    }
    const i = this.seleccionados.indexOf(p);
    if (i >= 0) this.seleccionados.splice(i, 1);
    else if (this.seleccionados.length < 3) this.seleccionados.push(p);
  }

  estaSeleccionado(p: any): boolean {
    return this.seleccionados.includes(p);  
  }

  async empezar() {
    //comprueba q si esten 3 selecionados
    if (this.seleccionados.length !== 3) {
      const toast = await this.toastCtrl.create({
        message: 'Selecciona 3 Pokémon para empezar',
        duration: 1500,
        position: 'top',
      });
      await toast.present();
      return;
    }
    this.combateIniciado = true;
    this.combatiendo = true;
    this.log = [];
    this.resultado = '';
    this.medalla = null;

    //mete el json de entrenadores tranformadon a any
    const lista = (entrenadores as any).entrenadores;
    this.entrenador = lista[Math.floor(Math.random() * lista.length)];

    //creo el objeto de los dos equipos q se pelearan
    this.userTeam = this.seleccionados.map(p => ({
      name: p.name,
      tipo: p.tipo_combate || p.tipo,
      img_url: p.img_url,
      hp: p.ps_actual ?? p.ps_max ?? 10,
      hpMax: p.ps_max ?? p.ps_actual ?? 10,
      atk: ataqueDe(p),
    }));
    const oppTeam = this.entrenador.pokemons.map((p: any) => ({
      name: p.name,
      tipo: p.tipo,
      img_url: p.img_url,
      hp: p.ps,
      hpMax: p.ps,
      atk: ataqueDe(p),
    }));

  
    this.rivales = oppTeam;
    this.runBattle(this.userTeam, oppTeam);
  }

  private runBattle(userTeam: any[], oppTeam: any[]) {
    this.indiceU = 0;
    this.indiceO = 0;
    const step = () => {
      if (this.indiceU >= userTeam.length) { this.finish(false); return; }
      if (this.indiceO >= oppTeam.length) { this.finish(true); return; }
      const u = userTeam[this.indiceU];
      const o = oppTeam[this.indiceO];
      this.currentU = u;
      this.currentO = o;

      // ataca primero el de menor PS máximo
      const uFirst = u.hpMax <= o.hpMax;
      const order = uFirst ? [u, o] : [o, u];
      const defU = order[0] === u ? o : u;
      const atk1 = order[0];
      const def1 = order[1];

      //metemos el multiplicador por tipo
      const mult1 = multTipo(atk1.tipo, def1.tipo);
      // Primer golpe: el atacante (el de menor PS máximo) golpea al defensor
      const dmg1 = Math.max(1, Math.round(atk1.atk * mult1));
      def1.hp -= dmg1; // restar vida
      this.pushDmg(def1 === u ? 'u' : 'o', dmg1); // animación de daño
      this.log.push(`${atk1.name} ataca a ${def1.name}: -${dmg1} PS (${mult1}x)`);
      if (def1.hp <= 0) {
        def1.hp = 0; // se debilita
        this.log.push(`${def1.name} se debilitó.`);
        if (def1 === u) this.indiceU++; else this.indiceO++; // pasar al siguiente Pokémon
      } else {
        // Si sobrevive, contraataca
        const mult2 = multTipo(def1.tipo, atk1.tipo);
        const dmg2 = Math.max(1, Math.round(def1.atk * mult2));
        atk1.hp -= dmg2;
        this.pushDmg(atk1 === u ? 'u' : 'o', dmg2);
        this.log.push(`${def1.name} contraataca a ${atk1.name}: -${dmg2} PS (${mult2}x)`);
        if (atk1.hp <= 0) {
          atk1.hp = 0;
          this.log.push(`${atk1.name} se debilitó.`);
          if (atk1 === u) this.indiceU++; else this.indiceO++; // pasar al siguiente Pokémon
        }
      }
      this.cdr.detectChanges();
      setTimeout(step, 900);
    };
    step();
  }

  // Muestra un número de daño flotante sobre el Pokémon que recibe el golpe
  private pushDmg(side: 'u' | 'o', amount: number) {
    const id = ++this.dmgId; // id único para poder quitarlo luego
    this.damageAnim = [...this.damageAnim, { id, side, amount }]; // añadir animación
    setTimeout(() => {
      this.damageAnim = this.damageAnim.filter(d => d.id !== id); // quitar tras 0.9s
      this.cdr.detectChanges();
    }, 900);
  }

  private finish(win: boolean) {
    // Guardar la vida restante en los Pokémon del usuario
    const guardados = JSON.parse(localStorage.getItem('pokemons') ?? '[]');
    this.userTeam.forEach(u => {
      const p = guardados.find((x: any) => x.name === u.name);
      if (p) p.ps_actual = Math.max(0, u.hp);
    });
    localStorage.setItem('pokemons', JSON.stringify(guardados));

    this.currentU = null;
    this.currentO = null;
    this.combatiendo = false;
    if (win) {
      this.resultado = `¡Ganaste contra ${this.entrenador.name}! +${this.entrenador.multiplicador}x`;
      this.medalla = this.entrenador.recompensa;
      this.premio = { name: this.entrenador.name, img_url: this.entrenador.recompensa };
      this.mostrarGacha = true;
      const medallaNombre = this.entrenador.medalla_nombre ?? `Medalla ${this.entrenador.tipo}`;
      const medallaFoto = this.entrenador.recompensa;
      registrarVictoria(medallaNombre);
      const medallas = JSON.parse(localStorage.getItem('medallas') ?? '[]');
      const yaTiene = medallas.some((m: any) => (typeof m === 'string' ? m === medallaNombre : m.nombre === medallaNombre));
      if (!yaTiene) {
        medallas.push({ nombre: medallaNombre, foto: medallaFoto });
        localStorage.setItem('medallas', JSON.stringify(medallas));
      }
    } else {
      this.resultado = `Perdiste contra ${this.entrenador.name}.`;
      this.mostrarDerrota = true;
    }
    // Los carteles de premio/derrota no tienen botón: cerramos solos para volver al inicio
    setTimeout(() => this.cancel(), 3000);
    this.cdr.detectChanges();
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }
}
