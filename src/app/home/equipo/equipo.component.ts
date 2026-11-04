import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonProgressBar,
  IonButton, IonContent, ModalController, ToastController } from '@ionic/angular';
import pokedex from '../../../assets/data/pokedex.json'


@Component({
  selector: 'app-equipo',
  templateUrl: './equipo.component.html',
  styleUrls: ['./equipo.component.scss'],
  imports: [IonButton, IonContent, IonCard,
  IonCardContent,
  IonCardHeader,
  IonProgressBar,
  IonCardTitle],
})
export class EquipoComponent implements OnInit {
  // Solo los Pokémon capturados en el gacha
  pokemones: any[] = [];
  inventario: any[] = [];

  private modalCtrl = inject(ModalController);
  private toastCtrl = inject(ToastController);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    this.pokemones = JSON.parse(localStorage.getItem('pokemons') ?? '[]');

    const inventario: any[] = JSON.parse(localStorage.getItem('inventario') ?? '[]');

    //esta metiendo dentro lo pokemos q se ha capturado
    const viejos = inventario.filter(
      i => i.tipo === 'pokemon' || (i.descripccion ?? '').startsWith('Pokédex #')
    );
    this.pokemones = [...this.pokemones, ...viejos];

    this.pokemones = this.pokemones.map(p => {
      const ps_max = p.ps_max ?? pokedex.find(f => f.name === p.name)?.ps ?? 100;
      return { ...p, ps_max, ps_actual: p.ps_actual ?? ps_max };
    });

    this.inventario = JSON.parse(localStorage.getItem('inventario') ?? '[]');
  }

  ratio(p: any): number {
    return p.ps_max > 0 ? p.ps_actual / p.ps_max : 0;
  }

  colorVida(p: any): string {
    const r = this.ratio(p);
    return r > 0.5 ? 'success' : r > 0.2 ? 'warning' : 'danger';
  }

  //comprueba de si tienes el item de revivir
  async revivir(p: any) {
    const item = this.inventario.find(i => i.name === 'Revivir');
    if (!item || item.cantidad <= 0) {
      const toast = await this.toastCtrl.create({ message: 'Debes comprar Revivir', duration: 1500, position: 'top' });
      await toast.present();
      return;
    }
    item.cantidad -= 1;
    p.ps_actual = p.ps_max;
    this.guardar();
  }

  //comprueba de si tienes el item de pocion o super 
  async curar(p: any, tipo: 'pocion' | 'super') {
    if ((p.ps_actual ?? 0) >= (p.ps_max ?? 0)) {
      const toast = await this.toastCtrl.create({ message: 'El Pokémon ya está al máximo de PS', duration: 1500, position: 'top' });
      await toast.present();
      return;
    }
    const nombre = tipo === 'pocion' ? 'Poción' : 'Poción Super';
    const item = this.inventario.find(i => i.name === nombre);
    if (!item || item.cantidad <= 0) {
      const toast = await this.toastCtrl.create({ message: `Debes comprar ${nombre}`, duration: 1500, position: 'top' });
      await toast.present();
      return;
    }
    item.cantidad -= 1;
    const cura = tipo === 'pocion' ? 20 : 50;
    p.ps_actual = Math.min(p.ps_max, (p.ps_actual ?? 0) + cura);
    this.guardar();
  }

  guardar() {
    this.inventario = [...this.inventario];
    this.pokemones = [...this.pokemones];
    localStorage.setItem('inventario', JSON.stringify(this.inventario));
    localStorage.setItem('pokemons', JSON.stringify(this.pokemones));
    this.cdr.detectChanges();
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }
}
