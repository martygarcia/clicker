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
  cantidad: number;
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
    // Cuántos ejemplares tienes de cada Pokémon (los repetidos suman)
    const cantidades = new Map<string, number>();
    for (const p of [...guardados, ...viejos]) {
      cantidades.set(p.name, (cantidades.get(p.name) ?? 0) + (p.cantidad ?? 1));
    }

    // Si tienes alguno shiny, se muestra solo el sprite shiny
    const brillantes = new Set([...guardados, ...viejos].filter(p => p.shiny).map(p => p.name));

    this.entradas = pokedex.map(p => ({
      id: p.id,
      name: p.name,
      tipo: p.tipo,
      ps: p.ps,
      capturado: cantidades.has(p.name),
      cantidad: cantidades.get(p.name) ?? 0,
      img: brillantes.has(p.name) ? `${SPRITE_URL}shiny/${p.id}.png` : `${SPRITE_URL}${p.id}.png`,
    }));
    this.capturados = this.entradas.filter(e => e.capturado).length;
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }
}
