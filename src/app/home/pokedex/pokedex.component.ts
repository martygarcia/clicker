import { Component, OnInit, inject } from '@angular/core';
import { IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonButton, IonContent, ModalController } from '@ionic/angular';
import pokedex from '../../../assets/data/pokedex.json'

const SPRITE_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';

type EntradaPokedex = {
  id: number;
  name: string;
  tipo: string;
  ps: number;
  capturado: boolean;
  img: string;
};

@Component({
  selector: 'app-pokedex',
  templateUrl: './pokedex.component.html',
  styleUrls: ['./pokedex.component.scss'],
  imports: [IonButton, IonContent, IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle],
})
export class PokedexComponent implements OnInit {
  entradas: EntradaPokedex[] = [];
  capturados: number = 0;

  private modalCtrl = inject(ModalController);

  ngOnInit() {
    const guardados: any[] = JSON.parse(localStorage.getItem('pokemons') ?? '[]');
    const viejos: any[] = JSON.parse(localStorage.getItem('inventario') ?? '[]').filter(
      (i: any) => i.tipo === 'pokemon' || (i.descripccion ?? '').startsWith('Pokédex #')
    );
    const nombres = new Set([...guardados, ...viejos].map(p => p.name));

    this.entradas = pokedex.map(p => ({
      id: p.id,
      name: p.name,
      tipo: p.tipo,
      ps: p.ps,
      capturado: nombres.has(p.name),
      img: `${SPRITE_URL}${p.id}.png`,
    }));
    this.capturados = this.entradas.filter(e => e.capturado).length;
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }
}
