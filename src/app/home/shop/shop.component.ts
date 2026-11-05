import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { IonGrid, IonCol, IonRow, IonButton, IonTitle, ModalController, PopoverController, InfiniteScrollCustomEvent,
  IonAvatar,
  IonContent,
  IonIcon,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonItem,
  IonLabel,
  IonPopover,
  IonTab,
  IonTabBar,
  IonTabButton,
  IonTabs, } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { bag, paw } from 'ionicons/icons';
import data from '../../../assets/data/items.json'
import { MostrarGeo } from '../formato'

type ShopItem = {
  key: string;
  name: string;
  description: string;
  price: number;
  // Opcional: algunos objetos del JSON no traen imagen propia
  img_url?: string;
  // Opcional: multiplicador de clicks (solo items de tienda)
  multiplicador?: number;
};

// Las Mystery Balls del JSON traen además rareza y probabilidad de éxito
type Pokemon = ShopItem & {
  rareza: string;
  probabilidad: number;
};

@Component({
  selector: 'app-shop',
  templateUrl: './shop.component.html',
  styleUrls: ['./shop.component.scss'],
  imports: [IonGrid, IonCol, IonRow, IonButton, IonTitle,
  IonAvatar,
  IonContent,
  IonIcon,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonItem,
  IonLabel,
  IonPopover,
  IonTab,
  IonTabBar,
  IonTabButton,
  IonTabs],
})
export class ShopComponent implements OnInit, OnDestroy {
  items: ShopItem[] = [];
  pokemons: Pokemon[] = [];
  clicks: number = 0;

  MostrarGeo = MostrarGeo;

  // Key del item cuya vista previa (popover) está abierta por toque/click.
  // Con ratón no se usa: el hover nativo del popover gestiona su apertura.
  previewAbierto: string | null = null;

  // La pasa home.page.ts al abrir la tienda: procesa la compra sin cerrarla.
  // En el gacha devuelve el resultado para mostrarlo aquí.
  alComprar!: (item: any, role: string) => Promise<{ ganado: any } | undefined>;

  // Resultado de la tirada que se está revelando (null = ninguna)
  revelacion = signal<{ ganado: any } | null>(null);

  // Catálogo completo en memoria (de aquí se van repartiendo las páginas)
  private todos: ShopItem[] = [];
  private pageSize = 8;

  private modalCtrl = inject(ModalController);
  private popoverCtrl = inject(PopoverController);

  constructor() {
    // Iconos de la barra de pestañas (Items / Pokemons)
    addIcons({ bag, paw });
  }

  ngOnInit() {
    // 12 items únicos del JSON: los paginamos de 8 en 8 para que, al llegar
    // al final de la lista, el infinite scroll cargue los 4 que faltan.
    this.todos = data.items.map((item, indice) => ({
      ...item,
      key: `${indice}`,
    }));

    this.items = this.todos.slice(0, this.pageSize);

    // 5 Mystery Balls: al ser tan pocas no hace falta paginarlas
    this.pokemons = data.pokemons.map((poke, indice) => ({
      ...poke,
      key: `p${indice}`,
    }));

    this.clicks = Number(localStorage.getItem('clicks'));
  }

  onIonInfinite(event: InfiniteScrollCustomEvent) {
    const inicio = this.items.length;
    const siguientes = this.todos.slice(inicio, inicio + this.pageSize);

    this.items = [...this.items, ...siguientes];

    // Si ya no queda nada, apagamos el infinite scroll
    if (siguientes.length < this.pageSize) {
      event.target.disabled = true;
    }
    event.target.complete();
  }


  cancel() {
    this.previewAbierto = null;
    this.popoverCtrl.dismiss();
    return this.modalCtrl.dismiss(null, 'cancel');
  }

  // Al pasar el ratón por CUALQUIER fila se olvida la vista previa abierta
  // por toque/click: así nunca hay dos carteles a la vez (una por el toque
  // y otra por el hover nativo). El hover de esta fila la abrirá él solo.
  alEntrar() {
    this.previewAbierto = null;
  }

  // Tocar/clicar la fila abre la vista previa y volver a tocarla la cierra.
  // Con ratón no hace falta nada: el hover nativo (triggerAction="hover")
  // la abre y la cierra directamente al salir del cursor.
  alTocar(key: string) {
    this.previewAbierto = this.previewAbierto === key ? null : key;
  }

  ngOnDestroy() {
    this.previewAbierto = null;
    this.popoverCtrl.dismiss();
  }

  async buyItem(item: ShopItem){
    this.previewAbierto = null;
    this.popoverCtrl.dismiss();
    await this.alComprar(item, 'buy');
    this.clicks = Number(localStorage.getItem('clicks'));
  }

  // Rol distinto para que home.page.ts sepa que es una tirada de gacha
  async buyPokemon(poke: Pokemon){
    this.previewAbierto = null;
    this.popoverCtrl.dismiss();
    const resultado = await this.alComprar(poke, 'buy_pokemon');
    this.clicks = Number(localStorage.getItem('clicks'));

    if (resultado) {
      this.revelacion.set(resultado);
      // Un shiny se queda más tiempo en pantalla para celebrarlo
      await new Promise<void>(r => setTimeout(r, resultado.ganado?.shiny ? 3500 : 2200));
      this.revelacion.set(null);
    }
  }

  // confirm() {
  //   return this.modalCtrl.dismiss(this.name, 'confirm');
  // }
}